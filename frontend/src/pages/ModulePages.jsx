import {
  Activity,
  BarChart3,
  Bell,
  CloudSun,
  Cpu,
  Droplets,
  MapPin,
  Settings,
  Sprout,
  Tractor,
} from 'lucide-react';
import { ModulePreviewPage } from '../components/ui/ModulePreviewPage';

export function FarmsPage() {
  return (
    <ModulePreviewPage
      title="My Farms"
      subtitle="Register and manage agricultural farms, water sources, soil profiles, and GPS coordinates."
      icon={Tractor}
      capabilities={[
        {
          title: 'Multi-Farm Registry',
          description: 'Create, edit, and organize farms with area, irrigation method, and water source details.',
        },
        {
          title: 'GPS & Location Mapping',
          description: 'Store latitude/longitude coordinates for localized weather API forecasts.',
        },
        {
          title: 'Ownership Isolation',
          description: 'Farmer accounts access only their own farms while Admins monitor system-wide.',
        },
      ]}
    />
  );
}

export function FieldsPage() {
  return (
    <ModulePreviewPage
      title="Field Management"
      subtitle="Configure field zones, soil types, crop assignments, thresholds, and linked ESP32 controllers."
      icon={MapPin}
      capabilities={[
        {
          title: 'Multi-Zone Partitioning',
          description: 'Manage independent zones (e.g. Zone A Rice, Zone B Tomato, Zone C Groundnut).',
        },
        {
          title: 'Soil & Threshold Profiles',
          description: 'Assign sandy, clay, loamy, or silt soil profiles with field-level moisture limits.',
        },
        {
          title: 'Device Assignment',
          description: 'Bind verified ESP32 nodes and valve/pump channels to each agricultural field.',
        },
      ]}
    />
  );
}

export function CropsPage() {
  return (
    <ModulePreviewPage
      title="Crop Management"
      subtitle="Agronomic reference thresholds and growth-stage irrigation profiles across major crops."
      icon={Sprout}
      capabilities={[
        {
          title: '7 Reference Crops',
          description: 'Rice, Sugarcane, Tomato, Groundnut, Maize, Cotton, and Banana with customizable targets.',
        },
        {
          title: 'Growth-Stage Awareness',
          description: 'Adjust moisture bounds across germination, vegetative, flowering, and maturity stages.',
        },
        {
          title: 'Local Calibration Notice',
          description: 'Recommended values serve as baselines and must be calibrated for local soil and variety.',
        },
      ]}
    />
  );
}

export function MonitoringPage() {
  return (
    <ModulePreviewPage
      title="Live Sensor Monitoring"
      subtitle="Real-time soil moisture, DHT22 climate, rain detection, tank level, and water flow telemetry."
      icon={Activity}
      phaseLabel="Planned in Phase 2 & 5"
      capabilities={[
        {
          title: 'Sensor Calibration Status',
          description: 'Track raw ADC vs. calibrated moisture % using dry/wet soil reference values.',
        },
        {
          title: 'MQTT / WebSocket Stream',
          description: 'Subscribes to ESP32 sensor topics with clear DEMO DATA vs. LIVE HARDWARE badges.',
        },
        {
          title: 'Device Heartbeat & Power',
          description: 'Monitor last communication timestamp, sensor connectivity, and power health.',
        },
      ]}
    />
  );
}

export function IrrigationPage() {
  return (
    <ModulePreviewPage
      title="Irrigation Control & Scheduling"
      subtitle="Automatic rule-based decision engine, confirmed manual overrides, and multi-zone safety locks."
      icon={Droplets}
      phaseLabel="Planned in Phase 2 & 4"
      capabilities={[
        {
          title: 'Automatic & Manual Modes',
          description: 'Autonomous threshold irrigation plus confirmation-gated manual pump start/stop.',
        },
        {
          title: 'Priority & Capacity Guard',
          description: 'Prevents simultaneous multi-zone pumping when tank/pump capacity cannot sustain it.',
        },
        {
          title: 'Local ESP32 Safety Limits',
          description: 'Max runtime, dry-run protection, and abnormal flow shutoff run locally on hardware.',
        },
      ]}
    />
  );
}

export function WeatherPage() {
  return (
    <ModulePreviewPage
      title="Weather Intelligence"
      subtitle="Live weather conditions, rainfall probability, and multi-day forecast inputs for irrigation logic."
      icon={CloudSun}
      phaseLabel="Planned in Phase 2 & 4"
      capabilities={[
        {
          title: 'Rain-Aware Decisions',
          description: 'Weighs rain probability, expected mm, and crop demand rather than blind cancellations.',
        },
        {
          title: 'Graceful Fallbacks',
          description: 'Handles unavailable weather API responses safely without halting local soil checks.',
        },
        {
          title: 'Field Recommendations',
          description: 'Displays actionable weather advisories per farm GPS location.',
        },
      ]}
    />
  );
}

export function AnalyticsPage() {
  return (
    <ModulePreviewPage
      title="Water Usage Analytics"
      subtitle="Daily, weekly, and monthly water usage tracking, manual vs. automated comparisons, and CSV export."
      icon={BarChart3}
      capabilities={[
        {
          title: 'Field & Crop Breakdown',
          description: 'Measure litres consumed, irrigation duration, and flow rates per field and crop.',
        },
        {
          title: 'Verified Savings Metrics',
          description: 'Calculates water savings only against valid baseline or manual comparison datasets.',
        },
        {
          title: 'CSV Report Export',
          description: 'Download structured irrigation logs and consumption summaries for audits.',
        },
      ]}
    />
  );
}

export function AlertsPage() {
  return (
    <ModulePreviewPage
      title="Alerts & Notifications"
      subtitle="Severity-tagged notifications for moisture, rainfall, tank levels, flow anomalies, and offline devices."
      icon={Bell}
      capabilities={[
        {
          title: '12 Event Categories',
          description: 'Covers low/excess moisture, rain detected, low tank, sensor fault, ESP32 offline, and abnormal flow.',
        },
        {
          title: 'Read / Unread Tracking',
          description: 'Filter alerts by severity, field, or status and mark notifications as acknowledged.',
        },
        {
          title: 'Audit History',
          description: 'Retains timestamped alert history linked to irrigation engine decisions.',
        },
      ]}
    />
  );
}

export function DevicesPage() {
  return (
    <ModulePreviewPage
      title="Device Management"
      subtitle="Register ESP32 controllers, monitor sensor health, manage calibration, and track offline sync."
      icon={Cpu}
      phaseLabel="Planned in Phase 2 & 5"
      capabilities={[
        {
          title: 'Secure Device Auth',
          description: 'Provision device tokens cleanly without exposing MQTT credentials in frontend code.',
        },
        {
          title: 'Offline Sync Status',
          description: 'Display offline operating indicators and last buffered synchronization timestamp.',
        },
        {
          title: 'Soil Sensor Calibration',
          description: 'Configure dry/wet reference points per capacitive moisture probe.',
        },
      ]}
    />
  );
}

export function SettingsPage() {
  return (
    <ModulePreviewPage
      title="Platform & Account Settings"
      subtitle="Manage user profile, language preferences (English / Tamil), safety thresholds, and admin access."
      icon={Settings}
      capabilities={[
        {
          title: 'Profile & Security',
          description: 'Update farmer profile details, password reset options, and session controls.',
        },
        {
          title: 'Localization Ready',
          description: 'Toggle English and Tamil (தமிழ்) interface language seamlessly from the top bar or settings.',
        },
        {
          title: 'Role-Based Views',
          description: 'Supports Farmer isolation and system-wide Admin monitoring dashboard in Phase 3.',
        },
      ]}
    />
  );
}
