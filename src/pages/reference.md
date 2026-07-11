---
layout: ../layouts/PageLayout.astro
title: "Reference — Sách & Video"
description: "Nơi tổng hợp tài liệu mở rộng. Thêm link ebook và video của bạn vào từng mục bên dưới."
---

Trang này là nơi bạn **tự thêm** link ebook và video cho từng chủ đề. Chỉ cần sửa file
`src/pages/reference.md` — thêm một dòng `- [Tên tài liệu](URL)` vào đúng mục. Cấu trúc dưới đây đã bám theo 5 session của khóa học.

> 💡 **Quy ước:** Mỗi mục có hai nhóm — **📘 Ebook / bài viết** và **🎬 Video**. Xóa dòng `_(chưa có — thêm link tại đây)_` khi bạn đã thêm.

---

## 0. Tư duy DevOps

**📘 Ebook / bài viết**
- [The Phoenix Project — tiểu thuyết kinh điển về DevOps](https://itrevolution.com/product/the-phoenix-project/)
- [The DevOps Handbook](https://itrevolution.com/product/the-devops-handbook/)
- _(chưa có — thêm link tại đây)_

**🎬 Video**
- _(chưa có — thêm link tại đây)_

## 1. Version Control (Git, GitHub, GitLab)

**📘 Ebook / bài viết**
- [Pro Git (sách miễn phí, có bản tiếng Việt)](https://git-scm.com/book/vi/v2)
- [GitLab Docs — Install](https://docs.gitlab.com/ee/install/)
- _(chưa có — thêm link tại đây)_

**🎬 Video**
- _(chưa có — thêm link tại đây)_

## 2. CI/CD (GitLab Runner, GitHub Actions)

**📘 Ebook / bài viết**
- [GitLab CI/CD Documentation](https://docs.gitlab.com/ee/ci/)
- [GitHub Actions Documentation](https://docs.github.com/actions)
- _(chưa có — thêm link tại đây)_

**🎬 Video**
- _(chưa có — thêm link tại đây)_

## 3. Docker Fundamentals

**📘 Ebook / bài viết**
- [Docker — Get Started](https://docs.docker.com/get-started/)
- [Dockerfile best practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- _(chưa có — thêm link tại đây)_

**🎬 Video**
- _(chưa có — thêm link tại đây)_

## 4. Docker Compose & Triển khai

**📘 Ebook / bài viết**
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
- _(chưa có — thêm link tại đây)_

**🎬 Video**
- _(chưa có — thêm link tại đây)_

## 5. Docker Cluster & Swarm

**📘 Ebook / bài viết**
- [Swarm mode overview](https://docs.docker.com/engine/swarm/)
- [Deploy a stack to a swarm](https://docs.docker.com/engine/swarm/stack-deploy/)
- _(chưa có — thêm link tại đây)_

**🎬 Video**
- _(chưa có — thêm link tại đây)_

---

### Cách thêm một mục hoàn toàn mới

Muốn thêm một chủ đề ngoài 5 session? Copy khối mẫu này vào cuối file:

```markdown
## <Tên chủ đề mới>

**📘 Ebook / bài viết**
- [Tên tài liệu](https://link-cua-ban)

**🎬 Video**
- [Tên video](https://link-video)
```
