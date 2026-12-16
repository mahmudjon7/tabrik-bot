package main

import (
	"crypto/rand"
	"database/sql"
	"encoding/json"
	"errors"
	"time"

	_ "modernc.org/sqlite"
)

type Store struct{ db *sql.DB }

// CardData — tabrikning hamma maydonlari (bazada JSON bo'lib turadi).
type CardData struct {
	Sub      string   `json:"sub"`
	To       string   `json:"to"`
	From     string   `json:"from"`
	Age      int      `json:"age,omitempty"`
	Text     string   `json:"text"`
	Wishes   []string `json:"wishes"`
	Gift     string   `json:"gift"`
	Music    string   `json:"music"`
	Scenes   []string `json:"scenes"`
	UnlockAt int64    `json:"unlockAt,omitempty"`
	Collect  bool     `json:"collect"`
	Photos   []string `json:"photos"`
	Groom    string   `json:"groom,omitempty"`
	Bride    string   `json:"bride,omitempty"`
	Date     string   `json:"date,omitempty"`
	Venue    string   `json:"venue,omitempty"`
	Address  string   `json:"address,omitempty"`
	Map      string   `json:"map,omitempty"`
	Hosts    string   `json:"hosts,omitempty"`

	Invite *InviteData `json:"invite,omitempty"` // kind = "invite"
	Cover  string      `json:"cover,omitempty"`  // Telegram kartasi uchun muqova
}

type Card struct {
	ID        string
	Owner     string
	OwnerChat int64
	Kind      string
	Theme     string
	Data      CardData
	Created   int64
	OpenedAt  int64
	OpenCount int
}

type Reply struct {
	Name    string   `json:"name"`
	Text    string   `json:"text"`
	Chips   []string `json:"chips"`
	Created int64    `json:"created"`
}

type Wish struct {
	Name    string `json:"name"`
	Text    string `json:"text"`
	Created int64  `json:"created"`
}

type RSVP struct {
	Name    string `json:"name"`
	Status  string `json:"status"`
	People  int    `json:"people"`
	Note    string `json:"note"`
	Created int64  `json:"created"`
	Guest   string `json:"-"` // kim javob bergani: qayta yuborsa eskisi yangilanadi
}

var ErrNotFound = errors.New("not found")

func OpenStore(path string) (*Store, error) {
	db, err := sql.Open("sqlite", "file:"+path+"?_pragma=journal_mode(WAL)&_pragma=busy_timeout(5000)&_pragma=synchronous(NORMAL)&_pragma=foreign_keys(ON)")
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(4)
	_, err = db.Exec(`
CREATE TABLE IF NOT EXISTS cards (
  id TEXT PRIMARY KEY, owner TEXT NOT NULL, owner_chat INTEGER NOT NULL DEFAULT 0,
  kind TEXT NOT NULL, theme TEXT NOT NULL, data TEXT NOT NULL,
  created INTEGER NOT NULL, opened_at INTEGER NOT NULL DEFAULT 0, open_count INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS cards_owner ON cards(owner, created);
CREATE TABLE IF NOT EXISTS replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT, card_id TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  name TEXT NOT NULL, text TEXT NOT NULL, chips TEXT NOT NULL, created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS replies_card ON replies(card_id);
CREATE TABLE IF NOT EXISTS wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT, card_id TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  name TEXT NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS wishes_card ON wishes(card_id);
CREATE TABLE IF NOT EXISTS rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT, card_id TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  name TEXT NOT NULL, status TEXT NOT NULL, people INTEGER NOT NULL, note TEXT NOT NULL, created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rsvps_card ON rsvps(card_id);
` + usersSchema + feedbackSchema)
	if err != nil {
		return nil, err
	}
	// Eski bazaga yangi ustun (bo'lmasa) qo'shiladi, ma'lumotlar joyida qoladi
	var has int
	if err := db.QueryRow(`SELECT COUNT(*) FROM pragma_table_info('rsvps') WHERE name='guest'`).Scan(&has); err != nil {
		return nil, err
	}
	if has == 0 {
		if _, err := db.Exec(`ALTER TABLE rsvps ADD COLUMN guest TEXT NOT NULL DEFAULT ''`); err != nil {
			return nil, err
		}
	}
	_, err = db.Exec(`CREATE UNIQUE INDEX IF NOT EXISTS rsvps_guest ON rsvps(card_id, guest) WHERE guest <> ''`)
	return &Store{db: db}, err
}

const idChars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"

func newID() string {
	b := make([]byte, 8)
	rand.Read(b)
	for i := range b {
		b[i] = idChars[int(b[i])%len(idChars)]
	}
	return string(b)
}

func now() int64 { return time.Now().UnixMilli() }

func (s *Store) InsertCard(c *Card) error {
	data, _ := json.Marshal(c.Data)
	c.Created = now()
	for range 5 {
		c.ID = newID()
		_, err := s.db.Exec(`INSERT INTO cards (id, owner, owner_chat, kind, theme, data, created) VALUES (?,?,?,?,?,?,?)`,
			c.ID, c.Owner, c.OwnerChat, c.Kind, c.Theme, string(data), c.Created)
		if err == nil {
			return nil
		}
	}
	return errors.New("id")
}

func (s *Store) UpdateCard(c *Card) error {
	data, _ := json.Marshal(c.Data)
	r, err := s.db.Exec(`UPDATE cards SET kind=?, theme=?, data=? WHERE id=? AND owner=?`, c.Kind, c.Theme, string(data), c.ID, c.Owner)
	if err != nil {
		return err
	}
	if n, _ := r.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}

func scanCard(row interface{ Scan(...any) error }) (*Card, error) {
	var c Card
	var data string
	err := row.Scan(&c.ID, &c.Owner, &c.OwnerChat, &c.Kind, &c.Theme, &data, &c.Created, &c.OpenedAt, &c.OpenCount)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	json.Unmarshal([]byte(data), &c.Data)
	return &c, nil
}

const cardCols = `id, owner, owner_chat, kind, theme, data, created, opened_at, open_count`

func (s *Store) Card(id string) (*Card, error) {
	return scanCard(s.db.QueryRow(`SELECT `+cardCols+` FROM cards WHERE id=?`, id))
}

func (s *Store) MyCards(owner string) ([]*Card, error) {
	rows, err := s.db.Query(`SELECT `+cardCols+` FROM cards WHERE owner=? ORDER BY created DESC LIMIT 100`, owner)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []*Card
	for rows.Next() {
		c, err := scanCard(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

func (s *Store) DeleteCard(id, owner string) (bool, error) {
	r, err := s.db.Exec(`DELETE FROM cards WHERE id=? AND owner=?`, id, owner)
	if err != nil {
		return false, err
	}
	n, _ := r.RowsAffected()
	return n > 0, nil
}

// MarkOpen birinchi ochilishda true qaytaradi.
func (s *Store) MarkOpen(id string) (bool, error) {
	r, err := s.db.Exec(`UPDATE cards SET open_count = open_count + 1, opened_at = ? WHERE id=? AND opened_at = 0`, now(), id)
	if err != nil {
		return false, err
	}
	if n, _ := r.RowsAffected(); n > 0 {
		return true, nil
	}
	_, err = s.db.Exec(`UPDATE cards SET open_count = open_count + 1 WHERE id=?`, id)
	return false, err
}

func (s *Store) AddReply(cardID string, r Reply) error {
	chips, _ := json.Marshal(r.Chips)
	_, err := s.db.Exec(`INSERT INTO replies (card_id, name, text, chips, created) VALUES (?,?,?,?,?)`, cardID, r.Name, r.Text, string(chips), now())
	return err
}

func (s *Store) Replies(cardID string) ([]Reply, error) {
	rows, err := s.db.Query(`SELECT name, text, chips, created FROM replies WHERE card_id=? ORDER BY created`, cardID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Reply{}
	for rows.Next() {
		var r Reply
		var chips string
		if err := rows.Scan(&r.Name, &r.Text, &chips, &r.Created); err != nil {
			return nil, err
		}
		json.Unmarshal([]byte(chips), &r.Chips)
		out = append(out, r)
	}
	return out, rows.Err()
}

func (s *Store) AddWish(cardID string, w Wish) error {
	_, err := s.db.Exec(`INSERT INTO wishes (card_id, name, text, created) VALUES (?,?,?,?)`, cardID, w.Name, w.Text, now())
	return err
}

func (s *Store) Wishes(cardID string) ([]Wish, error) {
	rows, err := s.db.Query(`SELECT name, text, created FROM wishes WHERE card_id=? ORDER BY created`, cardID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Wish{}
	for rows.Next() {
		var w Wish
		if err := rows.Scan(&w.Name, &w.Text, &w.Created); err != nil {
			return nil, err
		}
		out = append(out, w)
	}
	return out, rows.Err()
}

func (s *Store) AddRSVP(cardID string, r RSVP) error {
	_, err := s.db.Exec(`INSERT INTO rsvps (card_id, name, status, people, note, created, guest) VALUES (?,?,?,?,?,?,?)
		ON CONFLICT(card_id, guest) WHERE guest <> '' DO UPDATE SET name=excluded.name, status=excluded.status, people=excluded.people, note=excluded.note, created=excluded.created`,
		cardID, r.Name, r.Status, r.People, r.Note, now(), r.Guest)
	return err
}

func (s *Store) RSVPs(cardID string) ([]RSVP, error) {
	rows, err := s.db.Query(`SELECT name, status, people, note, created FROM rsvps WHERE card_id=? ORDER BY created`, cardID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []RSVP{}
	for rows.Next() {
		var r RSVP
		if err := rows.Scan(&r.Name, &r.Status, &r.People, &r.Note, &r.Created); err != nil {
			return nil, err
		}
		out = append(out, r)
	}
	return out, rows.Err()
}

type Counts struct {
	Replies int `json:"replies"`
	Wishes  int `json:"wishes"`
	RSVPs   int `json:"rsvps"`
	Guests  int `json:"guests"`
}

func (s *Store) Counts(cardID string) (Counts, error) {
	var c Counts
	err := s.db.QueryRow(`SELECT
	  (SELECT COUNT(*) FROM replies WHERE card_id=?1),
	  (SELECT COUNT(*) FROM wishes WHERE card_id=?1),
	  (SELECT COUNT(*) FROM rsvps WHERE card_id=?1),
	  (SELECT COALESCE(SUM(people),0) FROM rsvps WHERE card_id=?1 AND status='yes')`, cardID).
		Scan(&c.Replies, &c.Wishes, &c.RSVPs, &c.Guests)
	return c, err
}
