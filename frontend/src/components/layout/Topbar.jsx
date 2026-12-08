import {
  Bell,
  Clock,
  FlaskConical,
  Globe,
  Menu,
  Radio,
  ShieldCheck,
  Sprout,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export function Topbar() {
  const {
    t,
    language,
    setLanguage,
    setSidebarOpen,
    dataSourceMode,
    user,
    alerts,
    unreadAlertsCount,
  } = useApp();
  const [now, setNow] = useState(() => new Date());
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const unreadCount = unreadAlertsCount;
  const formattedDate = now.toLocaleDateString(language === 'ta' ? 'ta-IN' : 'en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString(language === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-surface-border bg-white/95 px-4 backdrop-blur-sm sm:px-6">
      {/* Left: Mobile Menu + App Identity */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex rounded-lg border border-surface-border p-2 text-slate-700 hover:bg-surface-muted lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-agri-800 text-white">
            <Sprout className="h-4 w-4" />
          </div>
          <span className="font-display text-sm font-bold text-agri-950">{t.brandName}</span>
        </Link>

        {/* Live Date & Time */}
        <div className="hidden items-center gap-2 rounded-lg bg-surface-muted px-3 py-1.5 text-xs font-medium text-slate-600 md:flex">
          <Clock className="h-3.5 w-3.5 text-agri-700" />
          <span>{formattedDate}</span>
          <span className="text-slate-300">|</span>
          <span className="font-semibold text-slate-800">{formattedTime}</span>
        </div>
      </div>

      {/* Right: Connection Status, Language, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Connection / Telemetry Mode Pill */}
        <div
          className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold sm:inline-flex ${
            dataSourceMode === 'DEMO'
              ? 'border-amber-200 bg-amber-50 text-amber-800'
              : 'border-agri-200 bg-agri-50 text-agri-800'
          }`}
          title="Phase 1 uses simulated demo telemetry until MQTT hardware connects"
        >
          {dataSourceMode === 'DEMO' ? (
            <FlaskConical className="h-3.5 w-3.5" />
          ) : (
            <Radio className="h-3.5 w-3.5" />
          )}
          <span>{dataSourceMode === 'DEMO' ? t.topbar.demoData : t.topbar.liveHardware}</span>
        </div>

        {/* Offline Safety Architecture Indicator */}
        <div
          className="hidden items-center gap-1 rounded-full border border-agri-200 bg-agri-50 px-2.5 py-1 text-[11px] font-medium text-agri-800 xl:inline-flex"
          title="Safety limits execute locally on ESP32 regardless of cloud state"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{t.topbar.offlineMode}</span>
        </div>

        {/* Language Selector (EN / TA) */}
        <div className="flex items-center rounded-lg border border-surface-border bg-surface-muted p-0.5 text-xs">
          <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-slate-500 sm:block" />
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`rounded-md px-2 py-1 font-semibold transition ${
              language === 'en'
                ? 'bg-agri-800 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('ta')}
            className={`rounded-md px-2 py-1 font-semibold transition ${
              language === 'ta'
                ? 'bg-agri-800 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            தமிழ்
          </button>
        </div>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative rounded-lg border border-surface-border bg-white p-2 text-slate-600 transition hover:bg-surface-muted hover:text-slate-900"
            aria-label={t.topbar.notifications}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-card border border-surface-border bg-white p-3 shadow-lg">
              <div className="flex items-center justify-between border-b border-surface-border pb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t.topbar.notifications} (Demo)
                </p>
                <Link
                  to="/alerts"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-agri-700 hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="mt-2 space-y-2">
                {alerts.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-lg bg-surface-muted p-2.5 text-xs text-slate-700"
                  >
                    <p className="font-semibold text-slate-900">{alert.title}</p>
                    <p className="mt-0.5 text-slate-600">{alert.detail}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{alert.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <Link
          to="/settings"
          className="flex items-center gap-2.5 rounded-xl border border-surface-border bg-surface-muted/60 px-2.5 py-1.5 transition hover:bg-surface-muted"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-agri-800 text-white">
            <User className="h-4 w-4" />
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-none text-slate-900">{user.name}</p>
            <p className="mt-0.5 text-[10px] font-medium text-agri-700">
              {user.role === 'admin' ? t.topbar.adminRole : t.topbar.farmerRole}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
