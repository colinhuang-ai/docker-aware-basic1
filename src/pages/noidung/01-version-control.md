---
layout: ../../layouts/LessonLayout.astro
title: "Version Control: Git, GitHub & GitLab"
navTitle: "1 · Version Control"
description: "Vì sao mọi đội phần mềm đều cần VCS, vì sao Git là hệ phân tán, và GitHub khác GitLab ở đâu."
order: 1
duration: "75'"
---

Version Control System (VCS) là nền móng của mọi thứ còn lại trong DevOps. Nếu không kiểm soát được *code thay đổi thế nào*, bạn không thể tự động hóa build, test hay deploy một cách đáng tin cậy.

<div class="logos">
  <img src="https://cdn.simpleicons.org/git" alt="Git" />
  <img src="https://cdn.simpleicons.org/github" alt="GitHub" />
  <img src="https://cdn.simpleicons.org/gitlab" alt="GitLab" />
</div>

## Tại sao cần Version Control?

Hãy tưởng tượng làm việc *không có* VCS. Bạn sẽ có `baocao_final.doc`, `baocao_final_v2.doc`, `baocao_final_thatsu.doc`. Với code và nhiều người cùng sửa, thảm họa này nhân lên gấp bội. VCS giải quyết bốn nhu cầu cốt lõi:

1. **Lịch sử (History):** ai đổi gì, khi nào, *vì sao* — mỗi commit là một ảnh chụp có thể quay lại.
2. **Phối hợp (Collaboration):** nhiều người sửa cùng lúc mà không đè lên nhau.
3. **Nhánh (Branching):** thử nghiệm tính năng mới mà không phá bản đang chạy.
4. **Khôi phục (Rollback):** production hỏng → quay về commit lành trong vài giây.

<div class="why">
<strong>Tại sao "vì sao" của một thay đổi lại quan trọng hơn "cái gì"?</strong> Diff cho bạn biết dòng nào đổi, nhưng 6 tháng sau, thứ bạn cần là <em>lý do</em> đổi. Đó là lý do commit message tốt (giải thích tại sao) đáng giá hơn commit message kiểu "fix bug". Git lưu cả hai, nhưng chỉ con người viết được phần "tại sao".
</div>

## Tại sao Git là hệ phân tán (distributed)?

Trước Git có SVN — hệ **tập trung (centralized)**: chỉ có *một* kho trung tâm, muốn commit hay xem lịch sử đều phải kết nối tới server. Server sập = cả đội tê liệt.

Git **phân tán**: mỗi máy có *bản sao đầy đủ* của toàn bộ lịch sử. Điều này dẫn tới những hệ quả rất thực tế:

- **Làm việc offline:** commit, xem log, tạo nhánh — tất cả cục bộ, không cần mạng.
- **Không có điểm chết duy nhất:** mọi clone đều là một bản backup đầy đủ.
- **Nhánh siêu rẻ:** tạo nhánh chỉ là tạo một con trỏ 40 ký tự → khuyến khích thử nghiệm.

<div class="why">
<strong>Tại sao nhánh rẻ lại thay đổi cách làm việc?</strong> Khi tạo nhánh tốn kém (như SVN), người ta ngại tạo và gộp code khổng lồ mỗi lần → xung đột lớn. Khi nhánh rẻ, ta tạo nhánh cho <em>từng</em> tính năng nhỏ, merge sớm và thường xuyên — chính là tinh thần Continuous Integration ở bài trước.
</div>

## Ba trạng thái của một file trong Git

Đây là mô hình khiến người mới bối rối nhất, nhưng hiểu nó thì mọi lệnh Git trở nên logic:

```text
  Working Directory  ──git add──►  Staging Area  ──git commit──►  Repository
  (đang sửa)                        (chuẩn bị lưu)                  (đã lưu vĩnh viễn)
```

- **Working Directory:** file thật bạn đang sửa.
- **Staging Area (Index):** khu vực "soạn" — bạn chọn *chính xác* thay đổi nào đi vào commit tới.
- **Repository:** lịch sử đã cam kết.

<div class="why">
<strong>Tại sao cần Staging Area — sao không commit thẳng?</strong> Vì một buổi làm việc thường lẫn lộn nhiều thay đổi. Staging cho bạn tách chúng thành các commit sạch, mỗi commit một ý nghĩa. Commit sạch = lịch sử đọc được = rollback chính xác được.
</div>

## Các lệnh Git thường dùng

```bash
git init                 # khởi tạo repo mới
git clone <url>          # sao chép repo về máy
git status               # xem trạng thái file
git add <file>           # đưa thay đổi vào staging
git commit -m "message"  # lưu snapshot kèm lý do
git push                 # đẩy commit lên remote
git pull                 # kéo commit mới nhất về (fetch + merge)
git branch feature/x     # tạo nhánh mới
git checkout feature/x   # chuyển sang nhánh (hoặc: git switch)
git merge feature/x      # gộp nhánh vào nhánh hiện tại
git log --oneline        # xem lịch sử ngắn gọn
git stash                # cất tạm thay đổi chưa commit
```

## Nhánh và mô hình làm việc: chọn cái nào và vì sao

| Mô hình | Ý tưởng | Hợp với |
|---|---|---|
| **Git Flow** | Nhiều nhánh dài hạn (`develop`, `release`, `hotfix`) | Sản phẩm có phiên bản phát hành rõ ràng |
| **GitHub Flow** | Chỉ `main` + nhánh feature ngắn, merge qua Pull Request | Web app deploy liên tục |
| **Trunk-based** | Mọi người commit vào `main`, nhánh cực ngắn | Đội trưởng thành, CI mạnh |

<div class="why">
<strong>Tại sao xu hướng dịch về nhánh ngắn (GitHub Flow / Trunk-based)?</strong> Nhánh sống càng lâu, càng "trôi" xa <code>main</code>, merge càng đau. Nhánh ngắn ép ta tích hợp thường xuyên — lại đúng tinh thần CI. Git Flow không sai, nhưng nó sinh ra cho thời kỳ phát hành theo quý, không phải deploy nhiều lần mỗi ngày.
</div>

## GitHub vs GitLab: khác nhau ở đâu?

Cả hai đều là nền tảng *host* repo Git kèm công cụ cộng tác. Điểm khác biệt nằm ở triết lý:

| Tiêu chí | GitHub | GitLab |
|---|---|---|
| CI/CD | GitHub Actions (marketplace lớn) | GitLab CI/CD **tích hợp sẵn** |
| Self-hosted | GitHub Enterprise (trả phí) | GitLab CE **miễn phí, tự host** |
| Container Registry | Có (GHCR) | Tích hợp sẵn trong repo |
| Triết lý | Trung tâm của open-source thế giới | Nền tảng DevOps **all-in-one** |

<div class="why">
<strong>Vì sao khóa này dùng cả hai?</strong> GitLab cho bạn trải nghiệm "một nền tảng lo trọn vòng đời" và khả năng tự host runner — quý cho môi trường doanh nghiệp/on-premise. GitHub cho bạn hệ sinh thái Actions khổng lồ và là nơi phần lớn open-source sống. Hiểu cả hai giúp bạn không bị khóa vào một nhà cung cấp.
</div>

## Tự cài GitLab (self-hosted) — vì sao và khi nào

Với `gitlab.com` bạn có mọi thứ sẵn. Nhưng doanh nghiệp thường cần **self-host** vì lý do bảo mật/tuân thủ: code không được rời khỏi mạng nội bộ.

Cài GitLab CE bằng gói Omnibus trên Ubuntu 22.04:

```bash
# Cài phụ thuộc
sudo apt update
sudo apt install -y curl openssh-server ca-certificates tzdata perl

# Thêm repo GitLab và cài
curl https://packages.gitlab.com/install/repositories/gitlab/gitlab-ce/script.deb.sh | sudo bash
sudo EXTERNAL_URL="http://gitlab.example.com" apt install gitlab-ce

# Sau khi sửa cấu hình, áp dụng lại
sudo gitlab-ctl reconfigure
```

<div class="why">
<strong>Tại sao <code>external_url</code> quan trọng?</strong> GitLab sinh ra link clone, link CI, webhook… dựa trên URL này. Đặt sai thì runner và người dùng nhận địa chỉ không truy cập được. Đây là lỗi cấu hình phổ biến nhất khi tự host.
</div>

## Thực hành (xem đáp án ở mục Bài giải)

1. Tạo repo trên GitLab, `clone` về máy.
2. Tạo nhánh `feature/login`, commit thay đổi, `push`.
3. Tạo **Merge Request**, review, merge vào `main`.
4. Cố tình tạo xung đột giữa hai nhánh và giải quyết.

> **Đầu ra của bài:** Bạn giải thích được vì sao Git phân tán, phân biệt được 3 trạng thái file, và chọn được mô hình nhánh phù hợp với đội mình.

---

**Tiếp theo:** [CI/CD — biến mỗi commit thành một sản phẩm →](/noidung/02-cicd) · **Bài giải:** [Git & GitLab](/baigiai/01-git-gitlab)
