---
layout: ../../layouts/LessonLayout.astro
title: "Bài giải: Git & GitLab"
navTitle: "1 · Git & GitLab"
description: "Lời giải cho phần thực hành quản lý mã nguồn: nhánh, Merge Request và xử lý xung đột."
order: 1
---

> Bài tập gốc ở [Nội dung · Version Control](/noidung/01-version-control). Hãy tự làm trước khi xem đáp án.

## 1. Tạo repo và clone về máy

Sau khi bấm **New project → Create blank project** trên GitLab:

```bash
git clone https://gitlab.com/<user>/<repo>.git
cd <repo>
git config user.name "Ten Ban"
git config user.email "email@cua-ban.com"
```

## 2. Nhánh feature, commit, push

```bash
git switch -c feature/login        # tạo & chuyển sang nhánh mới
# ... sửa code, ví dụ tạo file login.js ...
git add login.js
git commit -m "Thêm màn hình đăng nhập

Vì sao: tách logic auth khỏi trang chủ để dễ test độc lập."
git push -u origin feature/login   # -u để lần sau chỉ cần 'git push'
```

<div class="why">
<strong>Vì sao commit message có phần "Vì sao"?</strong> Dòng đầu tóm tắt <em>cái gì</em>; phần thân giải thích <em>tại sao</em>. 6 tháng sau, phần "tại sao" là thứ cứu bạn.
</div>

## 3. Merge Request

1. Push xong, GitLab hiện link tạo MR — hoặc vào **Merge requests → New**.
2. Chọn source `feature/login` → target `main`.
3. Gán reviewer, mô tả thay đổi.
4. Reviewer duyệt → **Merge**. Bật *Delete source branch* để dọn nhánh đã xong.

## 4. Tạo & giải quyết xung đột

Dựng tình huống: hai nhánh cùng sửa một dòng.

```bash
# Nhánh A
git switch -c feature/a main
# sửa dòng 1 của README.md thành "Xin chào A"
git commit -am "A sửa dòng 1"

# Nhánh B
git switch -c feature/b main
# sửa đúng dòng 1 thành "Xin chào B"
git commit -am "B sửa dòng 1"

# Merge A vào main trước
git switch main && git merge feature/a
# Merge B → XUNG ĐỘT
git merge feature/b
```

Git đánh dấu xung đột trong file:

```text
<<<<<<< HEAD
Xin chào A
=======
Xin chào B
>>>>>>> feature/b
```

Sửa tay để giữ nội dung đúng (xóa các dấu `<<<`, `===`, `>>>`), rồi:

```bash
git add README.md
git commit             # hoàn tất merge
```

<div class="why">
<strong>Vì sao Git bắt <em>con người</em> giải quyết xung đột?</strong> Vì chỉ con người mới biết ý định. Khi hai thay đổi mâu thuẫn về ngữ nghĩa, không có quy tắc máy móc nào chọn đúng được — Git dừng lại và hỏi bạn thay vì đoán mò và làm hỏng code.
</div>

---
**Nội dung liên quan:** [Version Control](/noidung/01-version-control)
