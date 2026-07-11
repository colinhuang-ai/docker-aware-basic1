# Syllabus: DevOps chuyên sâu — Git, CI/CD & Docker (1 buổi · 8 giờ)

> **Đối tượng:** Lập trình viên / DevOps mới, đã biết cơ bản Linux & lập trình web.
> **Thời lượng:** 8 giờ (5 session) · **Hình thức:** Lý thuyết + thực hành trực tiếp (hands-on).
> **Mục tiêu tổng quát:** Sau buổi học, học viên nắm được vòng đời DevOps, quản lý mã nguồn với Git/GitLab, dựng pipeline CI/CD với GitLab Runner & GitHub Actions, đóng gói & triển khai ứng dụng bằng Docker/Compose, và hiểu cách vận hành cụm container (Docker Swarm).

## Yêu cầu chuẩn bị (gửi học viên trước buổi học)
- Máy có RAM ≥ 8GB, đã cài **Docker Desktop** (Win/Mac) hoặc **Docker Engine** (Linux).
- Cài **Git**, **VS Code**, tài khoản **GitHub** & **GitLab** (gitlab.com hoặc self-hosted).
- 2–3 VM/Cloud instance (Ubuntu 22.04) cho phần Swarm — hoặc dùng `docker-machine`/multipass local.
- Repo mẫu (giảng viên chuẩn bị sẵn): backend Golang + Node.js, frontend React.js.

## Lịch trình tổng quan

| Session | Thời gian | Chủ đề | Trọng tâm |
|---|---|---|---|
| **0** | 08:30–08:45 (15') | Khai mạc & tổng quan DevOps | Định hình tư duy DevOps |
| **1** | 08:45–10:00 (75') | Version Control với Git, GitHub, GitLab | Quản lý mã nguồn |
| — | 10:00–10:15 (15') | ☕ Giải lao | |
| **2** | 10:15–11:45 (90') | CI/CD: GitLab Runner & GitHub Actions | Tự động hóa build |
| — | 11:45–13:00 (75') | 🍜 Nghỉ trưa | |
| **3** | 13:00–14:15 (75') | Docker Fundamentals | Container/Image/Network/Volume |
| **4** | 14:15–15:45 (90') | Docker Compose & Triển khai ứng dụng | Multi-container app |
| — | 15:45–16:00 (15') | ☕ Giải lao | |
| **5** | 16:00–17:15 (75') | Docker Cluster & Docker Swarm | Orchestration cơ bản |
| — | 17:15–17:30 (15') | Tổng kết, Q&A, giao bài về nhà | |

---

## SESSION 0 — Khai mạc & Tư duy DevOps (15')

- DevOps là gì: văn hóa + quy trình + công cụ, không chỉ là "một chức danh".
- Vấn đề "wall of confusion" giữa Dev và Ops → DevOps giải quyết thế nào.
- Vòng đời DevOps: **Plan → Code → Build → Test → Release → Deploy → Operate → Monitor**.
- Các khái niệm cốt lõi: CI (Continuous Integration), CD (Delivery/Deployment), IaC, GitOps.
- Bức tranh công cụ trong buổi học: Git ⟶ GitLab/GitHub CI ⟶ Docker ⟶ Swarm.

**Đầu ra:** Học viên vẽ được sơ đồ pipeline "commit → build → image → deploy".

---

## SESSION 1 — Version Control System (75')

### Lý thuyết (30')
**1.1. Tổng quan Version Control**
- Tại sao cần VCS? Quản lý thay đổi, lịch sử, phối hợp nhiều dev, khả năng rollback.
- Centralized (SVN) vs Distributed (Git). Vì sao Git thắng thế.

**1.2. GitHub, GitLab là gì**
- So sánh GitHub vs GitLab: tính năng nổi bật, ưu điểm từng nền tảng.

| Tiêu chí | GitHub | GitLab |
|---|---|---|
| CI/CD tích hợp | GitHub Actions | GitLab CI/CD (built-in) |
| Self-hosted | GitHub Enterprise | GitLab CE/EE (miễn phí self-host) |
| Registry | Container/Package Registry | Container Registry tích hợp |
| Điểm mạnh | Cộng đồng open-source lớn | DevOps "all-in-one" trọn vòng đời |

**1.3. Cài đặt GitLab (self-hosted)**
- Hướng dẫn cài GitLab CE trên **Ubuntu 22.04 / CentOS 7** (Omnibus package).
- Cấu hình `external_url`, reconfigure, đăng nhập root lần đầu.

**1.4. Các lệnh Git thường dùng**
- `init`, `clone`, `add`, `commit`, `push`, `pull`, `merge`, `branch`, `checkout`, `log`, `status`, `stash`, `rebase`.
- Mô hình nhánh: **Git Flow** vs **GitHub Flow** vs **Trunk-based**.
- Xử lý xung đột (merge conflict).

### 🧪 Thực hành 1: Quản lý mã nguồn với Git & GitLab (45')
1. Tạo repo trên GitLab, clone về máy.
2. Tạo nhánh `feature/login`, commit thay đổi, push.
3. Tạo **Merge Request**, review, merge vào `main`.
4. Tạo tình huống conflict giữa 2 học viên và giải quyết.

### 🤖 AI-assisted
> **Dựng thử GitLab Runner bằng batch file.**
> Dùng AI (Claude/Copilot) sinh script `.bat`/`.sh` để tự động: cài `gitlab-runner`, register runner với token, và khởi động service. Học viên đọc hiểu và chỉnh sửa script AI sinh ra thay vì gõ tay từ đầu.

---

## SESSION 2 — CI/CD: GitLab Runner & GitHub Actions (90')

### Lý thuyết (35')
**2.1. Khái niệm Pipeline CI/CD**
- Stage, Job, Runner, Artifact, Cache.
- Pipeline chạy khi nào: on push / on MR / on tag / scheduled.

**2.2. GitLab Runner**
- Runner là gì, các loại executor: **shell, docker, kubernetes**.
- Cấu trúc file `.gitlab-ci.yml`: `stages`, `script`, `image`, `rules`, `artifacts`.

```yaml
# Ví dụ .gitlab-ci.yml
stages: [build, test, deploy]

build-job:
  stage: build
  image: node:20
  script:
    - npm ci
    - npm run build
  artifacts:
    paths: [dist/]

test-job:
  stage: test
  image: node:20
  script: [npm test]

deploy-job:
  stage: deploy
  script: [echo "Deploying..."]
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
```

**2.3. GitHub Actions (GitHub Build)**
- Workflow `.github/workflows/*.yml`: `on`, `jobs`, `steps`, `uses`, `runs-on`.
- Build & push Docker image lên registry bằng Actions.

```yaml
# .github/workflows/build.yml
name: Build
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build Docker image
        run: docker build -t myapp:${{ github.sha }} .
```

### 🧪 Thực hành 2: Dựng pipeline CI/CD (55')
1. Register một GitLab Runner (docker executor) cho repo ở Session 1.
2. Viết `.gitlab-ci.yml`: stage build + test tự chạy khi push.
3. Xem pipeline chạy, đọc log, tải artifact.
4. **Song song:** tạo GitHub Actions workflow build Docker image cho cùng project.
5. So sánh trải nghiệm GitLab CI vs GitHub Actions.

---

## SESSION 3 — Docker Fundamentals (75')

### Lý thuyết + Demo (35')
**3.1. Các thành phần quan trọng của Docker**
- **Image**: template read-only, gồm các layer.
- **Container**: instance đang chạy của image.
- **Network**: bridge, host, none, overlay — cách container giao tiếp.
- **Volume**: lưu trữ dữ liệu bền vững, tách khỏi vòng đời container.
- **Docker Registry**: nơi lưu & phân phối image (Docker Hub, GitLab/GitHub Registry, Harbor).

**3.2. Lệnh Docker cơ bản**
- `docker run/ps/stop/rm/logs/exec`, `docker build`, `docker pull/push`, `docker images`, `docker volume/network ls`.
- Dockerfile cơ bản: `FROM`, `WORKDIR`, `COPY`, `RUN`, `EXPOSE`, `CMD`, `ENTRYPOINT`.

### 🧪 Lab Docker mini (40') — chia nhỏ, làm nhanh
- **Mini-lab 3.1:** Chạy `nginx`, map port `-p 8080:80`, xem trang web.
- **Mini-lab 3.2:** Viết Dockerfile cho 1 app "Hello World" (Node hoặc Go), build & run.
- **Mini-lab 3.3:** Tạo volume, mount vào container, ghi dữ liệu, xóa container rồi kiểm chứng dữ liệu còn.
- **Mini-lab 3.4:** Tạo custom network, chạy 2 container, ping nhau bằng tên container.
- **Mini-lab 3.5:** Push image vừa build lên GitLab/GitHub Container Registry.

---

## SESSION 4 — Docker Compose & Triển khai ứng dụng (90')

### Lý thuyết (30')
**4.1. Docker Compose**
- Vấn đề khi chạy nhiều container thủ công → Compose giải quyết.
- Cấu trúc `docker-compose.yml`: `services`, `networks`, `volumes`, `depends_on`, `environment`, `ports`.
- Lệnh: `docker compose up -d`, `down`, `logs`, `ps`, `build`.

```yaml
# docker-compose.yml — ví dụ full stack
services:
  backend:
    build: ./backend        # Golang hoặc Node.js
    ports: ["8000:8000"]
    networks: [app-net]
  frontend:
    build: ./frontend       # React.js
    ports: ["3000:80"]
    depends_on: [backend]
    networks: [app-net]
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
    volumes: [db-data:/var/lib/postgresql/data]
    networks: [app-net]

networks:
  app-net:
volumes:
  db-data:
```

**4.2. Network Configuration**
- Thiết lập mạng để Frontend gọi được Backend qua service name (DNS nội bộ của Docker).

### 🧪 Thực hành 4: Triển khai ứng dụng full-stack (60')
- **Practice 4.1:** Viết Dockerfile cho Backend (Golang/Node.js) & Frontend (React.js).
- **Practice 4.2:** Thiết lập network để Frontend ↔ Backend giao tiếp được.
- **Practice 4.3:** Dùng volume để backup dữ liệu database.
- **Practice 4.4:** Từ container Frontend/Backend đã chạy, commit thành Image mới (`docker commit`) và so sánh với build từ Dockerfile.
- **Practice 4.5:** `docker compose up` toàn bộ stack, kiểm tra ứng dụng chạy end-to-end.

### 🤖 AI-assisted
> **Tối ưu Dockerfile bằng AI.**
> Dùng AI để: (1) sắp xếp lại thứ tự build layer để tận dụng cache (COPY `package.json` trước, `npm install`, rồi mới COPY source); (2) chuyển sang **multi-stage build (2 phase)** — phase build (đủ toolchain) và phase runtime (image nhỏ gọn). So sánh dung lượng image trước/sau.

```dockerfile
# Ví dụ 2-phase (multi-stage) build cho React
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

---

## SESSION 5 — Docker Cluster & Docker Swarm (75')

### Lý thuyết (30')
**5.1. Vì sao cần orchestration**
- Giới hạn của single-host: scale, high-availability, rolling update, self-healing.
- Giới thiệu các giải pháp **Docker cluster / orchestration**:
  - **Docker Swarm** — đơn giản, tích hợp sẵn trong Docker.
  - **Kubernetes** — mạnh, phức tạp, chuẩn công nghiệp (giới thiệu để so sánh).
  - **Nomad** — nhẹ (điểm qua).

**5.2. Kiến trúc Docker Swarm**
- **Manager node** (quản lý cluster, raft consensus) vs **Worker node** (chạy task).
- Khái niệm: **Service, Task, Replica, Overlay network, Ingress routing mesh**.
- Rolling update & rollback, scale service.

### 🧪 Thực hành 5: Cài đặt & vận hành Docker Swarm (45')
1. **Khởi tạo cluster:** trên manager: `docker swarm init --advertise-addr <IP>`.
2. **Join node:** chạy `docker swarm join --token ...` trên các worker.
3. Kiểm tra: `docker node ls`.
4. **Deploy service:**
   ```bash
   docker service create --name web --replicas 3 -p 80:80 nginx
   docker service ls
   docker service ps web
   ```
5. **Scale:** `docker service scale web=5`.
6. **Rolling update:** `docker service update --image nginx:alpine web`.
7. **Deploy stack** từ compose file: `docker stack deploy -c docker-compose.yml myapp`.
8. Thử tắt 1 node → quan sát Swarm tự reschedule (self-healing).

---

## Tổng kết & Bài về nhà (15')
- Ôn lại pipeline hoàn chỉnh: **Git commit → CI build → Docker image → Registry → Swarm deploy**.
- Q&A.
- **Bài về nhà:** Xây dựng pipeline end-to-end cho project cá nhân: push code lên GitLab → CI build & push image → deploy lên Swarm 2 node bằng `docker stack deploy`.

## Tài liệu tham khảo
- Docker docs: https://docs.docker.com
- GitLab CI/CD: https://docs.gitlab.com/ee/ci/
- GitHub Actions: https://docs.github.com/actions
- Docker Swarm: https://docs.docker.com/engine/swarm/

---
*Tổng thời lượng giảng dạy: ~6h15' + giải lao/nghỉ trưa. Có thể co giãn: nếu lớp chậm, rút gọn Session 5 xuống phần demo Swarm; nếu nhanh, mở rộng phần Kubernetes so sánh.*
