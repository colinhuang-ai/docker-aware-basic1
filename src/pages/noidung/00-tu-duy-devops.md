---
layout: ../../layouts/LessonLayout.astro
title: "Tư duy DevOps: tại sao nó tồn tại?"
navTitle: "0 · Tư duy DevOps"
description: "Trước khi học công cụ, hãy hiểu vấn đề mà DevOps sinh ra để giải quyết — bức tường ngăn cách giữa Dev và Ops."
order: 0
duration: "15'"
---

Hầu hết tài liệu DevOps bắt đầu bằng danh sách công cụ: Git, Jenkins, Docker, Kubernetes… Nhưng công cụ chỉ là *hệ quả*. Nếu không hiểu **vấn đề gốc**, bạn sẽ dùng công cụ sai chỗ và tự hỏi vì sao pipeline của mình phức tạp mà chẳng nhanh hơn.

Bài này trả lời một câu hỏi duy nhất: **DevOps sinh ra để giải quyết cái gì?**

<div class="logos">
  <img src="https://cdn.simpleicons.org/git" alt="Git" />
  <img src="https://cdn.simpleicons.org/docker" alt="Docker" />
  <img src="https://cdn.simpleicons.org/githubactions" alt="CI/CD" />
  <img src="https://cdn.simpleicons.org/kubernetes" alt="Orchestration" />
</div>

## Vấn đề gốc: "bức tường hoang mang" (wall of confusion)

Trong mô hình truyền thống, hai đội có **mục tiêu mâu thuẫn nhau**:

- **Dev (Development)** được thưởng vì *ra tính năng mới nhanh* → họ muốn **thay đổi liên tục**.
- **Ops (Operations)** được thưởng vì *hệ thống ổn định, không sập* → họ muốn **hạn chế thay đổi**.

Thay đổi chính là nguồn gốc của cả tính năng mới *lẫn* sự cố. Vì vậy hai đội kéo về hai hướng ngược nhau. Kết quả kinh điển:

> Dev quăng code qua tường cho Ops kèm câu "chạy tốt trên máy tôi mà". Ops nhận một thứ họ không hiểu, deploy lên production, nó sập, và không ai chịu trách nhiệm.

<div class="why">
<strong>Tại sao đây là vấn đề đắt đỏ?</strong> Vì mỗi lần "quăng qua tường" là một lần mất thông tin: Dev biết code hoạt động thế nào, Ops biết production trông ra sao, nhưng không bên nào có bức tranh đầy đủ. Sự cố xảy ra ở đúng khoảng trống đó.
</div>

## DevOps là câu trả lời: xóa bức tường

DevOps **không phải một chức danh** và cũng **không phải một công cụ**. Nó là một cách tổ chức công việc để Dev và Ops chia sẻ *cùng một mục tiêu* và *cùng một trách nhiệm*: "you build it, you run it".

Ba trụ cột:

1. **Văn hóa (Culture)** — cùng chịu trách nhiệm cho toàn bộ vòng đời sản phẩm, không đổ lỗi.
2. **Quy trình (Process)** — tự động hóa những bước lặp lại và dễ sai (build, test, deploy).
3. **Công cụ (Tools)** — Git, CI/CD, Docker… chỉ là *phương tiện* để thực thi hai điều trên.

Nếu chỉ mua công cụ mà không đổi văn hóa, bạn có "Jenkins nhưng vẫn quăng qua tường" — đó là lý do nhiều tổ chức "làm DevOps" mà không thấy hiệu quả.

## Vòng đời DevOps: tại sao là vòng lặp vô tận?

DevOps thường được vẽ bằng biểu tượng số 8 nằm ngang (∞). Đó không phải để cho đẹp — nó nói lên rằng phần mềm **không bao giờ "xong"**: mỗi lần vận hành sinh ra dữ liệu để lập kế hoạch cho vòng tiếp theo.

| Giai đoạn | Câu hỏi trả lời | Công cụ trong khóa |
|---|---|---|
| **Plan** | Làm gì tiếp theo? | Issue, board |
| **Code** | Viết & quản lý mã nguồn thế nào? | **Git, GitLab, GitHub** |
| **Build** | Biến code thành sản phẩm chạy được? | **CI, Docker build** |
| **Test** | Có chắc nó đúng không? | **CI pipeline** |
| **Release** | Đưa ra phiên bản nào? | **CD, Registry** |
| **Deploy** | Đẩy lên môi trường thật? | **Docker, Swarm** |
| **Operate** | Giữ nó chạy? | **Swarm, orchestration** |
| **Monitor** | Nó có khỏe không? | Logs, metrics |

<div class="why">
<strong>Tại sao rút ngắn vòng lặp lại quan trọng?</strong> Vòng lặp càng ngắn, phản hồi càng nhanh, và mỗi lần thay đổi càng nhỏ. Thay đổi nhỏ = ít rủi ro, dễ tìm nguyên nhân khi lỗi, dễ rollback. Đây là lý do sâu xa vì sao ta muốn <em>Continuous Integration</em> và <em>Continuous Deployment</em>: không phải để "deploy cho nhiều", mà để mỗi lần deploy trở nên nhỏ và nhàm chán — nhàm chán là tốt trong vận hành.
</div>

## Bốn khái niệm bạn sẽ gặp lại suốt khóa

- **CI — Continuous Integration:** mỗi commit được tự động build + test ngay, thay vì gộp code hàng tuần rồi "integration hell". *Vì sao?* Lỗi tích hợp phát hiện sau 5 phút rẻ hơn nhiều so với sau 5 ngày.
- **CD — Continuous Delivery/Deployment:** sau khi qua test, phần mềm luôn ở trạng thái *sẵn sàng phát hành* (Delivery) hoặc *tự động phát hành* (Deployment).
- **IaC — Infrastructure as Code:** mô tả hạ tầng bằng file (Dockerfile, docker-compose.yml) thay vì bấm tay. *Vì sao?* File thì version được, review được, tái tạo được — "máy tôi" và "production" cuối cùng giống nhau.
- **GitOps:** Git là *nguồn chân lý duy nhất* — muốn đổi production thì sửa file trong Git, không SSH vào server gõ tay.

## Bức tranh toàn khóa

Toàn bộ khóa học này là hành trình đi dọc vòng lặp đó, ráp các mảnh lại thành một pipeline hoàn chỉnh:

```text
Code  ──►  Build/Test  ──►  Package  ──►  Ship  ──►  Run
Git       GitLab CI /      Docker       Registry    Docker
GitLab    GitHub Actions   image                    Swarm
```

Đến cuối khóa, khi bạn `git push`, một chuỗi tự động sẽ chạy: CI build & test → đóng gói thành Docker image → đẩy lên registry → deploy lên cụm Swarm. Bạn sẽ hiểu *vì sao* cần từng mắt xích, không chỉ *cách* gõ lệnh.

> **Đầu ra của bài:** Bạn vẽ được sơ đồ `commit → build → image → deploy` và giải thích được vì sao mỗi mũi tên tồn tại.

---

**Tiếp theo:** [Version Control — vì sao Git thắng thế →](/noidung/01-version-control)
