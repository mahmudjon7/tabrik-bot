package main

import (
	"errors"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

// InviteData — BlissDay taklifnomasi (web/src/lib/types.ts dagi InvitationData bilan bir xil).
type InviteData struct {
	EventTitle string       `json:"eventTitle"`
	Names      string       `json:"names"`
	GuestName  string       `json:"guestName"`
	Date       string       `json:"date"`
	Venue      string       `json:"venue"`
	MapURL     string       `json:"mapUrl"`
	Message    string       `json:"message"`
	Schedule   []InviteStep `json:"schedule"`
	TrackID    string       `json:"trackId"`
	DressCode  string       `json:"dressCode"`
	HostLine   string       `json:"hostLine"`
	Photos     []string     `json:"photos,omitempty"`
	CoverPhoto string       `json:"coverPhoto,omitempty"`
	Audience   string       `json:"audience,omitempty"` // tug'ilgan kun kimga: mom, love, girl, friend
	Bg         string       `json:"bg,omitempty"`       // tayyor fon nomi yoki rasm manzili
	Scene      string       `json:"scene,omitempty"`    // sevgi shabloni kirish sahnasi
	Letter     string       `json:"letter,omitempty"`
	SweetWords string       `json:"sweetWords,omitempty"`
	StarText   string       `json:"starText,omitempty"`
	StarPhoto  string       `json:"starPhoto,omitempty"`
}

type InviteStep struct {
	ID    string `json:"id"`
	Time  string `json:"time"`
	Title string `json:"title"`
	Note  string `json:"note"`
}

var (
	templateRe = regexp.MustCompile(`^[a-z0-9-]{2,40}$`)
	photoRe    = regexp.MustCompile(`(?i)^(/[^/\\]|https?://)`)
	webURLRe   = regexp.MustCompile(`(?i)^https?://`)
)

var (
	bgRe    = regexp.MustCompile(`^[a-z-]{2,24}$`)
	sceneRe = regexp.MustCompile(`^[a-z]{2,20}$`)
)

func cleanPhoto(s string) string {
	if s = strings.TrimSpace(s); len(s) > 1200 || !photoRe.MatchString(s) {
		return ""
	}
	return s
}

func cleanInvite(d *InviteData) *InviteData {
	if d == nil {
		return nil
	}
	c := &InviteData{
		EventTitle: clip(d.EventTitle, 120), Names: clip(d.Names, 120), GuestName: clip(d.GuestName, 120),
		Date: clip(d.Date, 40), Venue: clip(d.Venue, 200), MapURL: clip(d.MapURL, 800), Message: clip(d.Message, 1200),
		TrackID: clip(d.TrackID, 60), DressCode: clip(d.DressCode, 160), HostLine: clip(d.HostLine, 160),
		CoverPhoto: cleanPhoto(d.CoverPhoto), StarPhoto: cleanPhoto(d.StarPhoto),
		Letter: clip(d.Letter, 1500), SweetWords: clip(d.SweetWords, 400), StarText: clip(d.StarText, 200), Schedule: []InviteStep{},
	}
	if bgRe.MatchString(d.Bg) {
		c.Bg = d.Bg
	} else {
		c.Bg = cleanPhoto(d.Bg)
	}
	if sceneRe.MatchString(d.Scene) {
		c.Scene = d.Scene
	}
	switch d.Audience {
	case "mom", "love", "girl", "friend":
		c.Audience = d.Audience
	}
	if !webURLRe.MatchString(c.MapURL) {
		c.MapURL = ""
	}
	for _, s := range d.Schedule[:min(14, len(d.Schedule))] {
		c.Schedule = append(c.Schedule, InviteStep{ID: clip(s.ID, 40), Time: clip(s.Time, 20), Title: clip(s.Title, 120), Note: clip(s.Note, 160)})
	}
	for _, p := range d.Photos {
		if p = cleanPhoto(p); p != "" && len(c.Photos) < 12 {
			c.Photos = append(c.Photos, p)
		}
	}
	return c
}

// Telegram kartasi uchun rasm: faqat JPEG va to'liq manzil bo'lishi shart.
func (b *Bot) inviteCover(c *Card) string {
	p := c.Data.Cover
	if l := strings.ToLower(p); !strings.HasSuffix(l, ".jpg") && !strings.HasSuffix(l, ".jpeg") {
		p = "/images/wedding/hall-1.jpg"
	}
	if strings.HasPrefix(p, "/") {
		return b.publicURL + p
	}
	return p
}

// ---------- rasm yuklash ----------

const maxUpload = 6 << 20

// limiter: bitta IP soatiga cheklangan miqdorda rasm yuklaydi (disk to'lib qolmasligi uchun).
type limiter struct {
	mu    sync.Mutex
	hits  map[string]int
	reset time.Time
	max   int
}

func (l *limiter) Allow(key string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	if t := time.Now(); t.After(l.reset) {
		l.hits, l.reset = map[string]int{}, t.Add(time.Hour)
	}
	l.hits[key]++
	return l.hits[key] <= l.max
}

var uploads = &limiter{max: 80}

// Caddy orqasida haqiqiy manzil X-Forwarded-For ning oxirgisi bo'ladi.
func clientIP(r *http.Request) string {
	if f := r.Header.Get("X-Forwarded-For"); f != "" {
		parts := strings.Split(f, ",")
		return strings.TrimSpace(parts[len(parts)-1])
	}
	host, _, _ := net.SplitHostPort(r.RemoteAddr)
	return host
}

// Turi brauzer aytganiga emas, fayl mazmuniga qarab aniqlanadi.
func imageExt(b []byte) string {
	switch http.DetectContentType(b) {
	case "image/jpeg":
		return "jpg"
	case "image/png":
		return "png"
	case "image/webp":
		return "webp"
	}
	if len(b) > 12 && string(b[4:8]) == "ftyp" && (string(b[8:12]) == "avif" || string(b[8:12]) == "avis") {
		return "avif"
	}
	return ""
}

func (a *API) upload(w http.ResponseWriter, r *http.Request) {
	if a.whoAmI(r) == nil {
		fail(w, 401, "auth")
		return
	}
	if !uploads.Allow(clientIP(r)) {
		fail(w, 429, "limit")
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, maxUpload+64<<10)
	f, _, err := r.FormFile("file")
	if err != nil {
		var tooBig *http.MaxBytesError
		if errors.As(err, &tooBig) {
			fail(w, 413, "invalid_size")
			return
		}
		fail(w, 400, "missing_file")
		return
	}
	defer f.Close()
	defer r.MultipartForm.RemoveAll()
	buf, err := io.ReadAll(io.LimitReader(f, maxUpload+1))
	if err != nil || len(buf) == 0 || len(buf) > maxUpload {
		fail(w, 413, "invalid_size")
		return
	}
	ext := imageExt(buf)
	if ext == "" {
		fail(w, 415, "invalid_type")
		return
	}
	name := fmt.Sprintf("i%s-%s.%s", strconv.FormatInt(now(), 36), newID(), ext)
	if err := os.WriteFile(filepath.Join(a.cfg.DataDir, "uploads", name), buf, 0o644); err != nil {
		log.Println("rasm:", err)
		fail(w, 500, "write_failed")
		return
	}
	writeJSON(w, 201, map[string]string{"url": "/uploads/" + name})
}
