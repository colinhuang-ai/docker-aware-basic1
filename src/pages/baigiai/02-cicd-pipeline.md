---
layout: ../../layouts/LessonLayout.astro
title: "Bài giải: Dựng pipeline CI/CD"
navTitle: "2 · Pipeline CI/CD"
description: "Lời giải: register GitLab Runner (kèm batch/shell tự động), viết pipeline, và làm GitHub Actions tương đương."
order: 2
---

> Bài tập gốc ở [Nội dung · CI/CD](/noidung/02-cicd).

## 1. Register GitLab Runner (executor Docker)

Cách nhanh nhất là chạy runner trong… một container Docker:

```bash
# Chạy runner service
docker run -d --name gitlab-runner --restart always \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v gitlab-runner-config:/etc/gitlab-runner \
  gitlab/gitlab-runner:latest

# Register (lấy token ở Settings → CI/CD → Runners của repo)
docker run --rm -it \
  -v gitlab-runner-config:/etc/gitlab-runner \
  gitlab/gitlab-runner register \
  --non-interactive \
  --url "https://gitlab.com/" \
  --token "<REGISTRATION_TOKEN>" \
  --executor "docker" \
  --docker-image "docker:24" \
  --description "docker-runner"
```

### AI-assisted: script batch dựng runner (Windows)

Đây là loại việc lặp lại, dễ sai — hợp để nhờ AI sinh script rồi bạn đọc hiểu:

```bat
@echo off
REM setup-runner.bat — dựng GitLab Runner trên Windows (Docker Desktop)
SET TOKEN=%1
IF "%TOKEN%"=="" (
  echo Cach dung: setup-runner.bat ^<REGISTRATION_TOKEN^>
  exit /b 1
)

docker run -d --name gitlab-runner --restart always ^
  -v //var/run/docker.sock:/var/run/docker.sock ^
  -v gitlab-runner-config:/etc/gitlab-runner ^
  gitlab/gitlab-runner:latest

docker run --rm ^
  -v gitlab-runner-config:/etc/gitlab-runner ^
  gitlab/gitlab-runner register --non-interactive ^
  --url "https://gitlab.com/" ^
  --token "%TOKEN%" ^
  --executor "docker" ^
  --docker-image "docker:24" ^
  --description "win-docker-runner"

echo Xong. Kiem tra o Settings ^> CI/CD ^> Runners.
```

<div class="why">
<strong>Vì sao mount <code>docker.sock</code> vào runner?</strong> Để job bên trong runner có thể ra lệnh cho Docker của host — cần thiết khi pipeline phải <code>docker build</code>. Đây cũng là điểm cần lưu ý về bảo mật: ai điều khiển được socket này gần như điều khiển được host.
</div>

## 2. Pipeline `.gitlab-ci.yml`

```yaml
stages: [build, test]

build:
  stage: build
  image: node:20
  script:
    - npm ci
    - npm run build
  artifacts:
    paths: [dist/]
    expire_in: 1 week

test:
  stage: test
  image: node:20
  script:
    - npm test
```

Push file này lên repo → vào **Build → Pipelines** để xem chạy, đọc log từng job, và tải artifact `dist/`.

## 3. GitHub Actions tương đương

```yaml
# .github/workflows/ci.yml
name: CI
on: [push]
jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run build
      - run: npm test
      - uses: actions/upload-artifact@v4
        with: { name: dist, path: dist/ }
```

## So sánh

| | GitLab CI | GitHub Actions |
|---|---|---|
| Cài môi trường | `image: node:20` | `setup-node` action |
| Artifact | `artifacts:` | `upload-artifact` action |
| Cảm giác | Khai báo gọn, ít "lắp ghép" | Ghép action như lego, marketplace giàu |

---
**Nội dung liên quan:** [CI/CD](/noidung/02-cicd)
