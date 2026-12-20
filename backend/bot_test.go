package main

import (
	"fmt"
	"strings"
	"testing"
	"time"
)

// /start havolasi: yuborgan odamga javob so'ralmaydi, oluvchiga avvalgidek so'raladi.
func TestBotStartHavolasi(t *testing.T) {
	a := newTestApp(t)
	b := &Bot{store: a.store, publicURL: "https://sinov.test", username: "sinov_bot", inlineAt: time.Now(), queue: make(chan outMsg, 8)}
	invite := a.card("invite", "royal-wedding", "tg:111", 111)
	greeting := a.card("birthday", "gold", "tg:111", 111)
	for _, c := range []struct {
		chat  int64
		start string
		own   bool
	}{
		{111, "c_" + invite, true}, {111, "w_" + greeting, true},
		{222, "c_" + invite, false}, {222, "w_" + greeting, false},
	} {
		t.Run(fmt.Sprint(c.chat, "/", c.start[:1]), func(t *testing.T) {
			var u update
			u.Message = new(struct {
				From *TgUser `json:"from"`
				Chat struct {
					ID   int64  `json:"id"`
					Type string `json:"type"`
				} `json:"chat"`
				Text string `json:"text"`
			})
			u.Message.Chat.ID, u.Message.Chat.Type, u.Message.Text = c.chat, "private", "/start "+c.start
			b.handle(u)
			var text, kb string
			select {
			case m := <-b.queue:
				text, kb = fmt.Sprint(m.body["text"]), fmt.Sprint(m.body["reply_markup"])
			default:
				t.Fatal("bot xabar yubormadi")
			}
			if own := strings.Contains(text, "o'zingiz yuborgansiz"); own != c.own {
				t.Errorf("own=%v, matn: %s", own, text)
			}
			if !c.own && !strings.Contains(kb, strings.Replace(c.start, "_", "=", 1)) {
				t.Errorf("oluvchi tugmasi o'zgarib qolgan: %s", kb)
			}
		})
	}
}
