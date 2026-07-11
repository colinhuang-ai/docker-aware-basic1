---
layout: ../../layouts/LessonLayout.astro
title: "Bài giải: 5 lab Docker mini"
navTitle: "3 · 5 lab Docker"
description: "Lời giải chi tiết cho 5 lab: nginx, Dockerfile, volume, network và push image lên registry."
order: 3
---

> Bài tập gốc ở [Nội dung · Docker Fundamentals](/noidung/03-docker-fundamentals).

## Lab 1 — Chạy nginx

```bash
docker run -d --name web -p 8080:80 nginx
# Mở http://localhost:8080
docker logs web       # xem log truy cập
docker rm -f web      # dọn dẹp
```

`-p 8080:80` nghĩa là cổng 8080 của host → cổng 80 trong container.

## Lab 2 — Dockerfile "Hello World"

`server.js`:

```js
require('http')
  .createServer((_, res) => res.end('Hello from Docker!'))
  .listen(3000);
```

`Dockerfile`:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY server.js .
EXPOSE 3000
CMD ["node", "server.js"]
```

```bash
docker build -t hello:1.0 .
docker run -d -p 3000:3000 hello:1.0
# http://localhost:3000  →  Hello from Docker!
```

## Lab 3 — Volume giữ dữ liệu qua vòng đời container

```bash
docker volume create mydata
# Ghi dữ liệu vào volume
docker run --rm -v mydata:/data alpine sh -c "echo 'du lieu quan trong' > /data/note.txt"
# Xóa mọi container... rồi đọc lại từ container MỚI
docker run --rm -v mydata:/data alpine cat /data/note.txt
# → du lieu quan trong   (dữ liệu vẫn còn!)
```

<div class="why">
<strong>Vì sao dữ liệu sống sót?</strong> Vì nó nằm trong volume <code>mydata</code> do Docker quản lý, hoàn toàn tách khỏi container. Container chỉ là tiến trình phù du; volume mới là nơi trạng thái tồn tại.
</div>

## Lab 4 — Hai container ping nhau bằng tên

```bash
docker network create appnet

docker run -d --name api --network appnet nginx
docker run --rm --network appnet alpine sh -c "apk add -q curl && curl -s api"
# → trang mặc định của nginx  (phân giải 'api' qua DNS nội bộ)
```

Nếu <em>không</em> đặt cùng network, `curl api` sẽ báo "could not resolve host" — chứng minh vì sao custom network là bắt buộc để service discovery hoạt động.

## Lab 5 — Push image lên registry

Ví dụ với GitHub Container Registry (GHCR):

```bash
# Đăng nhập bằng Personal Access Token (scope: write:packages)
echo $CR_PAT | docker login ghcr.io -u <username> --password-stdin

docker tag hello:1.0 ghcr.io/<username>/hello:1.0
docker push ghcr.io/<username>/hello:1.0
```

Với GitLab Container Registry:

```bash
docker login registry.gitlab.com
docker tag hello:1.0 registry.gitlab.com/<user>/<repo>/hello:1.0
docker push registry.gitlab.com/<user>/<repo>/hello:1.0
```

<div class="why">
<strong>Vì sao phải <code>tag</code> theo đúng địa chỉ registry trước khi push?</strong> Tên image mã hóa cả <em>đích đến</em>. <code>ghcr.io/user/hello</code> nói cho Docker biết đẩy đi đâu. Không có tiền tố registry, Docker mặc định nhắm Docker Hub.
</div>

---
**Nội dung liên quan:** [Docker Fundamentals](/noidung/03-docker-fundamentals)
