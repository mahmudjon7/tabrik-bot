# Tabrik

Interaktiv tug'ilgan kun, to'y va bayram tabriklari (Telegram Mini App).

- `backend/` — Go: API, SQLite (modernc, CGO'siz), Telegram bot (kutubxonasiz, long polling, 8 ta yuboruvchi goroutine)
- `web/` — React + TypeScript + Vite, animatsiyalar `motion`
- `web/public/emoji/` — 3D stikerlar: Microsoft Fluent Emoji (MIT litsenziya)

- `web/src/app`, `components`, `lib` — BlissDay sayti (1:1 nusxa); `web/src/shims` — Next.js o'rnini bosuvchi fayllar
- `web/src/legacy` — eski tabriklar, egasining sahifasi (`/?my=all`) va admin panel (`/?admin=1`)

## Ishga tushirish

```
cd web && npm install && npm run build
cd ../backend && go build -o ../tabrik.exe .
../tabrik.exe        # http://localhost:3300
```

`.env` (exe yonida): `BOT_TOKEN`, `PUBLIC_URL` (HTTPS manzil), `PORT`. Token bo'lmasa ilova botsiz, brauzerda ishlaydi.
BotFather'da inline rejimni yoqing (`/setinline`) — «Telegram'da yuborish» tugmasi shu orqali ishlaydi.

## Serverga o'rnatish (Docker + webhook)

Server: `/srv/tabrik` (git clone), sayt: https://tabrik.gamemasters.uz

```bash
cd /srv/tabrik
cp .env.example .env && nano .env      # BOT_TOKEN va boshqalarni yozing
docker compose up -d --build
docker compose logs -f                 # "Webhook: https://.../tg/webhook" chiqishi kerak
```

Yangilash: `git pull && docker compose up -d --build`. Sozlamani o'zgartirgach: `docker compose up -d` (qayta ishga tushadi).
Caddy (Qabul compose'idagi) `/srv/caddy-sites/tabrik.caddy` orqali `tabrik:3300` ga uzatadi.
