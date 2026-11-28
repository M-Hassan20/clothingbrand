# Haus of Hafsah — Centralized Logging, Monitoring & Alerting (PLG Stack)

This directory contains the complete observability and reverse-proxy infrastructure for **Haus of Hafsah**, built on the **PLG Stack (Prometheus + Loki + Grafana)** with **Promtail**, **Alertmanager (SMTP Email)**, **Redis Exporter**, **Node Exporter**, **cAdvisor**, and **Nginx**.

---

## 1. Architecture Overview

| Service | Container | Internal Port | Host Exposure | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Nginx** | `hoh-nginx` | `80` | `0.0.0.0:80` | Public API reverse proxy; blocks external `/actuator/*` access |
| **Spring Boot API** | `clothing-backend` | `8080` (API), `8081` (Actuator) | `127.0.0.1:8080` | E-commerce backend emitting JSON logs & Micrometer metrics |
| **Redis 7** | `clothing_redis` | `6379` | Internal only | Cart cache & auth rate-limiter store |
| **Prometheus** | `hoh-prometheus` | `9090` | `127.0.0.1:9090` | Scrapes metrics every 10–15s & evaluates threshold alert rules |
| **Alertmanager** | `hoh-alertmanager` | `9093` | `127.0.0.1:9093` | Deduplicates, groups, and emails firing/resolved alerts via SMTP |
| **Loki** | `hoh-loki` | `3100` | `127.0.0.1:3100` | Centralized log aggregation & LogQL analytics engine (14d retention) |
| **Promtail** | `hoh-promtail` | `9080` | Internal only | Auto-discovers Docker containers, parses JSON logs & correlation metadata |
| **Grafana** | `hoh-grafana` | `3000` | `0.0.0.0:3000` | Unified dashboards for APM, Business KPIs, and Log Analytics |
| **Exporters** | `hoh-redis-exporter`, `hoh-node-exporter`, `hoh-cadvisor` | `9121`, `9100`, `8080` | Internal only | Redis, Linux VM host, and Docker container resource telemetry |

---

## 2. Pre-Provisioned Grafana Dashboards

Grafana automatically loads datasources (`Prometheus` + `Loki`) and three dashboards under the **Haus of Hafsah** folder on first boot:

1. **`1. Haus of Hafsah — System & Spring Boot APM`**: Backend & Redis UP status, RPS, 5xx ratio, p50/p95/p99 HTTP latency histograms, JVM heap memory, PostgreSQL HikariCP connection pool, and Host/JVM CPU.
2. **`2. Haus of Hafsah — E-Commerce & Security KPIs`**: Orders created (`registered` vs `guest`), cumulative PKR order value, out-of-stock checkout rejections, auth login/register outcomes, HTTP `429` rate-limit blocks, SafePay webhook verifications, transactional email delivery, and exception breakdowns.
3. **`3. Haus of Hafsah — Centralized Logs & Log Analytics`**: Log volume by severity (`INFO`/`WARN`/`ERROR`), HTTP `4xx`/`5xx` error log frequency, live `ERROR` stack trace stream, security audit stream (`401`/`403`/`429`), and unified live container log explorer.

---

## 3. Deploying on AWS EC2 (Within Your $100 AWS Credit)

### Step 1: Set Up an AWS Billing Budget (1 Minute)
1. Open **AWS Console -> Billing and Cost Management -> Budgets -> Create budget**.
2. Choose **Monthly cost budget**, set amount to **$25.00**, and enter your email for alerts at 50% and 80%.
3. *Tip*: Stop the EC2 instance when not working or demoing; stopped instances only incur ~$2/month for EBS storage.

### Step 2: Launch the EC2 Instance
1. Go to **EC2 -> Launch instance**:
   - **Name**: `hausofhafsah-devops`
   - **AMI**: **Ubuntu Server 24.04 LTS (HVM), 64-bit (x86)**
   - **Instance Type**: **`t3.medium`** (2 vCPU, 4 GB RAM — recommended for smooth Docker builds + PLG stack; ~$0.0416/hr) or **`t3.small`** (2 GB RAM + 2 GB swap; ~$0.0208/hr).
   - **Key Pair**: Create/download an `.pem` SSH key pair.
   - **Storage**: `25 GiB gp3` root volume.
2. **Security Group Inbound Rules**:
   - `SSH (22)` -> **My IP**
   - `HTTP (80)` -> **Anywhere-IPv4 (`0.0.0.0/0`)**
   - `HTTPS (443)` -> **Anywhere-IPv4 (`0.0.0.0/0`)**
   - `Custom TCP (3000)` -> **My IP** *(for Grafana UI; open to `0.0.0.0/0` temporarily during your class demo if needed)*
   - *(Never open `8081`, `9090`, `9093`, `3100`, or `6379` publicly—they stay isolated inside Docker / `127.0.0.1`.)*

### Step 3: Install Docker & Clone the `monitoring` Branch
SSH into your EC2 VM:
```bash
ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>
```

Install Docker Engine + Compose plugin (and optional 2 GB swap safety net):
```bash
sudo apt-get update && sudo apt-get install -y ca-certificates curl git
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER

# Optional 2 GB swap file so Maven Docker builds never OOM on smaller VMs
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
newgrp docker
```

Clone your repository on the `monitoring` branch:
```bash
git clone -b monitoring <YOUR_GIT_REPO_URL> hausofhafsah
cd hausofhafsah
cp .env.monitoring.example .env
nano .env
```

Fill in `.env` (specifically `SPRING_DATASOURCE_*` for Supabase, `JWT_SECRET`, `EMAIL_*`, `ALERT_EMAIL_TO`, and `GRAFANA_ADMIN_PASSWORD`).
- **Using Hostinger SMTP (`smtp.hostinger.com:465`)**: Keep `ALERT_SMTP_PORT=465` (`render-config.sh` automatically configures implicit TLS for port 465).
- **Using Gmail App Password (`smtp.gmail.com:587`)**: Set `ALERT_SMTP_HOST=smtp.gmail.com`, `ALERT_SMTP_PORT=587`, `ALERT_SMTP_USERNAME=you@gmail.com`, and `ALERT_SMTP_PASSWORD=<16-char-app-password>`.

### Step 4: Launch the Full Stack
```bash
docker compose --profile linux -f docker-compose.monitoring.yml up -d --build
docker compose --profile linux -f docker-compose.monitoring.yml ps
```

Verify endpoints:
- **Public API Health**: `http://<EC2_PUBLIC_IP>/api/health`
- **Grafana UI**: `http://<EC2_PUBLIC_IP>:3000` (login with `GRAFANA_ADMIN_USER` / `GRAFANA_ADMIN_PASSWORD`)
- **Prometheus & Alertmanager UIs (via SSH tunnel from your laptop)**:
  ```bash
  ssh -i your-key.pem -L 9090:127.0.0.1:9090 -L 9093:127.0.0.1:9093 ubuntu@<EC2_PUBLIC_IP>
  ```
  Then open `http://localhost:9090/targets`, `http://localhost:9090/alerts`, and `http://localhost:9093` locally!

---

## 4. Professor Live Demo Script (5 Minutes)

### Demo 1: Real-Time APM Metrics & Latency Percentiles
Generate API traffic from your terminal:
```bash
for i in $(seq 1 50); do
  curl -s "http://<EC2_PUBLIC_IP>/api/products" > /dev/null
  curl -s "http://<EC2_PUBLIC_IP>/api/categories" > /dev/null
done
```
Show **Dashboard 1 (`System & Spring Boot APM`)**: RPS spikes, p50/p95/p99 latency curves update, and HikariCP / JVM metrics respond in real time.

### Demo 2: Centralized Log Analytics & Security Auditing (Loki + LogQL)
Trigger rate-limiting (`HTTP 429`) on `/api/auth/login` (limit is 5 attempts / 15 min):
```bash
for i in $(seq 1 12); do
  curl -i -s -X POST "http://<EC2_PUBLIC_IP>/api/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"demo@attack.test","password":"wrong"}' | head -n 1
done
```
1. Open **Dashboard 2 (`E-Commerce & Security KPIs`)**: Show `Rate-Limited Auth Blocks` and `429 Rate Limit (login)` jumping up.
2. Open **Dashboard 3 (`Centralized Logs & Log Analytics`)** or **Grafana Explore -> Loki** and run LogQL queries:
   - Filter security events: `{service="backend", httpStatus="429"}`
   - Parse structured JSON fields & find slowest endpoints:
     ```logql
     topk(5, avg_over_time({service="backend"} | unwrap durationMs [15m]) by (httpPath))
     ```
   - Inspect any log entry to show automatic `requestId`, `clientIp`, `httpPath`, and `durationMs` correlation fields.

### Demo 3: Threshold Alerting + Live Email Delivery
Trigger the **`BackendServiceDown`** alert (`for: 1m`) or **`AuthRateLimitSpike`** (`> 10` blocks in `5m`, which Demo 2 already crosses!):
```bash
# Optional: Force an immediate critical outage alert
docker compose -f docker-compose.monitoring.yml stop app
```
1. Wait ~60–75 seconds and show `BackendServiceDown` transitioning `Pending -> Firing` in **Prometheus (`http://localhost:9090/alerts`)** and **Alertmanager (`http://localhost:9093`)**.
2. Show the **`[HausOfHafsah FIRING] BackendServiceDown (critical)`** email arriving in your inbox.
3. Restart the backend and show the automatic **`[HausOfHafsah RESOLVED]`** recovery email:
   ```bash
   docker compose -f docker-compose.monitoring.yml start app
   ```
