import { ChevronLeft, ChevronRight, LogOut, Sprout, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SIDEBAR_ITEMS } from './navigationConfig';

export function Sidebar({ onRequestLogout }) {
  const { t, sidebarOpen, setSidebarOpen, sidebarCollapsed, setSidebarCollapsed, unreadAlertsCount } =
    useApp();

  const handleNavClick = () => {
    setSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary Sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-agri-950 text-slate-100 transition-all duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarCollapsed ? 'lg:w-20' : 'w-64'}`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <NavLink
            to="/"
            onClick={handleNavClick}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-agri-400 text-agri-950 shadow-sm">
              <Sprout className="h-5 w-5 stroke-[2.2]" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold tracking-tight text-white">
                  {t.brandName}
                </p>
                <p className="truncate text-[11px] font-medium text-agri-300">
                  {t.brandTagline}
                </p>
              </div>
            )}
          </NavLink>

          {/* Mobile close */}
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            className="hidden rounded-lg p-1.5 text-agri-200 hover:bg-white/10 hover:text-white lg:inline-flex"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links (1-11) */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {SIDEBAR_ITEMS.map(({ key, path, icon: Icon, showUnreadAlerts }) => {
            const badgeCount = showUnreadAlerts ? unreadAlertsCount : 0;
            return (
              <NavLink
                key={key}
                to={path}
                end={path === '/'}
                onClick={handleNavClick}
                title={sidebarCollapsed ? t.nav[key] : undefined}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-agri-700/80 text-white shadow-sm ring-1 ring-agri-400/40'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 text-agri-300 group-hover:text-agri-200" />
                  {!sidebarCollapsed && <span className="truncate">{t.nav[key]}</span>}
                </div>

                {!sidebarCollapsed && badgeCount > 0 && (
                  <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-agri-950">
                    {badgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout (Item 12) */}
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onRequestLogout}
            title={sidebarCollapsed ? t.nav.logout : undefined}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-200 transition hover:bg-red-500/20 hover:text-white"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>{t.nav.logout}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
