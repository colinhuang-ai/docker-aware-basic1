# Ebook: DevOps chuyên sâu — Git, CI/CD, Docker & Swarm

Ebook tĩnh xây bằng [Astro](https://astro.build), viết bằng Markdown, deploy lên **Cloudflare Pages**.
Nội dung bám theo syllabus khóa học 8 giờ, thiên về **why** (giải thích *tại sao* trước *làm thế nào*).

## Cấu trúc

```
ebook/
├─ src/
│  ├─ pages/
│  │  ├─ index.astro            # Trang chủ
│  │  ├─ reference.md           # Menu "Reference" — thêm link ebook/video ở đây
│  │  ├─ noidung/               # Menu "Nội dung" — các bài học (.md)
│  │  │  ├─ index.astro
│  │  │  ├─ 00-tu-duy-devops.md
│  │  │  ├─ 01-version-control.md
│  │  │  ├─ 02-cicd.md
│  │  │  ├─ 03-docker-fundamentals.md
│  │  │  ├─ 04-docker-compose.md
│  │  │  └─ 05-docker-swarm.md
│  │  └─ baigiai/               # Menu "Bài giải" — lời giải lab (.md)
│  │     ├─ index.astro
│  │     └─ 01..05-*.md
│  ├─ layouts/
│  │  ├─ BaseLayout.astro       # Khung HTML + nav + theme sáng/tối
│  │  ├─ LessonLayout.astro     # Bố cục bài học: sidebar + nội dung + mục lục
│  │  └─ PageLayout.astro       # Trang đơn (Reference)
│  ├─ components/Nav.astro      # Menu trên cùng
│  └─ styles/global.css         # Toàn bộ giao diện
├─ astro.config.mjs
├─ package.json
└─ skill.md                     # Hướng dẫn mở rộng ebook (đọc file này!)
```

## Chạy local

```bash
npm install
npm run dev        # http://localhost:4321
```

## Build

```bash
npm run build      # xuất ra thư mục dist/
npm run preview    # xem thử bản build
```

## Deploy lên Cloudflare Pages

**Cách 1 — Nối Git (khuyến nghị):**
1. Đẩy thư mục `ebook/` này lên một repo GitHub/GitLab.
2. Vào Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Cấu hình build:
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** `ebook` (nếu repo chứa cả các file khác ngoài ebook)
4. **Save and Deploy**. Mỗi lần `git push` sẽ tự deploy lại.

**Cách 2 — Deploy trực tiếp bằng Wrangler:**
```bash
npm run build
npx wrangler pages deploy dist --project-name=ebook-devops-docker
```

Sau khi có domain thật, cập nhật `site` trong `astro.config.mjs`.

## Sửa nội dung

- **Bài học:** sửa file `.md` trong `src/pages/noidung/`.
- **Bài giải:** sửa file `.md` trong `src/pages/baigiai/`.
- **Reference (link ebook/video):** sửa `src/pages/reference.md`.
- Muốn thêm bài mới, đọc **`skill.md`** — có hướng dẫn từng bước và mẫu frontmatter.

## Ảnh

Ebook **không** nhúng ảnh nặng. Logo dùng CDN [Simple Icons](https://simpleicons.org)
(`https://cdn.simpleicons.org/<tên>`), sơ đồ vẽ bằng ASCII trong code block.
Muốn thêm ảnh, dùng URL từ web: `![mô tả](https://link-anh)`.
