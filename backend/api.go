package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"html"
	"log"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"unicode/utf8"
)

type API struct {
	cfg    Config
	store  *Store
	bot    *Bot
	admins map[int64]bool
}

type Me struct {
	Key  string
	Chat int64
	User TgUser
}

func (a *API) isAdmin(me *Me) bool { return me != nil && me.Chat != 0 && a.admins[me.Chat] }

func (a *API) Routes(mux *http.ServeMux) {
	mux.HandleFunc("GET /api/config", a.config)
	mux.HandleFunc("GET /api/admin/stats", a.adminStats)
	mux.HandleFunc("POST /api/cards/{id}/prepare", a.prepare)
	mux.HandleFunc("POST /api/cards", a.saveCard)
	mux.HandleFunc("GET /api/cards/{id}", a.getCard)
	mux.HandleFunc("DELETE /api/cards/{id}", a.deleteCard)
	mux.HandleFunc("POST /api/cards/{id}/open", a.openCard)
	mux.HandleFunc("POST /api/cards/{id}/reply", a.reply)
	mux.HandleFunc("POST /api/cards/{id}/wish", a.wish)
	mux.HandleFunc("POST /api/cards/{id}/rsvp", a.rsvp)
	mux.HandleFunc("GET /api/my", a.my)
	mux.HandleFunc("POST /api/upload", a.upload)
	mux.HandleFunc("POST /api/feedback", a.feedback)
}

// ---------- yordamchilar ----------

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(v)
}

func fail(w http.ResponseWriter, code int, msg string) {
	writeJSON(w, code, map[string]string{"error": msg})
}

func readJSON(r *http.Request, v any, limit int64) error {
	return json.NewDecoder(http.MaxBytesReader(nil, r.Body, limit)).Decode(v)
}

func clip(s string, n int) string {
	s = strings.TrimSpace(s)
	if utf8.RuneCountInString(s) <= n {
		return s
	}
	return string([]rune(s)[:n])
}

var guestRe = regexp.MustCompile(`^[a-zA-Z0-9]{12,40}$`)

// whoAmI: Telegram initData imzosi tekshiriladi; bot yo'q bo'lsa (brauzerda sinov) brauzer kaliti.
func (a *API) whoAmI(r *http.Request) *Me {
	if init := r.Header.Get("X-Tg-Init"); init != "" && a.cfg.BotToken != "" {
		if u, ok := checkInitData(init, a.cfg.BotToken); ok {
			a.store.TouchUser(u, "app")
			return &Me{Key: "tg:" + strconv.FormatInt(u.ID, 10), Chat: u.ID, User: u}
		}
	}
	if g := r.Header.Get("X-Guest"); guestRe.MatchString(g) {
		return &Me{Key: "g:" + g}
	}
	return nil
}

func checkInitData(init, token string) (TgUser, bool) {
	vals, err := url.ParseQuery(init)
	if err != nil {
		return TgUser{}, false
	}
	hash := vals.Get("hash")
	vals.Del("hash")
	keys := make([]string, 0, len(vals))
	for k := range vals {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	parts := make([]string, len(keys))
	for i, k := range keys {
		parts[i] = k + "=" + vals.Get(k)
	}
	mac := hmac.New(sha256.New, []byte("WebAppData"))
	mac.Write([]byte(token))
	secret := mac.Sum(nil)
	mac = hmac.New(sha256.New, secret)
	mac.Write([]byte(strings.Join(parts, "\n")))
	if !hmac.Equal([]byte(hex.EncodeToString(mac.Sum(nil))), []byte(hash)) {
		return TgUser{}, false
	}
	var u TgUser
	if json.Unmarshal([]byte(vals.Get("user")), &u) != nil || u.ID == 0 {
		return TgUser{}, false
	}
	return u, true
}

func who(d CardData) string {
	if d.Invite != nil {
		return or(d.Invite.Names, "Taklifnoma")
	}
	if d.To != "" {
		return d.To
	}
	names := []string{}
	for _, n := range []string{d.Groom, d.Bride} {
		if n != "" {
			names = append(names, n)
		}
	}
	if len(names) > 0 {
		return strings.Join(names, " va ")
	}
	return "Kimdir"
}

var kinds = map[string]bool{"birthday": true, "wedding": true, "holiday": true, "invite": true}

func cleanList(in []string, each, max int) []string {
	out := []string{}
	for _, s := range in {
		if s = clip(s, each); s != "" {
			out = append(out, s)
		}
		if len(out) == max {
			break
		}
	}
	return out
}

func cleanData(d CardData) CardData {
	d.Sub = clip(d.Sub, 20)
	d.To = clip(d.To, 60)
	d.From = clip(d.From, 60)
	d.Age = max(0, min(120, d.Age))
	d.Text = clip(d.Text, 1200)
	d.Wishes = cleanList(d.Wishes, 60, 8)
	d.Gift = clip(d.Gift, 300)
	d.Music = clip(d.Music, 20)
	d.Scenes = cleanList(d.Scenes, 20, 12)
	d.Groom = clip(d.Groom, 40)
	d.Bride = clip(d.Bride, 40)
	d.Date = clip(d.Date, 30)
	d.Venue = clip(d.Venue, 120)
	d.Address = clip(d.Address, 200)
	d.Hosts = clip(d.Hosts, 120)
	if !strings.HasPrefix(d.Map, "https://") {
		d.Map = ""
	}
	d.Map = cleanMapURL(clip(d.Map, 400))
	d.Invite = cleanInvite(d.Invite)
	d.Cover = cleanPhoto(d.Cover)
	return d
}

var dataURLRe = regexp.MustCompile(`^data:image/(jpeg|png|webp);base64,`)

// savePhotos: brauzer rasmlarni siqib dataURL yuboradi; faylga yozib, manzilini qaytaramiz.
func (a *API) savePhotos(id string, photos []string) []string {
	out := []string{}
	for i, p := range photos {
		if len(out) == 8 {
			break
		}
		if strings.HasPrefix(p, "/uploads/") && !strings.Contains(p, "..") {
			out = append(out, p)
			continue
		}
		m := dataURLRe.FindStringSubmatch(p)
		if m == nil {
			continue
		}
		buf, err := base64.StdEncoding.DecodeString(p[len(m[0]):])
		if err != nil || len(buf) > 1_500_000 {
			continue
		}
		ext := map[string]string{"jpeg": "jpg", "png": "png", "webp": "webp"}[m[1]]
		name := fmt.Sprintf("%s_%s_%d.%s", id, strconv.FormatInt(now(), 36), i, ext)
		if err := os.WriteFile(filepath.Join(a.cfg.DataDir, "uploads", name), buf, 0o644); err != nil {
			log.Println("rasm:", err)
			continue
		}
		out = append(out, "/uploads/"+name)
	}
	return out
}

func (a *API) loadCard(w http.ResponseWriter, r *http.Request) *Card {
	c, err := a.store.Card(r.PathValue("id"))
	if errors.Is(err, ErrNotFound) {
		fail(w, 404, "not found")
		return nil
	}
	if err != nil {
		fail(w, 500, "db")
		return nil
	}
	return c
}

// isOwner: egalik faqat whoAmI aniqlagan shaxs bo'yicha (Telegram imzosi yoki brauzer kaliti), so'rovdagi ism yoki ID bo'yicha emas.
func (a *API) isOwner(r *http.Request, c *Card) bool {
	me := a.whoAmI(r)
	return me != nil && me.Key == c.Owner
}

// loadForAnswer: javob, tilak va tashrif javobi uchun; yuborgan odam o'ziga o'zi yoza olmaydi.
func (a *API) loadForAnswer(w http.ResponseWriter, r *http.Request) *Card {
	c := a.loadCard(w, r)
	if c != nil && a.isOwner(r, c) {
		fail(w, 403, "own")
		return nil
	}
	return c
}

// ---------- marshrutlar ----------

func (a *API) config(w http.ResponseWriter, r *http.Request) {
	username, inline, direct := "", false, false
	if a.bot != nil {
		username, inline, direct = a.bot.Username(), a.bot.Inline(), a.bot.HasMain()
	}
	writeJSON(w, 200, map[string]any{"bot": username, "inline": inline, "direct": direct, "admin": a.isAdmin(a.whoAmI(r))})
}

// Admin panel: faqat .env dagi ADMIN_IDS ro'yxatidagi Telegram foydalanuvchilar uchun.
func (a *API) adminStats(w http.ResponseWriter, r *http.Request) {
	if !a.isAdmin(a.whoAmI(r)) {
		fail(w, 403, "ruxsat yo'q")
		return
	}
	st, err := a.store.Stats()
	if err != nil {
		fail(w, 500, "xato")
		return
	}
	writeJSON(w, 200, st)
}

func (a *API) saveCard(w http.ResponseWriter, r *http.Request) {
	me := a.whoAmI(r)
	if me == nil {
		fail(w, 401, "auth")
		return
	}
	var body struct {
		ID    string   `json:"id"`
		Kind  string   `json:"kind"`
		Theme string   `json:"theme"`
		Data  CardData `json:"data"`
	}
	if err := readJSON(r, &body, 14<<20); err != nil {
		fail(w, 400, "json")
		return
	}
	if !kinds[body.Kind] {
		fail(w, 400, "kind")
		return
	}
	if body.Kind == "invite" {
		if body.Data.Invite == nil || !templateRe.MatchString(body.Theme) {
			fail(w, 400, "invite")
			return
		}
	} else {
		body.Data.Invite = nil
	}
	c := &Card{ID: clip(body.ID, 12), Owner: me.Key, OwnerChat: me.Chat, Kind: body.Kind, Theme: clip(body.Theme, 40), Data: cleanData(body.Data)}
	photos := body.Data.Photos
	if c.ID != "" {
		old, err := a.store.Card(c.ID)
		if err != nil || old.Owner != me.Key {
			fail(w, 404, "not found")
			return
		}
		c.Data.Photos = a.savePhotos(c.ID, photos)
		if err := a.store.UpdateCard(c); err != nil {
			fail(w, 500, "db")
			return
		}
	} else {
		c.Data.Photos = []string{}
		if err := a.store.InsertCard(c); err != nil {
			fail(w, 500, "db")
			return
		}
		if len(photos) > 0 {
			c.Data.Photos = a.savePhotos(c.ID, photos)
			a.store.UpdateCard(c)
		}
	}
	writeJSON(w, 200, map[string]string{"id": c.ID})
}

func (a *API) getCard(w http.ResponseWriter, r *http.Request) {
	c := a.loadCard(w, r)
	if c == nil {
		return
	}
	mine := a.isOwner(r, c)
	wishes, _ := a.store.Wishes(c.ID)
	out := map[string]any{
		"id": c.ID, "kind": c.Kind, "theme": c.Theme, "data": c.Data, "created": c.Created,
		"mine": mine, "wishList": wishes,
	}
	if c.Kind == "wedding" || c.Kind == "invite" {
		rs, _ := a.store.RSVPs(c.ID)
		gw := []Wish{}
		for _, x := range rs {
			if x.Note != "" {
				gw = append(gw, Wish{Name: x.Name, Text: x.Note, Created: x.Created})
			}
		}
		if c.Kind == "wedding" {
			out["guestWishes"] = gw
		}
		if mine {
			out["rsvps"] = rs
		}
	}
	if mine {
		out["openCount"] = c.OpenCount
		out["openedAt"] = c.OpenedAt
		out["replies"], _ = a.store.Replies(c.ID)
	}
	writeJSON(w, 200, out)
}

func (a *API) deleteCard(w http.ResponseWriter, r *http.Request) {
	me := a.whoAmI(r)
	if me == nil {
		fail(w, 401, "auth")
		return
	}
	ok, err := a.store.DeleteCard(r.PathValue("id"), me.Key)
	if err != nil {
		fail(w, 500, "db")
		return
	}
	writeJSON(w, 200, map[string]bool{"ok": ok})
}

func (a *API) openCard(w http.ResponseWriter, r *http.Request) {
	c := a.loadCard(w, r)
	if c == nil {
		return
	}
	if a.isOwner(r, c) {
		writeJSON(w, 200, map[string]bool{"ok": true, "self": true})
		return
	}
	first, _ := a.store.MarkOpen(c.ID)
	if first {
		text := "👀 <b>%s</b> tabrigingizni ochdi!"
		if c.Kind == "invite" {
			text = "👀 <b>%s</b> taklifnomangiz birinchi marta ochildi!"
		}
		a.bot.Notify(c.OwnerChat, fmt.Sprintf(text, html.EscapeString(who(c.Data))), "✨ Javoblarni ko'rish", "?my="+c.ID)
	}
	writeJSON(w, 200, map[string]bool{"ok": true})
}

func (a *API) reply(w http.ResponseWriter, r *http.Request) {
	c := a.loadForAnswer(w, r)
	if c == nil {
		return
	}
	var body Reply
	if readJSON(r, &body, 16<<10) != nil {
		fail(w, 400, "json")
		return
	}
	body.Text = clip(body.Text, 800)
	body.Chips = cleanList(body.Chips, 40, 6)
	if body.Text == "" && len(body.Chips) == 0 {
		fail(w, 400, "empty")
		return
	}
	if body.Name = clip(body.Name, 60); body.Name == "" {
		body.Name = who(c.Data)
		if c.Data.Invite != nil {
			body.Name = or(c.Data.Invite.GuestName, "Mehmon")
		}
	}
	if err := a.store.AddReply(c.ID, body); err != nil {
		fail(w, 500, "db")
		return
	}
	msg := strings.TrimSpace(strings.Join(body.Chips, " · ") + "\n" + body.Text)
	a.bot.Notify(c.OwnerChat, fmt.Sprintf("💌 <b>%s</b> javob yozdi:\n\n%s", html.EscapeString(body.Name), html.EscapeString(msg)), "✨ Javoblarni ko'rish", "?my="+c.ID)
	writeJSON(w, 200, map[string]bool{"ok": true})
}

func (a *API) wish(w http.ResponseWriter, r *http.Request) {
	c := a.loadForAnswer(w, r)
	if c == nil {
		return
	}
	var body Wish
	if readJSON(r, &body, 8<<10) != nil {
		fail(w, 400, "json")
		return
	}
	body.Name, body.Text = clip(body.Name, 40), clip(body.Text, 300)
	if body.Name == "" || body.Text == "" {
		fail(w, 400, "empty")
		return
	}
	if cnt, _ := a.store.Counts(c.ID); cnt.Wishes >= 60 {
		fail(w, 429, "full")
		return
	}
	if err := a.store.AddWish(c.ID, body); err != nil {
		fail(w, 500, "db")
		return
	}
	a.bot.Notify(c.OwnerChat, fmt.Sprintf("🎈 <b>%s</b> tabrikka tilak qo'shdi:\n\n%s", html.EscapeString(body.Name), html.EscapeString(body.Text)), "📋 Tabrikni ko'rish", "?my="+c.ID)
	writeJSON(w, 200, map[string]bool{"ok": true})
}

func (a *API) rsvp(w http.ResponseWriter, r *http.Request) {
	c := a.loadForAnswer(w, r)
	if c == nil {
		return
	}
	if c.Kind != "wedding" && c.Kind != "invite" {
		fail(w, 400, "kind")
		return
	}
	var body RSVP
	if readJSON(r, &body, 8<<10) != nil {
		fail(w, 400, "json")
		return
	}
	raw := body
	body.Name, body.Note, body.Guest = clip(body.Name, 60), clip(body.Note, 300), ""
	if c.Kind == "invite" {
		body.Name, body.Note = clip(raw.Name, 80), clip(raw.Note, 500)
		if me := a.whoAmI(r); me != nil { // javobini o'zgartirgan mehmon ikki marta sanalmaydi
			body.Guest = me.Key
		}
	}
	if body.Name == "" {
		fail(w, 400, "name")
		return
	}
	if body.Status != "no" {
		body.Status = "yes"
		body.People = max(1, min(20, body.People))
	} else {
		body.People = 0
	}
	if err := a.store.AddRSVP(c.ID, body); err != nil {
		fail(w, 500, "db")
		return
	}
	line := fmt.Sprintf("✅ <b>%s</b> keladi (%d kishi)", html.EscapeString(body.Name), body.People)
	if body.Status == "no" {
		line = fmt.Sprintf("🙏 <b>%s</b> kela olmaydi", html.EscapeString(body.Name))
	}
	if body.Note != "" {
		line += "\n\n«" + html.EscapeString(body.Note) + "»"
	}
	a.bot.Notify(c.OwnerChat, line, "📋 Mehmonlar ro'yxati", "?my="+c.ID)
	writeJSON(w, 200, map[string]bool{"ok": true})
}

func (a *API) my(w http.ResponseWriter, r *http.Request) {
	me := a.whoAmI(r)
	if me == nil {
		fail(w, 401, "auth")
		return
	}
	cards, err := a.store.MyCards(me.Key)
	if err != nil {
		fail(w, 500, "db")
		return
	}
	out := make([]map[string]any, 0, len(cards))
	for _, c := range cards {
		cnt, _ := a.store.Counts(c.ID)
		out = append(out, map[string]any{
			"id": c.ID, "kind": c.Kind, "theme": c.Theme, "sub": c.Data.Sub, "title": who(c.Data),
			"created": c.Created, "openCount": c.OpenCount, "openedAt": c.OpenedAt, "counts": cnt,
		})
	}
	writeJSON(w, 200, out)
}

// Telegram shareMessage uchun tayyor xabar (rasmli karta)
func (a *API) prepare(w http.ResponseWriter, r *http.Request) {
	me := a.whoAmI(r)
	if me == nil || me.Chat == 0 || a.bot == nil {
		fail(w, 400, "telegram kerak")
		return
	}
	c, err := a.store.Card(r.PathValue("id"))
	if err != nil {
		fail(w, 404, "topilmadi")
		return
	}
	id, err := a.bot.Prepare(me.Chat, c)
	if err != nil {
		log.Println("prepare:", err)
		fail(w, 502, "telegram xatosi")
		return
	}
	writeJSON(w, 200, map[string]string{"id": id})
}
