package main

import (
	"strconv"
	"strings"
	"sync"
	"time"
)

// Foydalanuvchilar: Telegram ID bo'yicha (botga yozgan yoki Mini App'ni ochgan har kim).
const usersSchema = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL DEFAULT '', username TEXT NOT NULL DEFAULT '',
  first_seen INTEGER NOT NULL, last_seen INTEGER NOT NULL, source TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS users_first ON users(first_seen);
CREATE INDEX IF NOT EXISTS users_last ON users(last_seen);
`

type TgUser struct {
	ID       int64  `json:"id"`
	First    string `json:"first_name"`
	Last     string `json:"last_name"`
	Username string `json:"username"`
}

func (u TgUser) Name() string { return strings.TrimSpace(u.First + " " + u.Last) }

// Har so'rovda bazaga yozmaslik uchun: bir foydalanuvchi 5 daqiqada bir marta yangilanadi.
var touched sync.Map

func (s *Store) TouchUser(u TgUser, source string) {
	if u.ID == 0 {
		return
	}
	now := time.Now().UnixMilli()
	if t, ok := touched.Load(u.ID); ok && now-t.(int64) < 300_000 {
		return
	}
	touched.Store(u.ID, now)
	s.db.Exec(`INSERT INTO users(id, name, username, first_seen, last_seen, source) VALUES(?,?,?,?,?,?)
ON CONFLICT(id) DO UPDATE SET name=excluded.name, username=excluded.username, last_seen=excluded.last_seen`,
		u.ID, clip(u.Name(), 80), clip(u.Username, 40), now, now, source)
}

type DayCount struct {
	Day   string `json:"day"`
	Users int    `json:"users"`
	Cards int    `json:"cards"`
}

type AdminUser struct {
	ID        int64  `json:"id"`
	Name      string `json:"name"`
	Username  string `json:"username"`
	FirstSeen int64  `json:"firstSeen"`
	LastSeen  int64  `json:"lastSeen"`
	Cards     int    `json:"cards"`
}

type AdminStats struct {
	Users      int            `json:"users"`
	UsersToday int            `json:"usersToday"`
	UsersWeek  int            `json:"usersWeek"`
	ActiveDay  int            `json:"activeToday"`
	ActiveWeek int            `json:"activeWeek"`
	Cards      int            `json:"cards"`
	CardsToday int            `json:"cardsToday"`
	ByKind     map[string]int `json:"byKind"`
	Opened     int            `json:"opened"`
	Replies    int            `json:"replies"`
	Wishes     int            `json:"wishes"`
	Guests     int            `json:"guests"`
	Days       []DayCount     `json:"days"`
	Recent     []AdminUser    `json:"recent"`
}

func (s *Store) Stats() (AdminStats, error) {
	now := time.Now()
	y, m, d := now.Date()
	today := time.Date(y, m, d, 0, 0, 0, 0, now.Location())
	t0, w0 := today.UnixMilli(), today.AddDate(0, 0, -6).UnixMilli() // hamma vaqtlar millisekundda
	st := AdminStats{ByKind: map[string]int{}}
	one := func(q string, dst *int, args ...any) { s.db.QueryRow(q, args...).Scan(dst) }
	one(`SELECT COUNT(*) FROM users`, &st.Users)
	one(`SELECT COUNT(*) FROM users WHERE first_seen >= ?`, &st.UsersToday, t0)
	one(`SELECT COUNT(*) FROM users WHERE first_seen >= ?`, &st.UsersWeek, w0)
	one(`SELECT COUNT(*) FROM users WHERE last_seen >= ?`, &st.ActiveDay, t0)
	one(`SELECT COUNT(*) FROM users WHERE last_seen >= ?`, &st.ActiveWeek, w0)
	one(`SELECT COUNT(*) FROM cards`, &st.Cards)
	one(`SELECT COUNT(*) FROM cards WHERE created >= ?`, &st.CardsToday, t0)
	one(`SELECT COUNT(*) FROM cards WHERE open_count > 0`, &st.Opened)
	one(`SELECT COUNT(*) FROM replies`, &st.Replies)
	one(`SELECT COUNT(*) FROM wishes`, &st.Wishes)
	one(`SELECT COALESCE(SUM(people),0) FROM rsvps WHERE status='yes'`, &st.Guests)

	rows, err := s.db.Query(`SELECT kind, COUNT(*) FROM cards GROUP BY kind`)
	if err != nil {
		return st, err
	}
	for rows.Next() {
		var k string
		var n int
		rows.Scan(&k, &n)
		st.ByKind[k] = n
	}
	rows.Close()

	// Oxirgi 14 kun: yangi foydalanuvchilar va tabriklar
	for i := 13; i >= 0; i-- {
		a := today.AddDate(0, 0, -i)
		b := a.AddDate(0, 0, 1)
		dc := DayCount{Day: a.Format("01-02")}
		one(`SELECT COUNT(*) FROM users WHERE first_seen >= ? AND first_seen < ?`, &dc.Users, a.UnixMilli(), b.UnixMilli())
		one(`SELECT COUNT(*) FROM cards WHERE created >= ? AND created < ?`, &dc.Cards, a.UnixMilli(), b.UnixMilli())
		st.Days = append(st.Days, dc)
	}

	rows, err = s.db.Query(`SELECT u.id, u.name, u.username, u.first_seen, u.last_seen,
  (SELECT COUNT(*) FROM cards c WHERE c.owner = 'tg:' || u.id) FROM users u ORDER BY u.last_seen DESC LIMIT 50`)
	if err != nil {
		return st, err
	}
	defer rows.Close()
	st.Recent = []AdminUser{}
	for rows.Next() {
		var u AdminUser
		rows.Scan(&u.ID, &u.Name, &u.Username, &u.FirstSeen, &u.LastSeen, &u.Cards)
		st.Recent = append(st.Recent, u)
	}
	return st, nil
}

// ADMIN_IDS=123,456 — .env dan
func parseIDs(s string) map[int64]bool {
	m := map[int64]bool{}
	for _, p := range strings.FieldsFunc(s, func(r rune) bool { return r == ',' || r == ' ' || r == ';' }) {
		if id, err := strconv.ParseInt(p, 10, 64); err == nil {
			m[id] = true
		}
	}
	return m
}
