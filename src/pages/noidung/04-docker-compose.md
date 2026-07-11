---
layout: ../../layouts/LessonLayout.astro
title: "Docker Compose & Triển khai ứng dụng"
navTitle: "4 · Docker Compose"
description: "Vì sao cần Compose khi có nhiều container, cách Frontend–Backend giao tiếp, và tối ưu image bằng multi-stage build."
order: 4
duration: "90'"
---

Một ứng dụng thật hiếm khi chỉ có một container: frontend, backend, database, cache… Quản lý chúng bằng lệnh `docker run` thủ công nhanh chóng trở thành ác mộng. Đó là lúc Docker Compose vào cuộc.

<div class="logos">
  <img src="https://cdn.simpleicons.org/docker" alt="Docker Compose" />
  <img src="https://cdn.simpleicons.org/react" alt="React" />
  <img src="https://cdn.simpleicons.org/nodedotjs" alt="Node.js" />
  <img src="https://cdn.simpleicons.org/go" alt="Go" />
  <img src="https://cdn.simpleicons.org/postgresql" alt="PostgreSQL" />
</div>

## Tại sao cần Compose: nỗi đau của `docker run` thủ công

Để chạy một app 3 tầng bằng tay, bạn phải: tạo network, chạy DB kèm volume và biến môi trường, chạy backend nối vào network, chạy frontend map cổng, nhớ đúng thứ tự… Mỗi lần khởi động lại là gõ lại hàng chục lệnh, và không ai khác tái tạo được chính xác.

**Docker Compose** mô tả toàn bộ điều đó trong *một file YAML*. Một lệnh `docker compose up` dựng cả hệ thống. Đây chính là **Infrastructure as Code** áp dụng cho môi trường local.

<div class="why">
<strong>Tại sao "mô tả bằng file" tốt hơn "gõ lệnh"?</strong> File thì version được trong Git, review được, và là <em>tài liệu sống</em> luôn đúng với thực tế. Người mới vào đội chỉ cần <code>git clone</code> rồi <code>docker compose up</code> là có nguyên môi trường — không còn trang wiki "cách dựng máy local" dài 3 trang và luôn lỗi thời.
</div>

## Giải phẫu `docker-compose.yml`

```yaml
services:
  frontend:
    build: ./frontend          # build từ Dockerfile trong ./frontend
    ports: ["3000:80"]         # chỉ frontend cần lộ ra ngoài
    depends_on: [backend]      # khởi động sau backend
    networks: [app-net]

  backend:
    build: ./backend           # Golang hoặc Node.js
    ports: ["8000:8000"]
    environment:
      DB_HOST: db              # gọi database bằng TÊN service
    networks: [app-net]

  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - db-data:/var/lib/postgresql/data   # dữ liệu vào volume
    networks: [app-net]

networks:
  app-net:                     # mạng riêng cho cụm app này

volumes:
  db-data:                     # volume tồn tại độc lập với container
```

## Network: vì sao Frontend gọi được Backend

Cả ba service nằm trong `app-net`. Nhờ DNS nội bộ của Docker (đã học ở bài trước), backend gọi database bằng `db:5432`, và frontend gọi backend bằng `backend:8000` — **không cần biết IP**.

<div class="why">
<strong>Tại sao chỉ <code>frontend</code> cần <code>ports</code>, còn <code>backend</code> và <code>db</code> thì không nhất thiết?</strong> <code>ports</code> mở cổng ra <em>thế giới bên ngoài</em> (máy host). Backend và DB chỉ cần được truy cập <em>nội bộ</em> trong network bởi các service khác. Không lộ DB ra ngoài là nguyên tắc bảo mật cơ bản: giảm bề mặt tấn công. Compose mặc định cho phép các service trong cùng network thấy nhau qua cổng nội bộ mà không cần <code>ports</code>.
</div>

## `depends_on` và sự thật về "thứ tự khởi động"

`depends_on` đảm bảo backend *khởi động sau* db. Nhưng chú ý: nó chỉ đợi container db *chạy*, **không** đợi Postgres *sẵn sàng nhận kết nối*.

<div class="why">
<strong>Tại sao đây là cái bẫy kinh điển?</strong> "Container đang chạy" ≠ "dịch vụ bên trong đã sẵn sàng". Postgres cần vài giây để khởi tạo. Nếu backend kết nối ngay, nó sẽ lỗi. Giải pháp đúng: <em>healthcheck</em> + <code>depends_on: condition: service_healthy</code>, hoặc code backend tự retry kết nối. Bài học sâu hơn: trong hệ phân tán, luôn giả định phụ thuộc có thể chưa sẵn sàng và thiết kế để chịu được điều đó.
</div>

## Volume để backup dữ liệu

Vì dữ liệu Postgres nằm trong volume `db-data`, bạn có thể backup mà không đụng tới container:

```bash
# Backup volume ra file tar
docker run --rm \
  -v db-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/db-backup.tar.gz -C /data .
```

Kỹ thuật: chạy một container tạm gắn cả volume dữ liệu lẫn thư mục hiện tại, rồi nén. Container tạm biến mất (`--rm`) nhưng file backup ở lại.

## Từ container thành Image: `commit` vs `build`

Bạn có thể tạo image từ một container đang chạy bằng `docker commit`. Nhưng nên hiểu vì sao đây *không* phải cách nên dùng thường xuyên:

```bash
docker commit <container_id> myapp:snapshot   # chụp trạng thái container thành image
```

<div class="why">
<strong>Tại sao <code>build</code> từ Dockerfile luôn tốt hơn <code>commit</code>?</strong> <code>commit</code> tạo image từ một trạng thái bạn nghịch bằng tay — không ai biết bên trong có gì, không tái tạo được. Dockerfile là <em>công thức minh bạch, version được</em>: ai đọc cũng hiểu, ai build cũng ra kết quả giống nhau. <code>commit</code> chỉ hợp để "chụp nhanh" khi debug, không dùng cho production.
</div>

## Tối ưu Dockerfile: cache layer & multi-stage build

Đây là phần "why" quan trọng nhất của bài. Nhớ ở bài trước: mỗi dòng Dockerfile là một layer, và Docker cache layer không đổi.

### Vì sao thứ tự dòng quyết định tốc độ build

```dockerfile
# ❌ KÉM: copy hết source trước
COPY . .
RUN npm ci        # mỗi lần sửa 1 dòng code → npm ci chạy lại từ đầu!

# ✅ TỐT: copy file phụ thuộc trước
COPY package*.json ./
RUN npm ci        # chỉ chạy lại khi package.json đổi
COPY . .          # sửa code chỉ ảnh hưởng layer này
```

<div class="why">
<strong>Tại sao đảo hai dòng lại tiết kiệm hàng phút mỗi lần build?</strong> <code>npm ci</code> là bước chậm nhất. Nếu nó nằm <em>sau</em> <code>COPY . .</code>, thì mỗi lần sửa một dòng code, cache bị vô hiệu và phải cài lại toàn bộ thư viện. Đặt <code>COPY package*.json</code> trước, layer cài đặt chỉ chạy lại khi danh sách thư viện thật sự thay đổi. Nguyên tắc chung: <strong>đặt thứ ít đổi lên trên, thứ hay đổi xuống dưới.</strong>
</div>

### Multi-stage build (2 phase): image nhỏ và an toàn hơn

```dockerfile
# Phase 1: build — cần toolchain đầy đủ (nặng)
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build          # tạo ra thư mục dist/

# Phase 2: runtime — chỉ cần file tĩnh + web server (nhẹ)
FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

<div class="why">
<strong>Tại sao tách 2 phase lại quan trọng?</strong> Phase build cần Node, npm, mã nguồn, thư viện dev — hàng trăm MB, và chứa cả những thứ có thể là lỗ hổng bảo mật. Nhưng để <em>chạy</em> một app React đã build xong, bạn chỉ cần file HTML/JS tĩnh và một web server. Multi-stage vứt bỏ toàn bộ phase build, image cuối chỉ còn nginx + file tĩnh — nhỏ hơn nhiều lần, khởi động nhanh hơn, bề mặt tấn công nhỏ hơn. Image nhỏ còn nghĩa là <code>pull</code> nhanh hơn ở mọi node trong cụm Swarm.
</div>

## Thực hành (xem đáp án ở Bài giải)

1. Viết Dockerfile cho Backend (Go/Node.js) & Frontend (React.js).
2. Thiết lập network để Frontend ↔ Backend giao tiếp.
3. Dùng volume để backup dữ liệu database.
4. Từ container đã chạy, tạo Image mới bằng `commit` (và so sánh với build).
5. `docker compose up` toàn bộ stack, kiểm tra end-to-end.

> **Đầu ra của bài:** Bạn dựng được một app đa container bằng Compose, giải thích được vì sao network/volume tách bạch, và tối ưu được Dockerfile bằng cache layer + multi-stage.

---

**Tiếp theo:** [Docker Swarm — vận hành cụm container →](/noidung/05-docker-swarm) · **Bài giải:** [Compose & triển khai](/baigiai/04-compose-deploy)
