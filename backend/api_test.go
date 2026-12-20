package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"path/filepath"
	"strings"
	"testing"
)

const testToken = "12345:sinov"

// signInit: Telegram bergandek imzolangan initData.
func signInit(id int64, token string) string {
	v := url.Values{"auth_date": {"1700000000"}, "user": {fmt.Sprintf(`{"id":%d,"first_name":"Sinov"}`, id)}}
	mac := hmac.New(sha256.New, []byte("WebAppData"))
	mac.Write([]byte(token))
	secret := mac.Sum(nil)
	mac = hmac.New(sha256.New, secret)
	mac.Write([]byte("auth_date=" + v.Get("auth_date") + "\nuser=" + v.Get("user")))
	v.Set("hash", hex.EncodeToString(mac.Sum(nil)))
	return v.Encode()
}

type testApp struct {
	t     *testing.T
	store *Store
	mux   *http.ServeMux
}

func newTestApp(t *testing.T) *testApp {
	store, err := OpenStore(filepath.Join(t.TempDir(), "sinov.sqlite"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { store.db.Close() })
	mux := http.NewServeMux()
	(&API{cfg: Config{BotToken: testToken}, store: store}).Routes(mux)
	return &testApp{t, store, mux}
}

func (a *testApp) do(method, path, body string, headers map[string]string) (int, map[string]any) {
	a.t.Helper()
	r := httptest.NewRequest(method, path, strings.NewReader(body))
	for k, v := range headers {
		r.Header.Set(k, v)
	}
	w := httptest.NewRecorder()
	a.mux.ServeHTTP(w, r)
	out := map[string]any{}
	json.Unmarshal(w.Body.Bytes(), &out)
	return w.Code, out
}

func (a *testApp) card(kind, theme, owner string, chat int64) string {
	a.t.Helper()
	c := &Card{Owner: owner, OwnerChat: chat, Kind: kind, Theme: theme}
	if kind == "invite" {
		c.Data.Invite = &InviteData{Names: "Ali va Laylo", EventTitle: "To'y"}
	}
	if err := a.store.InsertCard(c); err != nil {
		a.t.Fatal(err)
	}
	return c.ID
}

var answerPaths = []struct{ kind, theme, path, body string }{
	{"invite", "royal-wedding", "rsvp", `{"name":"Boshqa ism","status":"yes","people":2}`},
	{"invite", "tabrik-ona", "reply", `{"name":"Boshqa ism","text":"Rahmat"}`},
	{"wedding", "gold", "rsvp", `{"name":"Boshqa ism","status":"no"}`},
	{"birthday", "gold", "reply", `{"text":"Rahmat","chips":[]}`},
	{"birthday", "gold", "wish", `{"name":"Boshqa ism","text":"Baxt"}`},
	{"holiday", "gold", "reply", `{"text":"Rahmat","chips":[]}`},
}

const (
	ownerGuest = "egasiningKaliti1234"
	otherGuest = "mehmonningKaliti123"
)

func (a *testApp) answers(id string) int {
	c, err := a.store.Counts(id)
	if err != nil {
		a.t.Fatal(err)
	}
	return c.Replies + c.Wishes + c.RSVPs
}

func TestYuboruvchiOzigaJavobYozaOlmaydi(t *testing.T) {
	a := newTestApp(t)
	cases := []struct {
		name, owner string
		chat        int64
		headers     map[string]string
	}{
		{"telegram", "tg:111", 111, map[string]string{"X-Tg-Init": signInit(111, testToken), "X-Guest": otherGuest}},
		{"brauzer", "g:" + ownerGuest, 0, map[string]string{"X-Guest": ownerGuest}},
	}
	for _, c := range cases {
		for _, p := range answerPaths {
			t.Run(c.name+"/"+p.kind+"/"+p.path, func(t *testing.T) {
				id := a.card(p.kind, p.theme, c.owner, c.chat)
				code, out := a.do("POST", "/api/cards/"+id+"/"+p.path, p.body, c.headers)
				if code != 403 || out["error"] != "own" {
					t.Errorf("kutilgan 403 own, keldi %d %v", code, out)
				}
				if n := a.answers(id); n != 0 {
					t.Errorf("bazaga %d ta javob yozilib qoldi", n)
				}
				code, out = a.do("GET", "/api/cards/"+id, "", c.headers)
				if code != 200 || out["mine"] != true {
					t.Errorf("egasi o'zinikini ko'ra olishi kerak: %d mine=%v", code, out["mine"])
				}
			})
		}
	}
}

func TestOluvchiJavobYozaOladi(t *testing.T) {
	a := newTestApp(t)
	for name, headers := range map[string]map[string]string{
		"telegram": {"X-Tg-Init": signInit(222, testToken), "X-Guest": otherGuest},
		"brauzer":  {"X-Guest": otherGuest},
		"kalitsiz": {},
	} {
		for _, p := range answerPaths {
			t.Run(name+"/"+p.kind+"/"+p.path, func(t *testing.T) {
				id := a.card(p.kind, p.theme, "tg:111", 111)
				if code, out := a.do("POST", "/api/cards/"+id+"/"+p.path, p.body, headers); code != 200 {
					t.Errorf("kutilgan 200, keldi %d %v", code, out)
				}
				if n := a.answers(id); n != 1 {
					t.Errorf("1 ta javob kutilgan, bazada %d", n)
				}
				if _, out := a.do("GET", "/api/cards/"+id, "", headers); out["mine"] != false {
					t.Errorf("oluvchi egasi deb topildi")
				}
			})
		}
	}
}

// Mijoz aytgan ID emas, faqat imzosi to'g'ri initData egalikni belgilaydi.
func TestSoxtaIDEgasiDebTopilmaydi(t *testing.T) {
	a := newTestApp(t)
	id := a.card("invite", "royal-wedding", "tg:111", 111)
	_, out := a.do("GET", "/api/cards/"+id, "", map[string]string{"X-Tg-Init": signInit(111, "999:boshqa"), "X-Guest": otherGuest})
	if out["mine"] != false || out["rsvps"] != nil {
		t.Errorf("soxta imzo egasi deb qabul qilindi: %v", out)
	}
}
