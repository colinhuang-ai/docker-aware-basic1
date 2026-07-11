---
layout: ../../layouts/LessonLayout.astro
title: "Bài giải: Docker Swarm"
navTitle: "5 · Docker Swarm"
description: "Lời giải: khởi tạo cụm, deploy service, scale, rolling update, stack deploy và thử self-healing."
order: 5
---

> Bài tập gốc ở [Nội dung · Docker Swarm](/noidung/05-docker-swarm).

## 1. Khởi tạo cụm & join worker

Trên **manager**:

```bash
docker swarm init --advertise-addr 192.168.1.10
# In ra một lệnh 'docker swarm join --token SWMTKN-... 192.168.1.10:2377'
```

Trên mỗi **worker**, dán lệnh vừa in. Nếu lỡ mất token:

```bash
docker swarm join-token worker      # in lại lệnh join cho worker
```

Kiểm tra trên manager:

```bash
docker node ls
# ID   HOSTNAME   STATUS   AVAILABILITY   MANAGER STATUS
# ...  manager    Ready    Active         Leader
# ...  worker1    Ready    Active
# ...  worker2    Ready    Active
```

## 2. Deploy service 3 bản sao

```bash
docker service create --name web --replicas 3 -p 80:80 nginx
docker service ls
docker service ps web        # thấy 3 task nằm rải trên các node
```

Nhờ **ingress routing mesh**, gọi cổng 80 tới *bất kỳ* IP node nào cũng tới được web.

## 3. Scale & rolling update

```bash
# Scale 3 → 5
docker service scale web=5
docker service ps web        # 5 task

# Rolling update sang image mới, kiểm soát nhịp
docker service update \
  --image nginx:alpine \
  --update-parallelism 1 \
  --update-delay 10s \
  web
```

<div class="why">
<strong>Vì sao đặt <code>--update-parallelism 1</code> và <code>--update-delay</code>?</strong> Để cập nhật <em>từng</em> bản sao một, cách nhau 10 giây. Nếu bản mới lỗi, bạn phát hiện sớm khi mới hỏng 1 bản, thay vì cập nhật đồng loạt rồi sập cả 5. Đây là "phanh an toàn" cho deploy.
</div>

Rollback khi cần:

```bash
docker service rollback web
```

## 4. Deploy stack từ Compose

Swarm dùng lại chính file Compose (phiên bản có `deploy:`):

```yaml
# stack.yml
services:
  web:
    image: nginx:alpine
    ports: ["80:80"]
    deploy:
      replicas: 3
      restart_policy: { condition: on-failure }
      update_config: { parallelism: 1, delay: 10s }
```

```bash
docker stack deploy -c stack.yml myapp
docker stack services myapp
docker stack ps myapp
```

<div class="why">
<strong>Vì sao khối <code>deploy:</code> bị Compose thường bỏ qua nhưng Swarm mới đọc?</strong> Vì <code>replicas</code>, <code>restart_policy</code>, <code>update_config</code> là khái niệm <em>cụm</em> — chỉ có nghĩa khi có orchestrator. Cùng một file mô tả được cả môi trường local (Compose) lẫn production (Swarm); mỗi bên đọc phần liên quan tới mình.
</div>

## 5. Thử self-healing

```bash
# Trên worker1: mô phỏng node chết
sudo systemctl stop docker      # hoặc tắt máy ảo

# Trên manager: quan sát
watch docker service ps web
# Các task ở worker1 chuyển 'Shutdown', task MỚI được tạo trên node còn sống
```

Manager thấy thực tế (số task sống) lệch khỏi desired state (5 bản sao) và tự tạo lại — không cần bạn can thiệp. Bật lại worker1, nó gia nhập cụm trở lại và sẵn sàng nhận task mới.

---
**Nội dung liên quan:** [Docker Swarm](/noidung/05-docker-swarm) · **Kết thúc khóa — xem [Reference](/reference) để học sâu hơn.**
