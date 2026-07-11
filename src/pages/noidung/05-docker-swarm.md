---
layout: ../../layouts/LessonLayout.astro
title: "Docker Cluster & Docker Swarm"
navTitle: "5 · Docker Swarm"
description: "Vì sao một host là không đủ, orchestration giải quyết gì, và cách dựng cụm Swarm với self-healing & rolling update."
order: 5
duration: "75'"
---

Compose tuyệt vời cho *một máy*. Nhưng production thật cần nhiều máy: để chịu tải, để không sập khi một máy chết. Bước từ "một host" lên "cụm nhiều host" là lúc bạn cần **orchestration** — và Docker Swarm là điểm khởi đầu dễ nhất.

<div class="logos">
  <img src="https://cdn.simpleicons.org/docker" alt="Docker Swarm" />
  <img src="https://cdn.simpleicons.org/kubernetes" alt="Kubernetes" />
</div>

## Tại sao một host là không đủ

Chạy toàn bộ app trên một server duy nhất có ba giới hạn chí mạng:

1. **Không chịu lỗi (no fault tolerance):** máy đó chết → toàn bộ app chết.
2. **Không scale ngang:** hết CPU/RAM thì chỉ còn cách nâng cấp máy (scale up) — đắt và có trần.
3. **Deploy gây gián đoạn:** cập nhật app phải tắt container cũ → người dùng thấy downtime.

<div class="why">
<strong>Tại sao "scale ngang" (thêm máy) lại đáng mơ ước hơn "scale dọc" (máy to hơn)?</strong> Máy to hơn có giới hạn vật lý và giá tăng phi tuyến. Thêm nhiều máy thường rẻ hơn, và quan trọng hơn: nhiều máy cho bạn <em>dự phòng</em> — một máy chết, các máy khác gánh tiếp. Orchestration sinh ra để biến "nhiều máy rời rạc" thành "một cụm hoạt động như một khối".
</div>

## Orchestration giải quyết gì?

Một công cụ orchestration (điều phối) lo giúp bạn những việc mà làm tay là bất khả thi ở quy mô lớn:

- **Scheduling:** đặt container nào lên máy nào cho cân tải.
- **Self-healing:** container chết → tự khởi động lại; máy chết → tự dời container sang máy khác.
- **Scaling:** tăng/giảm số bản sao theo lệnh (hoặc tự động).
- **Rolling update:** cập nhật từng phần, không downtime.
- **Service discovery & load balancing:** phân phối request tới các bản sao.

## Chọn công cụ nào: Swarm, Kubernetes hay Nomad?

| | Docker Swarm | Kubernetes | Nomad |
|---|---|---|---|
| Độ phức tạp | Thấp — tích hợp sẵn trong Docker | Cao — nhiều khái niệm | Trung bình |
| Học nhanh | ✅ Rất nhanh | ❌ Dốc | Vừa |
| Hệ sinh thái | Nhỏ | Khổng lồ, chuẩn công nghiệp | Đang lớn |
| Hợp cho | Học nền tảng, cụm nhỏ/vừa | Production quy mô lớn | Workload hỗn hợp |

<div class="why">
<strong>Tại sao học Swarm trước Kubernetes, dù K8s mới là "chuẩn"?</strong> Vì Swarm dạy bạn <em>khái niệm</em> orchestration (service, replica, overlay network, rolling update) với chi phí nhận thức tối thiểu — nó dùng chính cú pháp Compose bạn đã biết. Nắm vững "tại sao" ở Swarm rồi, bạn học Kubernetes như học một triển khai mạnh hơn của cùng những ý tưởng đó, thay vì học từ số không giữa một rừng thuật ngữ.
</div>

## Kiến trúc Swarm: Manager và Worker

```text
              ┌──────────────────────────────┐
              │         MANAGER node         │  ← duy trì trạng thái mong muốn
              │  (raft consensus, scheduler) │     (desired state)
              └──────────────┬───────────────┘
                 ┌───────────┼───────────┐
          ┌──────▼─────┐ ┌───▼──────┐ ┌──▼────────┐
          │  WORKER 1  │ │ WORKER 2 │ │  WORKER 3 │  ← chạy các task
          └────────────┘ └──────────┘ └───────────┘
```

- **Manager node:** giữ *trạng thái mong muốn* của cụm ("tôi muốn 3 bản sao của web"), lập lịch, và phối hợp qua thuật toán **Raft**.
- **Worker node:** thực thi các **task** (mỗi task là một container) mà manager giao.

<div class="why">
<strong>Tại sao Swarm xoay quanh khái niệm "desired state"?</strong> Bạn không ra lệnh "chạy container này trên máy kia". Bạn <em>khai báo</em> "tôi muốn luôn có 3 bản sao web đang chạy". Manager liên tục so sánh thực tế với mong muốn và tự sửa cho khớp. Đây là khác biệt cốt lõi giữa <em>imperative</em> (ra lệnh từng bước) và <em>declarative</em> (khai báo kết quả) — và là lý do self-healing hoạt động: khi một bản sao chết, thực tế lệch khỏi mong muốn, manager tự tạo bản mới.
</div>

## Các khái niệm Swarm

- **Service:** định nghĩa "chạy image X với N bản sao" — đơn vị bạn thao tác, thay cho container lẻ.
- **Task:** một bản sao (container) cụ thể của service.
- **Replica:** số bản sao mong muốn của một service.
- **Overlay network:** mạng ảo trải *nhiều host*, để container ở các máy khác nhau vẫn nói chuyện được.
- **Ingress routing mesh:** gửi request tới *bất kỳ* node nào trong cụm, Swarm tự định tuyến tới bản sao còn sống.

<div class="why">
<strong>Tại sao cần overlay network, trong khi Compose chỉ cần bridge?</strong> Bridge network chỉ sống trong một host. Khi container nằm rải trên nhiều máy vật lý khác nhau, chúng cần một mạng ảo "phủ lên trên" hạ tầng mạng thật — đó là overlay. Nó cho phép <code>backend</code> ở máy 1 gọi <code>db</code> ở máy 3 bằng tên, y như khi chúng ở cùng một máy.
</div>

## Dựng và vận hành cụm

```bash
# 1) Khởi tạo cụm trên MANAGER
docker swarm init --advertise-addr <IP_MANAGER>

# 2) JOIN worker (chạy lệnh manager in ra)
docker swarm join --token <token> <IP_MANAGER>:2377

# 3) Kiểm tra các node
docker node ls

# 4) Deploy service với 3 bản sao
docker service create --name web --replicas 3 -p 80:80 nginx
docker service ls
docker service ps web            # xem các task nằm ở node nào

# 5) Scale lên 5 bản sao — chỉ một lệnh
docker service scale web=5

# 6) Rolling update sang image mới, không downtime
docker service update --image nginx:alpine web

# 7) Deploy cả stack từ file Compose
docker stack deploy -c docker-compose.yml myapp
```

<div class="why">
<strong>Tại sao rolling update không gây downtime?</strong> Swarm cập nhật <em>từng bản sao một</em>: tắt bản 1, dựng bản 1 phiên bản mới, đợi nó khỏe, rồi mới sang bản 2… Trong suốt quá trình luôn có bản sao đang phục vụ, nên người dùng không thấy gián đoạn. Nếu bản mới lỗi, bạn <code>docker service rollback</code> để quay về phiên bản cũ. Đây chính là lý do ta cần <em>nhiều</em> bản sao ngay từ đầu — không chỉ để chịu tải, mà để cập nhật an toàn.
</div>

## Self-healing: thử nghiệm đáng nhớ nhất

Trong lab, hãy tắt một worker node và quan sát. Manager phát hiện các task trên node đó "chết", so với desired state thấy thiếu bản sao, và **tự tạo lại** trên các node còn sống. Bạn không làm gì cả — cụm tự lành.

<div class="why">
<strong>Tại sao đây là đỉnh cao của cả khóa học?</strong> Nhìn lại hành trình: Git cho ta lịch sử tái lập → CI/CD tự động hóa build/test → Docker đóng gói môi trường bất biến → Compose mô tả hệ thống bằng file → Swarm biến mô tả đó thành một cụm tự vận hành, tự lành. Mỗi mắt xích giải quyết một "tại sao" cụ thể, và ráp lại thành thứ mà trước DevOps là bất khả thi: deploy nhiều lần mỗi ngày, an toàn, không cần thức đêm.
</div>

## Thực hành (xem đáp án ở Bài giải)

1. `docker swarm init` trên manager, join 2 worker.
2. Deploy service nginx 3 bản sao, kiểm tra phân bố task.
3. Scale lên 5, rồi rolling update sang image khác.
4. `docker stack deploy` toàn bộ app full-stack từ bài trước.
5. Tắt một node → quan sát self-healing.

> **Đầu ra của bài:** Bạn dựng được cụm Swarm nhiều node, giải thích được desired state & self-healing, và deploy được một stack hoàn chỉnh lên cụm.

---

**Ôn lại toàn bộ:** [Về trang chủ](/) · **Bài giải:** [Docker Swarm](/baigiai/05-swarm) · **Mở rộng:** [Reference — sách & video](/reference)
