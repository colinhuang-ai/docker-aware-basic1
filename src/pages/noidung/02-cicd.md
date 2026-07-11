---
layout: ../../layouts/LessonLayout.astro
title: "CI/CD: GitLab Runner & GitHub Actions"
navTitle: "2 · CI/CD"
description: "Vì sao tự động hóa build/test lại thay đổi cuộc chơi, và cách một pipeline thực sự vận hành."
order: 2
duration: "90'"
---

Ở bài đầu ta nói CI/CD giúp "rút ngắn vòng lặp phản hồi". Bài này đi sâu vào *vì sao* điều đó tạo ra khác biệt lớn đến vậy, và *cơ chế* thực sự đằng sau một pipeline.

<div class="logos">
  <img src="https://cdn.simpleicons.org/gitlab" alt="GitLab CI" />
  <img src="https://cdn.simpleicons.org/githubactions" alt="GitHub Actions" />
  <img src="https://cdn.simpleicons.org/docker" alt="Docker" />
</div>

## Tại sao CI/CD tồn tại: nỗi đau "integration hell"

Trước CI, các đội làm việc trên nhánh riêng hàng tuần rồi mới gộp. Đến ngày merge, hàng nghìn dòng va nhau — người ta gọi đó là **integration hell**. Chi phí sửa một lỗi tăng theo cấp số nhân với thời gian nó tồn tại chưa bị phát hiện.

**Continuous Integration** đảo ngược điều này: *mỗi commit* được tự động build và test ngay. Lỗi lộ ra sau vài phút, khi thay đổi còn nhỏ và bạn còn nhớ mình vừa làm gì.

<div class="why">
<strong>Tại sao "tự động" mới là chìa khóa, không phải "test"?</strong> Đội nào cũng có test. Vấn đề là con người quên chạy, chạy trên máy khác cấu hình, hoặc bỏ qua khi vội. Máy thì không quên và không thiên vị. Tự động hóa biến "nên làm" thành "luôn xảy ra" — đó mới là giá trị thật.
</div>

## CI vs CD vs CD (Delivery vs Deployment)

- **CI — Continuous Integration:** tự động **build + test** mỗi thay đổi.
- **CD — Continuous Delivery:** sau khi qua test, sản phẩm luôn *sẵn sàng phát hành*; bấm một nút là ra production.
- **CD — Continuous Deployment:** đi xa hơn — qua test là *tự động* lên production, không cần bấm nút.

Sự khác biệt giữa Delivery và Deployment chỉ là "có một nút bấm thủ công của con người hay không" — và đó là quyết định về *mức độ tin tưởng* vào bộ test của bạn.

## Giải phẫu một pipeline

Bốn khái niệm cốt lõi, giống nhau ở cả GitLab lẫn GitHub:

| Khái niệm | Là gì | Vì sao cần |
|---|---|---|
| **Stage** | Nhóm các job theo giai đoạn (build → test → deploy) | Chạy tuần tự, chặn giai đoạn sau nếu trước hỏng |
| **Job** | Một đơn vị công việc chạy script | Đơn vị nhỏ nhất để song song hóa & báo lỗi |
| **Runner** | Máy/agent thực thi job | Tách "định nghĩa việc" khỏi "nơi chạy việc" |
| **Artifact** | Kết quả job để lại (file build, báo cáo) | Truyền dữ liệu giữa các stage / lưu lại |

<div class="why">
<strong>Tại sao tách Runner khỏi định nghĩa pipeline?</strong> Vì "việc cần làm" (build, test) không nên gắn cứng với "máy nào làm". Hôm nay chạy trên runner Docker, mai chạy trên Kubernetes, mốt chạy trên máy có GPU — bạn chỉ đổi runner, không đổi <code>.gitlab-ci.yml</code>. Đây là nguyên tắc tách bạch (separation of concerns) kinh điển.
</div>

## GitLab Runner: các executor và vì sao chọn Docker

Runner có nhiều **executor** — cách nó thực thi job:

- **shell:** chạy thẳng trên máy runner. Đơn giản nhưng "bẩn" — các job dùng chung môi trường, dễ dính rác của nhau.
- **docker:** mỗi job chạy trong một container *sạch* mới toanh. Đây là lựa chọn mặc định nên dùng.
- **kubernetes:** mỗi job là một pod — scale tự động theo tải.

<div class="why">
<strong>Tại sao executor Docker gần như luôn là lựa chọn đúng?</strong> Vì nó cho bạn <em>môi trường sạch và tái lập</em> cho mỗi lần chạy. "Chạy được trên CI hôm qua, hôm nay hỏng" thường do rác tích tụ trên máy shell. Container mới mỗi lần = loại bỏ nguyên nhân đó tận gốc — cùng triết lý với Docker mà ta học ở bài sau.
</div>

### File `.gitlab-ci.yml`

```yaml
stages: [build, test, deploy]

build-job:
  stage: build
  image: node:20            # job chạy trong container node:20 sạch
  script:
    - npm ci
    - npm run build
  artifacts:
    paths: [dist/]          # giữ lại kết quả build cho stage sau

test-job:
  stage: test
  image: node:20
  script:
    - npm test

deploy-job:
  stage: deploy
  script:
    - echo "Deploying..."
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'   # chỉ deploy khi ở nhánh main
```

<div class="why">
<strong>Tại sao dùng <code>npm ci</code> chứ không <code>npm install</code> trong CI?</strong> <code>npm ci</code> cài <em>chính xác</em> theo <code>package-lock.json</code>, không cập nhật lock, và xóa <code>node_modules</code> cũ trước. Kết quả: build tái lập 100% giữa các lần chạy. Trong CI, tính tái lập quan trọng hơn sự tiện lợi.
</div>

## GitHub Actions: cùng ý tưởng, cú pháp khác

GitHub Actions dùng cùng khái niệm nhưng gọi tên khác: **workflow** chứa **jobs**, mỗi job có **steps**, và có thể tái dùng **actions** từ marketplace.

```yaml
# .github/workflows/build.yml
name: Build
on: [push]                       # kích hoạt khi có push

jobs:
  build:
    runs-on: ubuntu-latest       # GitHub cấp máy ảo sạch
    steps:
      - uses: actions/checkout@v4        # tái dùng action lấy code
      - name: Build Docker image
        run: docker build -t myapp:${{ github.sha }} .
```

<div class="why">
<strong>Tại sao gắn tag image bằng <code>${{ github.sha }}</code>?</strong> Mỗi commit có một SHA duy nhất. Gắn image theo SHA nghĩa là mỗi image truy ngược được về đúng dòng code sinh ra nó — khi production lỗi, bạn biết chính xác image nào, commit nào. Gắn tag <code>latest</code> thì không truy vết được — đó là lý do <code>latest</code> nguy hiểm trong production.
</div>

## GitLab CI vs GitHub Actions

| | GitLab CI | GitHub Actions |
|---|---|---|
| File | `.gitlab-ci.yml` (gốc repo) | `.github/workflows/*.yml` |
| Máy chạy | Runner tự host hoặc shared | Runner GitHub hoặc self-hosted |
| Tái dùng | `include`, templates | Marketplace actions (`uses:`) |
| Mạnh ở | Tự host, kiểm soát toàn bộ | Hệ sinh thái action khổng lồ |

## Thực hành (xem đáp án ở mục Bài giải)

1. Register một GitLab Runner (executor Docker).
2. Viết `.gitlab-ci.yml` để build + test tự chạy khi push.
3. Xem pipeline chạy, đọc log, tải artifact.
4. Tạo GitHub Actions build Docker image cho cùng project.
5. So sánh trải nghiệm hai nền tảng.

> **Đầu ra của bài:** Bạn giải thích được vì sao runner tách khỏi pipeline, vì sao container sạch mỗi lần chạy, và tự viết được một pipeline build-test-deploy.

---

**Tiếp theo:** [Docker — vì sao container thay thế "máy tôi" →](/noidung/03-docker-fundamentals) · **Bài giải:** [Dựng pipeline CI/CD](/baigiai/02-cicd-pipeline)
