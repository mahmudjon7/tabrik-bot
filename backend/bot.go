package main

import (
	"bytes"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"html"
	"io"
	"log"
	"net/http"
	"regexp"
	"strings"
	"sync"
	"time"
)

// Bot — Telegram Bot API bilan to'g'ridan-to'g'ri ishlaydi (kutubxonasiz, tez).
// Xabarlar navbat orqali bir nechta goroutine'da yuboriladi: API so'rovi hech qachon kutib qolmaydi.
type Bot struct {
	token     string
	publicURL string
	store     *Store
	client    *http.Client
	mu        sync.RWMutex
	username  string
	queue     chan outMsg
	mode      string // "webhook" yoki "polling"
	secret    string // webhook so'rovini tekshirish uchun maxfiy kalit
	menuText  string
	inlineOK  bool      // BotFather'da /setinline yoqilganmi
	hasMain   bool      // BotFather'da asosiy Mini App sozlanganmi (startapp havolasi ishlaydi)
	inlineAt  time.Time // oxirgi tekshiruv vaqti
	admins    map[int64]bool
}

const webhookPath = "/tg/webhook"

type outMsg struct {
	method string
	body   map[string]any
}

func NewBot(token, publicURL string, store *Store, mode, secret, menuText string) *Bot {
	if token == "" {
		return nil
	}
	if mode == "" {
		mode = "polling"
		if strings.HasPrefix(publicURL, "https://") {
			mode = "webhook"
		}
	}
	if secret == "" { // berilmasa tokendan hosil qilinadi (token o'zi chiqib ketmaydi)
		h := sha256.Sum256([]byte("tabrik-webhook:" + token))
		secret = hex.EncodeToString(h[:16])
	}
	if menuText == "" {
		menuText = "Tabrik"
	}
	b := &Bot{
		token: token, publicURL: publicURL, store: store, mode: mode, secret: secret, menuText: menuText,
		client: &http.Client{Timeout: 70 * time.Second},
		queue:  make(chan outMsg, 1024),
	}
	for range 8 {
		go b.sender()
	}
	return b
}

func (b *Bot) Username() string {
	b.mu.RLock()
	defer b.mu.RUnlock()
	return b.username
}

// Inline rejim yoqilganmi — BotFather'da o'zgarsa ham qayta ishga tushirmasdan bilinadi (1 daqiqada bir tekshiriladi).
func (b *Bot) Inline() bool {
	b.mu.RLock()
	fresh, v := time.Since(b.inlineAt) < time.Minute, b.inlineOK
	b.mu.RUnlock()
	if fresh {
		return v
	}
	var me struct {
		Inline  bool `json:"supports_inline_queries"`
		HasMain bool `json:"has_main_web_app"`
	}
	if err := b.call("getMe", map[string]any{}, &me); err != nil {
		return v
	}
	b.mu.Lock()
	b.inlineOK, b.hasMain, b.inlineAt = me.Inline, me.HasMain, time.Now()
	b.mu.Unlock()
	return me.Inline
}

func (b *Bot) https() bool { return strings.HasPrefix(b.publicURL, "https://") }

func (b *Bot) call(method string, body any, out any) error {
	buf, _ := json.Marshal(body)
	resp, err := b.client.Post("https://api.telegram.org/bot"+b.token+"/"+method, "application/json", bytes.NewReader(buf))
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	var r struct {
		OK          bool            `json:"ok"`
		Result      json.RawMessage `json:"result"`
		Description string          `json:"description"`
		Parameters  struct {
			RetryAfter int `json:"retry_after"`
		} `json:"parameters"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&r); err != nil {
		return err
	}
	if !r.OK {
		if r.Parameters.RetryAfter > 0 {
			return &retryErr{time.Duration(r.Parameters.RetryAfter) * time.Second}
		}
		return fmt.Errorf("%s: %s", method, r.Description)
	}
	if out != nil {
		return json.Unmarshal(r.Result, out)
	}
	return nil
}

type retryErr struct{ after time.Duration }

func (e *retryErr) Error() string { return "retry after " + e.after.String() }

func (b *Bot) sender() {
	for m := range b.queue {
		for attempt := 0; attempt < 3; attempt++ {
			err := b.call(m.method, m.body, nil)
			if re, ok := err.(*retryErr); ok {
				time.Sleep(re.after)
				continue
			}
			if err != nil {
				log.Println("bot:", err)
			}
			break
		}
	}
}

func (b *Bot) send(method string, body map[string]any) {
	select {
	case b.queue <- outMsg{method, body}:
	default:
		log.Println("bot: navbat to'lgan, xabar tashlab yuborildi")
	}
}

func (b *Bot) appURL(suffix string) string { return b.publicURL + "/" + suffix }

func (b *Bot) webAppKB(label, suffix string) map[string]any {
	if !b.https() {
		return nil
	}
	return map[string]any{"inline_keyboard": [][]map[string]any{{{"text": label, "web_app": map[string]string{"url": b.appURL(suffix)}}}}}
}

// Tabrikni ochish + "Siz ham tabrik yozing" (ikkalasi ham Mini App'ni darhol ochadi)
func (b *Bot) cardKB(label, suffix string) map[string]any {
	if !b.https() {
		return nil
	}
	return map[string]any{"inline_keyboard": [][]map[string]any{
		{{"text": label, "web_app": map[string]string{"url": b.appURL(suffix)}}},
		{{"text": "✍️ Siz ham taklifnoma yuboring", "web_app": map[string]string{"url": b.appURL("")}}},
	}}
}

// Notify — egasiga xabar (nil bot yoki chat bo'lmasa jim o'tadi).
func (b *Bot) Notify(chat int64, htmlText, button, suffix string) {
	if b == nil || chat == 0 {
		return
	}
	body := map[string]any{"chat_id": chat, "text": htmlText, "parse_mode": "HTML"}
	if kb := b.webAppKB(button, suffix); kb != nil {
		body["reply_markup"] = kb
	}
	b.send("sendMessage", body)
}

type update struct {
	UpdateID int64 `json:"update_id"`
	Message  *struct {
		From *TgUser `json:"from"`
		Chat struct {
			ID   int64  `json:"id"`
			Type string `json:"type"`
		} `json:"chat"`
		Text string `json:"text"`
	} `json:"message"`
	InlineQuery *struct {
		ID    string `json:"id"`
		Query string `json:"query"`
	} `json:"inline_query"`
}

func (b *Bot) Run() {
	var me struct {
		Username string `json:"username"`
	}
	for {
		if err := b.call("getMe", map[string]any{}, &me); err == nil {
			break
		} else {
			log.Println("bot getMe:", err)
			time.Sleep(5 * time.Second)
		}
	}
	b.mu.Lock()
	b.username = me.Username
	b.mu.Unlock()
	log.Printf("Bot: @%s", me.Username)
	if b.https() {
		b.call("setChatMenuButton", map[string]any{"menu_button": map[string]any{"type": "web_app", "text": b.menuText, "web_app": map[string]string{"url": b.appURL("")}}}, nil)
	}
	allowed := []string{"message", "inline_query"}
	if b.mode == "webhook" {
		url := b.publicURL + webhookPath
		for {
			err := b.call("setWebhook", map[string]any{"url": url, "secret_token": b.secret, "allowed_updates": allowed, "max_connections": 80}, nil)
			if err == nil {
				log.Printf("Webhook: %s", url)
				return
			}
			log.Println("setWebhook:", err)
			time.Sleep(10 * time.Second)
		}
	}

	b.call("deleteWebhook", map[string]any{"drop_pending_updates": true}, nil)
	log.Println("Bot: polling rejimi")
	var offset int64
	for {
		var ups []update
		err := b.call("getUpdates", map[string]any{"offset": offset, "timeout": 50, "allowed_updates": allowed}, &ups)
		if err != nil {
			log.Println("getUpdates:", err)
			time.Sleep(2 * time.Second)
			continue
		}
		for _, u := range ups {
			offset = u.UpdateID + 1
			go b.handle(u) // har bir yangilanish alohida — bitta sekin so'rov boshqalarni to'xtatmaydi
		}
	}
}

// Telegram webhook: maxfiy kalit to'g'ri bo'lsa yangilanishni darhol qabul qilib, alohida ishlaymiz.
func (b *Bot) Webhook(w http.ResponseWriter, r *http.Request) {
	if subtle.ConstantTimeCompare([]byte(r.Header.Get("X-Telegram-Bot-Api-Secret-Token")), []byte(b.secret)) != 1 {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}
	var u update
	if err := json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(&u); err != nil {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	go b.handle(u)
	w.WriteHeader(http.StatusOK)
}

var startRe = regexp.MustCompile(`^/start(?:@\w+)?(?:\s+([cw])_([A-Za-z0-9]{4,12}))?\s*$`)

func (b *Bot) handle(u update) {
	defer func() {
		if r := recover(); r != nil {
			log.Println("bot panic:", r)
		}
	}()
	if q := u.InlineQuery; q != nil {
		b.inline(q.ID, strings.TrimSpace(q.Query))
		return
	}
	if u.Message == nil || u.Message.Chat.Type != "private" {
		return
	}
	chat := u.Message.Chat.ID
	if u.Message.From != nil {
		b.store.TouchUser(*u.Message.From, "bot")
	}
	if strings.HasPrefix(u.Message.Text, "/stats") && b.admins[chat] {
		b.sendStats(chat)
		return
	}
	if strings.HasPrefix(u.Message.Text, "/xatolar") && b.admins[chat] {
		b.sendFeedback(chat)
		return
	}
	m := startRe.FindStringSubmatch(strings.TrimSpace(u.Message.Text))
	if m != nil && m[2] != "" {
		c, err := b.store.Card(m[2])
		if err != nil {
			b.send("sendMessage", map[string]any{"chat_id": chat, "text": "Bu tabrik topilmadi yoki o'chirilgan 😔"})
			return
		}
		d := c.Data
		var text, label, suffix string
		switch {
		case chat == c.OwnerChat: // yuborgan odam o'z havolasini bosdi: ko'radi, lekin javob yozmaydi
			text = "👀 Buni o'zingiz yuborgansiz. Ochib ko'rishingiz mumkin, javobni esa faqat siz yuborgan odamlar yozadi."
			label, suffix = "👀 Ochib ko'rish", "?c="+c.ID
		case m[1] == "w":
			text = fmt.Sprintf("🎈 <b>%s</b> <b>%s</b> uchun tabrik tayyorlayapti.\n\nUnga o'z tilagingizni qo'shing — u sharlarni yorib, hammasini o'qiydi!", esc(or(d.From, "Do'stingiz")), esc(d.To))
			label, suffix = "✍️ Tilak qo'shish", "?w="+c.ID
		case isGreeting(c) && d.Invite != nil:
			text = fmt.Sprintf("💐 <b>%s</b>, sizga tabrik keldi!\n\n%s\n%s\n\nOchib ko'ring, ichida siz uchun maxsus so'zlar bor ✨", esc(d.Invite.Names), esc(d.Invite.EventTitle), esc(d.Invite.HostLine))
			label, suffix = "🎁 Tabrikni ochish", "?c="+c.ID
		case c.Kind == "invite":
			text = fmt.Sprintf("💌 Sizga taklifnoma keldi!\n\n<b>%s</b>\n%s\n\nOching va kelish-kelmasligingizni bildiring.", esc(d.Invite.Names), esc(d.Invite.EventTitle))
			label, suffix = "💌 Taklifnomani ochish", "?c="+c.ID
		case c.Kind == "wedding":
			text = fmt.Sprintf("💌 Sizni to'yga taklif qilishdi!\n\n<b>%s & %s</b>\n\nTaklifnomani ochib, kelish-kelmasligingizni bildiring.", esc(d.Groom), esc(d.Bride))
			label, suffix = "💌 Taklifnomani ochish", "?c="+c.ID
		default:
			text = fmt.Sprintf("🎁 <b>%s</b>, sizga tabrik keldi!\n\n<b>%s</b> siz uchun maxsus tabrik tayyorladi. Ochib ko'ring — ichida sizni ajablantiradigan narsalar bor ✨", esc(or(d.To, "Sizga")), esc(or(d.From, "Kimdir")))
			label, suffix = "🎁 Tabrikni ochish", "?c="+c.ID
		}
		body := map[string]any{"chat_id": chat, "text": text, "parse_mode": "HTML"}
		if kb := b.cardKB(label, suffix); kb != nil {
			body["reply_markup"] = kb
		}
		b.send("sendMessage", body)
		return
	}
	// "Siz ham tabrik yozing" havolasidan kelganlar: qisqa xabar, bitta bosishda ilova ochiladi
	if strings.HasPrefix(strings.TrimSpace(u.Message.Text), "/start new") {
		body := map[string]any{"chat_id": chat, "text": "✍️ Yaqinlaringiz uchun taklifnoma tayyorlang — pastdagi tugmani bosing 👇"}
		if kb := b.webAppKB("💌 Taklifnoma tayyorlash", ""); kb != nil {
			body["reply_markup"] = kb
		}
		b.send("sendMessage", body)
		return
	}
	if m != nil || u.Message.Text != "" {
		body := map[string]any{"chat_id": chat, "parse_mode": "HTML", "text": "✨ <b>BlissDay</b> — 44 tekin shablon: taklifnoma va tabriklar.\n\n" +
			"💍 To'y va nikoh\n🌷 Onajonlar uchun tabriklar\n🎂 Tug'ilgan kun\n🎉 Milliy bayramlar\n\n" +
			"Musiqa, xarita, kunlar sanog'i va mehmonlar javobi ichida.\n" +
			"Hammasi bepul. Boshlash uchun tugmani bosing 👇"}
		if b.https() {
			body["reply_markup"] = map[string]any{"inline_keyboard": [][]map[string]any{
				{{"text": "💌 Taklifnoma tayyorlash", "web_app": map[string]string{"url": b.appURL("")}}},
				{{"text": "📋 Mening taklifnomalarim", "web_app": map[string]string{"url": b.appURL("?my=all")}}},
			}}
		}
		b.send("sendMessage", body)
	}
}

var idRe = regexp.MustCompile(`^[A-Za-z0-9]{4,12}$`)

// Inline rejim: ilovadagi «Yuborish» tugmasi chat tanlatadi va shu tabrikni joylaydi.
var holidayName = map[string]string{
	"navruz": "Navro'z", "ramazon": "Ramazon hayiti", "qurbon": "Qurbon hayiti", "yangiyil": "Yangi yil",
	"bitiruv": "bitiruv", "chaqaloq": "chaqaloq", "ustoz": "Ustozlar kuni", "mustaqillik": "Mustaqillik kuni",
}

func (b *Bot) HasMain() bool {
	b.Inline()
	b.mu.RLock()
	defer b.mu.RUnlock()
	return b.hasMain
}

// Tabrikni ochish havolasi: botda asosiy Mini App sozlangan bo'lsa — to'g'ridan-to'g'ri ilova ochiladi.
func (b *Bot) openURL(prefix, id string) string {
	b.Inline() // getMe ma'lumotini yangilab turadi
	b.mu.RLock()
	direct := b.hasMain
	b.mu.RUnlock()
	if direct {
		return "https://t.me/" + b.Username() + "?startapp=" + prefix + "_" + id
	}
	return "https://t.me/" + b.Username() + "?start=" + prefix + "_" + id
}

// Tabrik shablonlarida joy va mehmonlar javobi yo'q (web/src/lib/greetingTemplates.ts).
func isGreeting(c *Card) bool { return strings.HasPrefix(c.Theme, "tabrik-") }

// Tabrik kartasi (rasm + matn + "ochish" tugmasi) — inline javob ham, shareMessage ham shuni ishlatadi.
func (b *Bot) cardResult(c *Card) map[string]any {
	d := c.Data
	to, from := esc(or(d.To, "Do'stim")), esc(or(d.From, "do'stingiz"))
	title := "Tug'ilgan kun tabrigi: " + or(d.To, "do'stingiz")
	caption := fmt.Sprintf("🎂 <b>%s</b>, sizga <b>%s</b>dan tug'ilgan kun tabrigi bor!\n\n🎁 Ochish uchun pastdagi tugmani bosing:", to, from)
	btn := "🎁 Tabrikni ochish"
	switch c.Kind {
	case "wedding":
		title = "To'y taklifnomasi: " + d.Groom + " & " + d.Bride
		caption = fmt.Sprintf("💍 <b>%s & %s</b> sizni to'yga taklif qiladi!\n\n💌 Taklifnomani ochib, kelish-kelmasligingizni bildiring:", esc(d.Groom), esc(d.Bride))
		btn = "💌 Taklifnomani ochish"
	case "holiday":
		hn := or(holidayName[d.Sub], "bayram")
		title = hn + " tabrigi: " + or(d.To, "do'stingiz")
		caption = fmt.Sprintf("🎉 <b>%s</b>, sizga <b>%s</b>dan %s tabrigi bor!\n\n🎁 Ochish uchun pastdagi tugmani bosing:", to, from, esc(hn))
	}
	photo, thumb := b.publicURL+"/cover/"+c.Theme+".jpg", b.publicURL+"/cover/"+c.Theme+".thumb.jpg"
	if c.Kind == "invite" {
		title = or(d.Invite.EventTitle, "Taklifnoma") + ": " + d.Invite.Names
		caption = fmt.Sprintf("💌 <b>%s</b>\n%s\n\nSizni taklif qilamiz! Ochib, kelish-kelmasligingizni bildiring:", esc(d.Invite.Names), esc(d.Invite.EventTitle))
		btn = "💌 Taklifnomani ochish"
		if isGreeting(c) {
			caption = fmt.Sprintf("💐 <b>%s</b>, sizga tabrik bor!\n%s\n%s\n\n🎁 Ochish uchun pastdagi tugmani bosing:", esc(d.Invite.Names), esc(d.Invite.EventTitle), esc(d.Invite.HostLine))
			btn = "🎁 Tabrikni ochish"
		}
		photo = b.inviteCover(c)
		thumb = photo
	}
	return map[string]any{
		"type": "photo", "id": c.ID, "photo_url": photo, "thumbnail_url": thumb,
		"title": title, "description": "Bosib yuboring",
		"caption": caption, "parse_mode": "HTML",
		"reply_markup": map[string]any{"inline_keyboard": [][]map[string]any{
			{{"text": btn, "url": b.openURL("c", c.ID)}},
			{{"text": "✍️ Siz ham taklifnoma yuboring", "url": b.homeURL()}},
		}},
	}
}

// Ilovaning bosh sahifasi (yangi tabrik tayyorlash uchun)
func (b *Bot) homeURL() string {
	if b.HasMain() {
		return "https://t.me/" + b.Username() + "?startapp"
	}
	return "https://t.me/" + b.Username() + "?start=new"
}

// Inline javob (BotFather'da /setinline yoqilgan bo'lsa)
func (b *Bot) inline(queryID, id string) {
	results := []map[string]any{}
	if idRe.MatchString(id) && b.Username() != "" {
		if c, err := b.store.Card(id); err == nil {
			results = append(results, b.cardResult(c))
		}
	}
	b.send("answerInlineQuery", map[string]any{"inline_query_id": queryID, "results": results, "cache_time": 5, "is_personal": true})
}

// Mini App'dagi "Yuborish" uchun: Telegram'ning shareMessage oynasi ochiladi (inline rejimsiz ham ishlaydi).
func (b *Bot) Prepare(userID int64, c *Card) (string, error) {
	var out struct {
		ID string `json:"id"`
	}
	err := b.call("savePreparedInlineMessage", map[string]any{
		"user_id": userID, "result": b.cardResult(c),
		"allow_user_chats": true, "allow_group_chats": true, "allow_channel_chats": true, "allow_bot_chats": false,
	}, &out)
	return out.ID, err
}

func esc(s string) string { return html.EscapeString(s) }

func or(a, b string) string {
	if strings.TrimSpace(a) != "" {
		return a
	}
	return b
}

// /stats — adminlar uchun qisqa hisobot (to'liq panel Mini App ichida)
func (b *Bot) sendStats(chat int64) {
	st, err := b.store.Stats()
	if err != nil {
		return
	}
	text := fmt.Sprintf("📊 <b>Tabrik statistikasi</b>\n\n"+
		"👥 Foydalanuvchilar: <b>%d</b>\n   bugun yangi: %d · 7 kunda: %d\n   bugun faol: %d · 7 kunda: %d\n\n"+
		"🎁 Tabriklar: <b>%d</b> (bugun %d)\n   tug'ilgan kun: %d · to'y: %d · bayram: %d · taklifnoma: %d\n   ochilgan: %d\n\n"+
		"💬 Javoblar: %d · 🎈 Tilaklar: %d · 🙋 To'y mehmonlari: %d",
		st.Users, st.UsersToday, st.UsersWeek, st.ActiveDay, st.ActiveWeek,
		st.Cards, st.CardsToday, st.ByKind["birthday"], st.ByKind["wedding"], st.ByKind["holiday"], st.ByKind["invite"], st.Opened,
		st.Replies, st.Wishes, st.Guests)
	body := map[string]any{"chat_id": chat, "text": text, "parse_mode": "HTML"}
	if kb := b.webAppKB("📊 Admin panel", "?admin=1"); kb != nil {
		body["reply_markup"] = kb
	}
	b.send("sendMessage", body)
}
