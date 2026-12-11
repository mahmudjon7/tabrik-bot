# 1) Frontend (React + Vite)
FROM node:24-alpine AS web
WORKDIR /src/web
COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY web/ ./
RUN npm run build

# 2) Backend (Go, CGO'siz)
FROM golang:1.27-alpine AS api
WORKDIR /src/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/tabrik .

# 3) Yengil yakuniy obraz
FROM alpine:3.22
RUN apk add --no-cache ca-certificates tzdata && adduser -D -u 10001 tabrik
WORKDIR /app
COPY --from=api /out/tabrik /app/tabrik
COPY --from=web /src/web/dist /app/web/dist
ENV PORT=3300 DATA_DIR=/app/data WEB_DIR=/app/web/dist TZ=Asia/Tashkent
RUN mkdir -p /app/data && chown tabrik /app/data
USER tabrik
EXPOSE 3300
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3300/healthz || exit 1
CMD ["/app/tabrik"]
