---
name: ebook-devops-docker
description: >
  Kỹ năng biên soạn & mở rộng ebook DevOps/Docker xây bằng Astro (markdown-first,
  deploy Cloudflare Pages). Dùng khi cần THÊM bài học mới, THÊM bài giải, THÊM link
  Reference, đổi giao diện, hoặc deploy. Nội dung luôn viết thiên về "why".
version: 1.0.0
---

# Skill: Biên soạn ebook DevOps & Docker

Đây là "bộ nhớ vận hành" của dự án ebook. Đọc file này trước khi thêm/sửa nội dung
để giữ mọi thứ nhất quán. Bạn (hoặc Claude) có thể mở rộng file bằng cách thêm mục mới ở cuối.

## 0. Nguyên tắc nội dung (quan trọng nhất)

- **Thiên về WHY:** mỗi bài mở đầu bằng "Tại sao thứ này tồn tại / giải quyết vấn đề gì"
  trước khi tới cú pháp. Dùng khối `<div class="why">…</div>` cho các đoạn giải thích lý do.
- **Giọng văn:** tiếng Việt, xưng "bạn", thực dụng, có ví dụ lệnh chạy được.
- **Mỗi bài kết** bằng dòng "Đầu ra của bài" + link Tiếp theo/Bài giải.
- **Không nhúng ảnh nặng.** Logo: `https://cdn.simpleicons.org/<slug>` (git, docker, react, nodedotjs,
  go, postgresql, nginx, kubernetes, githubactions, gitlab, github…). Sơ đồ: ASCII trong ```text.
  Ảnh khác: dùng URL web sẵn có, `![alt](https://…)`.

## 1. Cấu trúc & quy ước

- **Bài học** → `src/pages/noidung/NN-slug.md` (NN = số thứ tự 2 chữ số).
- **Bài giải** → `src/pages/baigiai/NN-slug.md`.
- **Reference** → sửa trực tiếp `src/pages/reference.md`.
- Sidebar, mục lục (TOC), và nút Tiếp/Trước được **tự sinh** từ frontmatter + heading `##`.
  Không cần chỉnh tay danh sách ở đâu cả.
- Menu trên cùng cố định ở `src/components/Nav.astro` (Nội dung / Bài giải / Reference).

## 2. Thêm một BÀI HỌC mới — các bước

1. Tạo file `src/pages/noidung/06-ten-bai.md`.
2. Dán frontmatter mẫu:
   ```markdown
   ---
   layout: ../../layouts/LessonLayout.astro
   title: "Tiêu đề đầy đủ của bài"
   navTitle: "6 · Tên ngắn"          # hiện ở sidebar & nút prev/next
   description: "Một câu tóm tắt, thiên về why."
   order: 6                          # QUYẾT ĐỊNH thứ tự trong sidebar & trang chủ
   duration: "60'"                   # tùy chọn
   ---
   ```
3. Viết nội dung bằng `##`/`###` (KHÔNG viết `#` H1 — layout tự thêm từ `title`).
4. Mỗi `##`/`###` tự động vào mục lục bên phải.
5. Xong. Card ở trang chủ & `/noidung` tự xuất hiện theo `order`.

## 3. Thêm một BÀI GIẢI mới

Giống hệt trên, nhưng:
- Đặt trong `src/pages/baigiai/`.
- `layout: ../../layouts/LessonLayout.astro` (dùng chung layout).
- Không cần `duration`.

## 4. Thêm link vào REFERENCE

Sửa `src/pages/reference.md`. Mỗi session có 2 nhóm: **📘 Ebook/bài viết** và **🎬 Video**.
Thêm dòng: `- [Tên tài liệu](https://link)`. Muốn thêm chủ đề mới, copy khối mẫu ở cuối file đó.

## 5. Đổi giao diện

- Màu sắc & typography: `src/styles/global.css` (biến `:root` cho light, `[data-theme="dark"]` cho dark).
- Palette hiện tại: navy `#0b2138`, teal `#0e7c8b`, mint `#1aa088`, amber `#b7791f`.
- Menu: `src/components/Nav.astro`. Khung trang: `src/layouts/BaseLayout.astro`.

## 6. Build & Deploy (Cloudflare Pages)

```bash
npm run dev        # xem local http://localhost:4321
npm run build      # xuất dist/
npx wrangler pages deploy dist --project-name=ebook-devops-docker
```
Hoặc nối Git repo với Cloudflare Pages (build: `npm run build`, output: `dist`). Chi tiết ở README.md.

## 7. Checklist trước khi commit bài mới

- [ ] Frontmatter đủ `layout`, `title`, `navTitle`, `description`, `order`.
- [ ] Không có `#` H1 trong thân bài.
- [ ] Có ít nhất một khối `<div class="why">` giải thích lý do.
- [ ] Link Tiếp theo / Bài giải ở cuối bài đúng đường dẫn.
- [ ] `npm run build` chạy không lỗi.

---

## Nhật ký mở rộng skill (thêm mục mới bên dưới)

> Ghi lại các quy ước/skill mới bạn thêm sau này, để lần sau nhất quán.

- _(v1.0.0)_ Khởi tạo: 6 bài học + 5 bài giải + reference, theo syllabus 8 giờ.
