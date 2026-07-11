---
layout: ../../layouts/LessonLayout.astro
title: "Bài giải: Compose & triển khai full-stack"
navTitle: "4 · Compose & deploy"
description: "Lời giải: Dockerfile backend/frontend, network, backup volume, và Dockerfile multi-stage tối ưu."
order: 4
---

> Bài tập gốc ở [Nội dung · Docker Compose](/noidung/04-docker-compose).

## 1. Dockerfile

**Backend (Node.js):**

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 8000
CMD ["node", "server.js"]
```

**Backend (Go) — multi-stage, binary tĩnh:**

```dockerfile
FROM golang:1.22 AS build
WORKDIR /src
COPY go.* ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app/server .

FROM alpine:3.20
COPY --from=build /app/server /server
EXPOSE 8000
CMD ["/server"]
```

**Frontend (React) — multi-stage:**

```dockerfile
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

<div class="why">
<strong>Vì sao Go build ra image alpine chỉ vài MB?</strong> <code>CGO_ENABLED=0</code> tạo một binary tĩnh không phụ thuộc thư viện hệ thống. Image cuối chỉ cần chính binary đó — không cần cả toolchain Go. Đây là multi-stage build đẩy tới cực hạn.
</div>

## 2. `docker-compose.yml` + network

```yaml
services:
  frontend:
    build: ./frontend
    ports: ["3000:80"]
    depends_on: [backend]
    networks: [app-net]

  backend:
    build: ./backend
    environment:
      DB_HOST: db
      DB_PASSWORD: secret
    networks: [app-net]

  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
    volumes: [db-data:/var/lib/postgresql/data]
    networks: [app-net]

networks: { app-net: {} }
volumes: { db-data: {} }
```

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f backend
```

Frontend gọi `http://backend:8000`, backend gọi `db:5432` — tất cả qua tên service.

## 3. Backup volume database

```bash
docker run --rm \
  -v db-data:/data \
  -v "$(pwd)":/backup \
  alpine tar czf /backup/db-$(date +%F).tar.gz -C /data .
```

Khôi phục:

```bash
docker run --rm -v db-data:/data -v "$(pwd)":/backup \
  alpine sh -c "cd /data && tar xzf /backup/db-2026-07-11.tar.gz"
```

## 4. Từ container thành image

```bash
docker compose exec backend sh   # vào chỉnh gì đó (chỉ để minh họa)
docker commit <backend_container_id> mybackend:snapshot
docker images | grep mybackend
```

So sánh: image từ `commit` chạy được nhưng "hộp đen"; image từ Dockerfile minh bạch và tái lập. **Production luôn dùng Dockerfile.**

## 5. Chạy end-to-end

```bash
docker compose up -d --build
# Mở http://localhost:3000 — frontend gọi backend, backend đọc/ghi db
docker compose down            # dừng (giữ volume)
docker compose down -v         # dừng và XÓA cả volume — cẩn thận!
```

---
**Nội dung liên quan:** [Docker Compose](/noidung/04-docker-compose)
