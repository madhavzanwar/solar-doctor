# Solar Doctor

[![Live Demo](https://img.shields.io/badge/Live%20Demo-solar--doctor.vercel.app-1a3a2a?style=for-the-badge&logo=vercel&logoColor=white)](https://solar-doctor.vercel.app)
[![CI](https://github.com/madhavzanwar/solar-doctor/actions/workflows/ci.yml/badge.svg?style=for-the-badge)](https://github.com/madhavzanwar/solar-doctor/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

> **AI-Powered Solar O&M That Closes the Loop** — Detect silent yield loss against a `pvlib` physics baseline, diagnose panel defects with explainable Vision AI (Grad-CAM & LIME), value losses in **kWh and ₹**, dispatch technician work orders, and mathematically verify every repair via post-fix clear-sky Performance Index recovery.

**[Explore the Live Deployment → `https://solar-doctor.vercel.app`](https://solar-doctor.vercel.app)**

---

## Interactive Morning / Night Fog Transformation Hero

Built with raw **WebGL2 procedural FBM fog shaders** and a single `requestAnimationFrame` clock driving `color-mix()` UI themes, house sink/rise parallax, and live sky transitions:

| Morning Daylight Mode | Night / Dusk Mode |
| :---: | :---: |
| ![Solar Doctor Morning Daylight Landing Page](docs/assets/screenshot-landing-morning.png) | ![Solar Doctor Night Landing Page](docs/assets/screenshot-landing-night.png) |

---

## System Architecture & Closed-Loop Workflow

![Solar Doctor Closed-Loop AI Solar O&M Architecture](docs/assets/architecture-napkin.jpg)

---

## Why Solar Doctor? (Real Results & Benefits)

Most solar monitoring tools stop at generic inverter alarms. **Solar Doctor** turns raw SCADA telemetry and drone/handheld imagery into verified megawatt-hour recovery:

| Capability | Traditional O&M | Solar Doctor |
| :--- | :--- | :--- |
| **Deficit Detection** | Static threshold alarms flooded by cloud transients | **Physics Baseline (`pvlib` Clear-Sky + Single-Axis Tracker)** isolates true underperformance on QC'd clear-sky windows |
| **Root-Cause Diagnosis** | Manual site visits to guess the fault | **6-Class Vision AI + OOD Guard** (`Clean`, `Dusty`, `Bird-drop`, `Snow`, `Electrical`, `Physical`) with **Grad-CAM** & **LIME** explainability |
| **Financial Prioritization** | Blind truck rolls regardless of ROI | **Localized Tariff ROI Engine** computes `kWh/day` loss, `₹/day` recovery, cleaning payback days, water saved, and **rain-aware wash advisories** (`CLEAN NOW` / `WAIT` / `FIELD CHECK` / `REPLACE`) |
| **Repair Accountability** | Tickets marked "done" without proof | **Closed-Loop Fix Verification** requires checklist completion + after-repair photo + **post-repair PI recovery check** before auto-resolving alerts |
| **Utility-Scale Visibility** | Flat tables of string IDs | **Gigawatt GIS Orthomosaic & FLIR Thermal Viewer** with 240+ interactive string polygons bound to live Modbus/MQTT edge telemetry |

---

## Product Showcase

### 1. Fleet Overview, Live KPIs & Physics Yield Forecast
Track **Active Plants**, **Total Capacity (kW)**, **Energy at Risk (kWh/day)**, **Open Alerts**, **Open Work Orders**, and **Inspections Needing Review** alongside real-time **Open-Meteo** irradiance & weather and an online residual forecast adapter.

![Solar Doctor Fleet Overview Dashboard](docs/assets/screenshot-dashboard.png)

### 2. Explainable Vision AI & Telemetry Fusion
Upload a panel photo (JPEG, PNG, WebP) or load a site sample to run 6-class defect classification with calibrated confidence, **Grad-CAM** / **LIME** overlays, Out-of-Distribution (OOD) safety checks, and automatic **SCADA Telemetry Cross-Check**.

![Solar Doctor Panel Inspections & Fusion](docs/assets/screenshot-inspections.png)

### 3. Gigawatt-Scale Drone Orthomosaic & Thermal IR GIS Viewer
Switch seamlessly between **Standard Map**, **Satellite Imagery**, **High-Res Drone Orthomosaic**, and **Radiometric Thermal IR (FLIR Ironbow)** with an interactive blend slider, Inverter Station summaries, and click-to-inspect string polygons.

![Solar Doctor Gigawatt GIS Viewer](docs/assets/screenshot-gis-map.png)

---

## Core Architecture & Enterprise Features

### 01. Industrial Edge Telemetry Ingestion (`backend/solardoctor/edge/`)
- **Native Modbus TCP Client:** Supports **SunSpec Alliance** (Models 1, 101, 103) plus OEM register maps for **Sungrow SG**, **Huawei SUN2000**, and **SMA Sunny Tripower**, with deterministic diurnal simulation (`simulate=True`).
- **Industrial MQTT Listener:** Decodes payloads from **Advantech WISE/ECU**, **Teltonika RUT/TRB**, and generic IoT gateways (`solardoctor/edge/{plant_id}/inverter|string/{id}/telemetry`).
- **Real-Time WebSocket Broadcast:** Sub-10ms telemetry streaming (`scada_ws.py`) and live `OnlineResidualAdapter` updates.

### 02. Physics Engine & Tracker Baselines (`backend/solardoctor/physics/`)
- **Clear-Sky & PVWatts Baselines:** Computes expected AC power using site tilt, azimuth, altitude, module count, and temperature coefficients.
- **Generalized Single-Axis Tracker (`tracker_baseline.py`):** Full `pvlib` solar position + backtracking geometry for utility-scale tracking plants.
- **Keyless Open-Meteo Weather:** Real-time irradiance, cloud cover, precipitation probability, and wind speed cached in SQLite with graceful offline fallback.

### 03. Explainable Vision AI & Fusion (`backend/solardoctor/vision/`, `fusion/`, `roi/`)
- **6-Class Classifier + Offline Fallback (`SOLARDOCTOR_RGB_FALLBACK=1`):** Calibrated confidence, top-3 probability distribution, and OOD detection.
- **XAI Evidence:** Side-by-side Original, Grad-CAM heatmap, and LIME superpixel overlays with adjustable opacity.
- **IEC 62446-3 Reporting (`backend/solardoctor/reporting/`):** Pure-Python **ReportLab** PDF audit reports, multi-sheet **Excel** workbooks, and **GeoJSON** GIS exports.

### 04. Work Orders Kanban & Clear-Sky Verification (`backend/solardoctor/api/routers/work_orders.py`)
- Enforced state machine: `open → assigned → in_progress → resolved → verified`.
- Requires technician assignment, interactive checklist completion, resolution notes, and after-repair photo evidence before `POST /api/v1/work-orders/{id}/verify` validates actual clear-sky PI recovery.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router, Standalone), React 19, TypeScript, WebGL2 GLSL Shaders, Leaflet GIS, Tailwind CSS |
| **Backend** | FastAPI, Python 3.11+, SQLAlchemy 2.0, Alembic, Pydantic v2, ReportLab, OpenPyXL |
| **Physics & AI** | `pvlib`, NumPy/SciPy, PyTorch / YOLO11x (optional thermal), Grad-CAM, LIME |
| **IoT & Edge** | Native Modbus TCP (`SunSpec`, `Sungrow`, `Huawei`, `SMA`), Eclipse Mosquitto MQTT, WebSockets |
| **Cloud & CI/CD** | Vercel (`solar-doctor`), Multi-Stage Docker, `docker-compose.prod.yml`, Kubernetes (`k8s/`), GitHub Actions, Playwright, Vitest, Pytest |

---

## Repository Layout

```text
solar-doctor/
├── frontend/                  # Next.js 15 dashboard, WebGL2 Fog Hero & Leaflet GIS Viewer
├── backend/solardoctor/       # FastAPI API, DB models, Physics, Edge IoT, Vision, Fusion, ROI, Reports
├── alembic/                   # Database migrations (0001 -> 0013)
├── k8s/                       # Enterprise Kubernetes manifests (Deployments, Ingress, Mosquitto, PVC)
├── deploy/mosquitto/          # Industrial MQTT broker configuration
├── docs/assets/               # Architecture infographic & live application screenshots
├── tests/                     # Pytest backend suite, Vitest unit suite & Playwright E2E acceptance tests
├── Dockerfile                 # Multi-stage unprivileged backend container
├── Dockerfile.nextjs          # Multi-stage standalone Next.js container (<150MB)
└── docker-compose.prod.yml    # Full production stack (api + web + mqtt-broker)
```

---

## Quick Start (Local Development)

**Prerequisites:** Python 3.11+, Node.js 20+

```bash
# 1. Clone the repository
git clone https://github.com/madhavzanwar/solar-doctor.git
cd solar-doctor

# 2. Setup backend & frontend dependencies
make setup
make seed        # Runs Alembic migrations & seeds demo plants, telemetry, and alerts

# 3. Start Backend (http://localhost:8000/docs) & Frontend (http://localhost:3000)
make dev
```

### Demo Credentials
- **Email:** `demo@solardoctor.local`
- **Password:** `SolarDoctor123!`

---

## Cloud & Enterprise Deployment

### Vercel (Live Frontend + Serverless Backend)
- **Frontend Live App:** [https://solar-doctor.vercel.app](https://solar-doctor.vercel.app)
- **Backend FastAPI Serverless API:** [https://solar-doctor-api.vercel.app/health](https://solar-doctor-api.vercel.app/health) (with automatic cold-start demo seeding, `pvlib`, `ReportLab`, `SOLARDOCTOR_RGB_FALLBACK=1`, and stateless HMAC session tokens)

### Docker Compose (Full Stack + Edge MQTT Broker)
```bash
docker compose -f docker-compose.prod.yml up --build -d
```

### Kubernetes
```bash
kubectl apply -k k8s/
```

---

## Verification & Testing

```bash
# Backend unit & integration tests (Edge IoT, Work Orders, ROI, Weather, Reports, Tracker Physics)
.venv/Scripts/pytest.exe tests/backend/

# Frontend TypeScript check & Vitest unit suite (105 tests passing)
cd frontend && npm run typecheck && npm test

# End-to-End Playwright acceptance loop (Detect -> Diagnose -> Explain -> Act & Verify)
cd frontend && npm run test:e2e
```

---

Built by **Team Photosphere** · PCCoE Pune · Licensed under the [MIT License](LICENSE).
