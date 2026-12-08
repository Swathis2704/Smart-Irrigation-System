import {
  Activity,
  BarChart3,
  Bell,
  CalendarClock,
  CloudSun,
  Cpu,
  Droplets,
  LayoutDashboard,
  MapPin,
  Settings,
  Sprout,
  Tractor,
} from 'lucide-react';

export const SIDEBAR_ITEMS = [
  { key: 'dashboard', path: '/', icon: LayoutDashboard },
  { key: 'farms', path: '/farms', icon: Tractor },
  { key: 'fields', path: '/fields', icon: MapPin },
  { key: 'crops', path: '/crops', icon: Sprout },
  { key: 'monitoring', path: '/monitoring', icon: Activity },
  { key: 'irrigation', path: '/irrigation', icon: Droplets },
  { key: 'schedules', path: '/schedules', icon: CalendarClock },
  { key: 'weather', path: '/weather', icon: CloudSun },
  { key: 'analytics', path: '/analytics', icon: BarChart3 },
  { key: 'alerts', path: '/alerts', icon: Bell, showUnreadAlerts: true },
  { key: 'devices', path: '/devices', icon: Cpu },
  { key: 'settings', path: '/settings', icon: Settings },
];
