# AgriFlow — Smart Irrigation & Intelligent Water Management Platform

An IoT-based intelligent agriculture and water management platform built for the Smart India Hackathon (SIH). Designed to optimize agricultural water usage through crop- and soil-aware irrigation decisions, local ESP32 safety enforcement, and offline-resilient operation.

## Project Structure

```text
smart-irrigation/
├── frontend/          # React.js + Tailwind CSS + Material UI + Recharts web application
├── backend/           # FastAPI + SQLAlchemy + PostgreSQL + MQTT backend (Phase 3–4)
├── iot/               # ESP32 firmware, local safety & offline irrigation logic (Phase 5–6)
└── documentation/     # System architecture, API specs, and hardware wiring guides
```

## Development Phases

- **Phase 1 (Current):** Project setup, design system, responsive navigation layout, i18n scaffolding (English/Tamil), and core Dashboard UI with clearly labeled demo telemetry.
- **Phase 2:** Interactive frontend modules (Auth, Farms/Fields, Crop Intelligence, Live Monitoring, Irrigation Control, Weather, Analytics, Alerts, Devices, Settings).
- **Phase 3:** FastAPI backend, PostgreSQL schema + Alembic migrations, JWT RBAC auth, and frontend-backend integration.
- **Phase 4:** Rule-based Intelligent Irrigation Decision Engine, weather integration, scheduling, and safety enforcement.
- **Phase 5:** ESP32 firmware, sensor calibration, MQTT topic pipeline, and command acknowledgements.
- **Phase 6:** Offline controller operation, local buffering, and automatic resynchronization.
- **Phase 7:** Comprehensive unit, integration, hardware, and security testing plus deployment guides.

## Phase 1 Quick Start (Frontend)

```bash
cd frontend
npm install
npm run dev
```

> **Note:** During Phase 1, all telemetry values shown in the dashboard are clearly marked as **DEMO DATA** until backend APIs and physical ESP32 MQTT hardware are connected in later phases.
