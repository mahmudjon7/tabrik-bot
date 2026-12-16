package main

import (
	"bufio"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type Config struct {
	Port      string
	BotToken  string
	PublicURL string
	DataDir   string
	WebDir    string
	BotMode   string
	Secret    string
	MenuText  string
	AdminIDs  string
}

func loadEnv(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		line := strings.TrimSpace(sc.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		k, v, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		k = strings.TrimSpace(k)
		if os.Getenv(k) == "" {
			os.Setenv(k, strings.Trim(strings.TrimSpace(v), `"'`))
		}
	}
}

func env(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}

func main() {
	// Yo'llar exe turgan papkaga nisbatan (C:\www\tabrik\tabrik.exe -> data/, web/dist/)
	base := "."
	if exe, err := os.Executable(); err == nil {
		base = filepath.Dir(exe)
	}
	loadEnv(filepath.Join(base, ".env"))
	cfg := Config{
		Port:      env("PORT", "3300"),
		BotToken:  os.Getenv("BOT_TOKEN"),
		PublicURL: strings.TrimRight(env("PUBLIC_URL", "http://localhost:3300"), "/"),
		DataDir:   env("DATA_DIR", filepath.Join(base, "data")),
		WebDir:    env("WEB_DIR", filepath.Join(base, "web", "dist")),
		BotMode:   os.Getenv("BOT_MODE"),
		Secret:    os.Getenv("WEBHOOK_SECRET"),
		MenuText:  os.Getenv("MENU_BUTTON_TEXT"),
		AdminIDs:  os.Getenv("ADMIN_IDS"),
	}
	if err := os.MkdirAll(filepath.Join(cfg.DataDir, "uploads"), 0o755); err != nil {
		log.Fatal(err)
	}

	store, err := OpenStore(filepath.Join(cfg.DataDir, "tabrik.sqlite"))
	if err != nil {
		log.Fatal("baza: ", err)
	}

	bot := NewBot(cfg.BotToken, cfg.PublicURL, store, cfg.BotMode, cfg.Secret, cfg.MenuText)
	admins := parseIDs(cfg.AdminIDs)
	if bot != nil {
		bot.admins = admins
	}
	api := &API{cfg: cfg, store: store, bot: bot, admins: admins}

	mux := http.NewServeMux()
	api.Routes(mux)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) { w.Write([]byte("ok")) })
	if bot != nil {
		mux.HandleFunc("POST "+webhookPath, bot.Webhook)
	}
	mux.Handle("GET /uploads/", http.StripPrefix("/uploads/", noListing(cacheForever(http.FileServer(http.Dir(filepath.Join(cfg.DataDir, "uploads")))))))
	mux.Handle("GET /", spa(cfg.WebDir))

	if bot != nil {
		go bot.Run()
	} else {
		log.Println("BOT_TOKEN yo'q — bot o'chiq, ilova brauzerda ishlaydi")
	}

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           logRequests(mux),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      30 * time.Second,
	}
	log.Printf("Tabrik: http://localhost:%s", cfg.Port)
	log.Fatal(srv.ListenAndServe())
}

// SPA: fayl bo'lsa beramiz, bo'lmasa index.html (React marshrutlari uchun).
func spa(dir string) http.Handler {
	fs := http.FileServer(http.Dir(dir))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p := filepath.Join(dir, filepath.Clean("/"+r.URL.Path))
		if st, err := os.Stat(p); err == nil && !st.IsDir() {
			if strings.HasPrefix(r.URL.Path, "/assets/") {
				w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			}
			if strings.HasPrefix(r.URL.Path, "/images/") || strings.HasPrefix(r.URL.Path, "/music/") {
				w.Header().Set("Cache-Control", "public, max-age=604800")
			}
			// Musiqa fayllari katta: sekin internetda 30 soniyalik chegara uzib qo'ymasin
			if strings.HasPrefix(r.URL.Path, "/music/") {
				http.NewResponseController(w).SetWriteDeadline(time.Now().Add(15 * time.Minute))
			}
			fs.ServeHTTP(w, r)
			return
		}
		w.Header().Set("Cache-Control", "no-cache")
		http.ServeFile(w, r, filepath.Join(dir, "index.html"))
	})
}

// Papka ro'yxati ko'rsatilmaydi: boshqalarning rasmlari ochilib qolmasin.
func noListing(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "" || strings.HasSuffix(r.URL.Path, "/") {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("X-Content-Type-Options", "nosniff")
		h.ServeHTTP(w, r)
	})
}

func cacheForever(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "public, max-age=2592000, immutable")
		h.ServeHTTP(w, r)
	})
}

func logRequests(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		h.ServeHTTP(w, r)
		if strings.HasPrefix(r.URL.Path, "/api/") {
			log.Printf("%s %s %s", r.Method, r.URL.Path, time.Since(start).Round(time.Microsecond))
		}
	})
}
