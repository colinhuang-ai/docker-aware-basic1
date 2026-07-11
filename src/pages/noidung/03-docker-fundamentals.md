---
layout: ../../layouts/LessonLayout.astro
title: "Docker Fundamentals"
navTitle: "3 · Docker Fundamentals"
description: "Vì sao container ra đời, khác máy ảo ở đâu, và ý nghĩa thật của Image, Container, Network, Volume, Registry."
order: 3
duration: "75'"
---

Docker là mảnh ghép biến "chạy tốt trên máy tôi" thành "chạy giống nhau ở mọi nơi". Nhưng để dùng Docker đúng, bạn phải hiểu *vấn đề* nó giải quyết, không chỉ học thuộc lệnh `docker run`.

<div class="logos">
  <img src="https://cdn.simpleicons.org/docker" alt="Docker" />
  <img src="https://cdn.simpleicons.org/linux" alt="Linux" />
  <img src="https://cdn.simpleicons.org/nginx" alt="Nginx" />
</div>

## Tại sao Docker ra đời: vấn đề "môi trường không đồng nhất"

Một ứng dụng cần rất nhiều thứ để chạy: đúng phiên bản ngôn ngữ, đúng thư viện hệ thống, đúng biến môi trường. Máy dev, máy CI và server production luôn khác nhau ở đâu đó → sinh ra lỗi "chỗ tôi chạy được".

Docker đóng gói **ứng dụng + toàn bộ phụ thuộc** vào một *image* duy nhất. Image đó chạy y hệt ở mọi nơi có Docker. Vấn đề môi trường không đồng nhất biến mất.

<div class="why">
<strong>Tại sao đây là điều CI/CD ở bài trước cần?</strong> Pipeline chỉ đáng tin nếu "sản phẩm build ra" giống nhau mọi lần. Nếu artifact là mã nguồn, môi trường chạy vẫn khác nhau. Nếu artifact là <em>Docker image</em>, môi trường được đóng băng bên trong. Docker chính là mắt xích "Package" trong vòng đời DevOps.
</div>

## Container khác Máy ảo (VM) thế nào — và vì sao nhẹ hơn?

```text
   MÁY ẢO (VM)                        CONTAINER
 ┌───────────────┐                ┌───────────────┐
 │  App A │ App B │                │  App A │ App B │
 │  Libs  │ Libs  │                │  Libs  │ Libs  │
 │ Guest  │ Guest │  ← mỗi VM      ├────────┴───────┤
 │  OS    │  OS   │    một OS đầy  │  Docker Engine │  ← chia sẻ
 ├────────┴───────┤    đủ (GB)     ├────────────────┤     kernel host
 │   Hypervisor   │                │   Host OS      │
 └───────────────┘                └───────────────┘
```

- **VM** ảo hóa cả *phần cứng*: mỗi VM chạy một hệ điều hành khách đầy đủ → nặng hàng GB, khởi động hàng phút.
- **Container** ảo hóa ở tầng *hệ điều hành*: chia sẻ kernel của host, chỉ đóng gói app + thư viện → nhẹ hàng chục MB, khởi động trong mili-giây.

<div class="why">
<strong>Tại sao "nhẹ và nhanh" lại quan trọng đến thế?</strong> Vì nó thay đổi những gì bạn có thể làm. Container khởi động trong tích tắc nên ta có thể tạo/hủy liên tục — chạy một container sạch cho mỗi job CI (bài trước), scale từ 3 lên 50 bản sao trong vài giây (Swarm, bài cuối). "Nhẹ" không phải chuyện tiết kiệm RAM, mà là mở ra cả một cách vận hành mới.
</div>

## Năm khái niệm cốt lõi

### 1. Image — bản thiết kế bất biến

Image là *template read-only*, gồm nhiều **layer** xếp chồng. Mỗi lệnh trong Dockerfile tạo một layer. Image là thứ bạn *build một lần* rồi dùng lại khắp nơi.

### 2. Container — thực thể đang chạy

Container là một *instance đang chạy* của image. Cùng một image có thể sinh ra hàng trăm container. Quan hệ Image ↔ Container giống Class ↔ Object trong lập trình.

### 3. Network — cách container nói chuyện

Docker tạo mạng ảo để các container giao tiếp. Các loại: `bridge` (mặc định, mạng nội bộ trên một host), `host` (dùng chung mạng host), `overlay` (mạng trải nhiều host — dùng trong Swarm).

<div class="why">
<strong>Tại sao container gọi nhau bằng <em>tên</em> chứ không bằng IP?</strong> Vì container sinh-diệt liên tục, IP thay đổi mỗi lần. Docker có DNS nội bộ: trong cùng một network, container <code>frontend</code> gọi <code>http://backend:8000</code> và Docker tự phân giải. Đây là lý do ta luôn đặt các service liên quan vào cùng một custom network.
</div>

### 4. Volume — dữ liệu sống lâu hơn container

Container vốn *phù du (ephemeral)* — xóa đi là mất sạch dữ liệu bên trong. Volume là vùng lưu trữ *tách khỏi* vòng đời container, do Docker quản lý.

<div class="why">
<strong>Tại sao container cố tình "phù du"?</strong> Vì nó ép ta tách <em>code</em> (bất biến, trong image) khỏi <em>dữ liệu</em> (biến đổi, trong volume). Nhờ tách bạch này, bạn có thể nâng cấp app bằng cách thay container mới mà dữ liệu vẫn nguyên trong volume. Đây là nền tảng để rolling update ở bài Swarm hoạt động an toàn.
</div>

### 5. Registry — kho phân phối image

Registry là nơi *lưu và chia sẻ* image: Docker Hub (công khai), GitLab/GitHub Container Registry, Harbor (tự host). Bạn `push` image lên registry, môi trường khác `pull` về chạy — đây là cách image di chuyển từ CI đến production.

## Dockerfile: công thức tạo image

```dockerfile
FROM node:20-alpine        # image nền — vì sao alpine? nhẹ hơn nhiều
WORKDIR /app               # thư mục làm việc trong container
COPY package*.json ./      # copy file phụ thuộc trước (xem bài Compose để hiểu vì sao)
RUN npm ci                 # cài phụ thuộc → tạo một layer
COPY . .                   # copy phần còn lại của source
EXPOSE 3000                # khai báo cổng (mang tính tài liệu)
CMD ["node", "server.js"]  # lệnh chạy khi container khởi động
```

<div class="why">
<strong>Tại sao <code>RUN</code>, <code>COPY</code> mỗi cái là một layer — và điều đó ảnh hưởng gì?</strong> Docker cache từng layer. Nếu layer không đổi, lần build sau dùng lại cache thay vì chạy lại. Đó là lý do thứ tự các dòng trong Dockerfile <em>cực kỳ</em> quan trọng cho tốc độ build — chủ đề ta sẽ tối ưu ở bài Compose.
</div>

## Lệnh Docker thường dùng

```bash
docker run -p 8080:80 nginx      # chạy nginx, map cổng host:container
docker ps                        # liệt kê container đang chạy
docker ps -a                     # cả container đã dừng
docker exec -it <id> sh          # vào shell bên trong container
docker logs <id>                 # xem log
docker build -t myapp:1.0 .      # build image từ Dockerfile
docker images                    # liệt kê image
docker pull / push <image>       # kéo về / đẩy lên registry
docker volume ls                 # liệt kê volume
docker network ls                # liệt kê network
```

## Thực hành: 5 lab Docker mini (xem đáp án ở Bài giải)

1. **Nginx:** `docker run -p 8080:80 nginx` → mở trình duyệt.
2. **Dockerfile:** viết Dockerfile cho một app "Hello World", build & run.
3. **Volume:** mount volume, ghi dữ liệu, xóa container → kiểm chứng dữ liệu còn.
4. **Network:** tạo custom network, chạy 2 container, cho chúng ping nhau bằng tên.
5. **Push:** đẩy image vừa build lên GitLab/GitHub Container Registry.

> **Đầu ra của bài:** Bạn phân biệt được container với VM, giải thích được vì sao volume tách khỏi container, và tự đóng gói được một app thành image đẩy lên registry.

---

**Tiếp theo:** [Docker Compose — điều phối nhiều container →](/noidung/04-docker-compose) · **Bài giải:** [5 lab Docker](/baigiai/03-docker-labs)
