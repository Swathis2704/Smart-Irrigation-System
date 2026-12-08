# System Architecture Overview

## Layered Architecture

1. **Presentation Layer (`frontend/`)**
   - **Framework:** React.js (Vite) with JavaScript, Tailwind CSS for layout and design tokens, Material UI for accessible interactive primitives, Recharts for telemetry/water charts, React Router DOM for multi-page navigation, and Axios for REST communication.
   - **Localization:** i18n context supporting English (`en`) and Tamil (`ta`) UI translations.
   - **Data Integrity:** Explicit `DEMO DATA` vs `LIVE HARDWARE` telemetry badges so simulated readings are never misrepresented as real hardware measurements.

2. **Application & Decision Layer (`backend/` — Planned Phase 3–4)**
   - **API:** FastAPI with Pydantic validation, JWT authentication, role-based access control (`farmer`, `admin`), and rate limiting.
   - **Database:** PostgreSQL with SQLAlchemy ORM and Alembic migrations across 17 relational tables (`users`, `farms`, `fields`, `crops`, `crop_growth_stages`, `devices`, `sensor_configurations`, `sensor_readings`, `irrigation_settings`, `irrigation_schedules`, `irrigation_logs`, `pump_status`, `water_usage`, `weather_data`, `alerts`, `device_commands`, `device_events`).
   - **Irrigation Engine:** Modular rule-based decision engine evaluating soil moisture, crop/growth-stage thresholds, soil properties, weather forecast, tank level, schedule, and flow safety—structured for future ML extensions without premature AI claims.
   - **MQTT Bridge:** Subscribes to `smartirrigation/{device_id}/sensor/*`, `status`, `event` and publishes acknowledged commands to `smartirrigation/{device_id}/command`.

3. **Edge & IoT Layer (`iot/esp32/` — Planned Phase 5–6)**
   - **Hardware:** ESP32 microcontroller connected to capacitive soil moisture, DHT22, rain, ultrasonic/float water level, water flow sensors, and pump/valve relay modules.
   - **Offline Resilience & Local Safety:** ESP32 stores active thresholds locally, enforces max pump runtime, dry-run/low-tank cutoff, and abnormal flow shutdown independently of cloud connectivity, and buffers readings/events for sync upon reconnection.
