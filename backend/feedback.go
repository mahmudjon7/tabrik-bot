package main

import (
	"fmt"
	"net/http"
	"strings"
	"time"
)

// Foydalanuvchilar yozgan xato va kamchiliklar.
const feedbackSchema = `
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT, sender TEXT NOT NULL, text TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '', page TEXT NOT NULL DEFAULT '', agent TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL
);
`

var feedbacks = &limiter{max: 10}

func (a *API) feedback(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Text    string `json:"text"`
		Contact string `json:"contact"`
		Page    string `json:"page"`
	}
	if err := readJSON(r, &body, 16<<10); err != nil {
		fail(w, 400, "noto'g'ri so'rov")
		return
	}
	text, contact := clip(body.Text, 1500), clip(body.Contact, 100)
	if text == "" {
		fail(w, 400, "matn bo'sh")
		return
	}
	if !feedbacks.Allow(clientIP(r)) {
		fail(w, 429, "juda ko'p xabar")
		return
	}
	sender := ""
	if me := a.whoAmI(r); me != nil {
		sender = me.Key
	}
	if _, err := a.store.db.Exec(`INSERT INTO feedback (sender, text, contact, page, agent, created) VALUES (?,?,?,?,?,?)`,
		sender, text, contact, clip(body.Page, 200), clip(r.UserAgent(), 200), time.Now().Unix()); err != nil {
		fail(w, 500, "xato")
		return
	}
	msg := "🛠 <b>Yangi kamchilik xabari</b>\n\n" + esc(text)
	if contact != "" {
		msg += "\n\n👤 " + esc(contact)
	}
	go func() {
		for id := range a.admins {
			a.bot.Notify(id, msg, "📊 Admin panel", "?admin=1")
		}
	}()
	writeJSON(w, 200, map[string]bool{"ok": true})
}

// /xatolar — adminlarga oxirgi 10 ta xabar
func (b *Bot) sendFeedback(chat int64) {
	rows, err := b.store.db.Query(`SELECT text, contact, created FROM feedback ORDER BY id DESC LIMIT 10`)
	if err != nil {
		return
	}
	defer rows.Close()
	var sb strings.Builder
	for rows.Next() {
		var text, contact string
		var created int64
		if rows.Scan(&text, &contact, &created) != nil {
			return
		}
		fmt.Fprintf(&sb, "<b>%s</b> %s\n%s\n\n", time.Unix(created, 0).Format("02.01 15:04"), esc(contact), esc(clip(text, 300)))
	}
	out := sb.String()
	if out == "" {
		out = "Hozircha xabar yo'q ✅"
	}
	b.send("sendMessage", map[string]any{"chat_id": chat, "text": out, "parse_mode": "HTML"})
}
