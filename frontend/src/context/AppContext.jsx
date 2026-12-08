import { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_ALERTS,
  INITIAL_CROPS,
  INITIAL_DEVICES,
  INITIAL_FARMS,
  INITIAL_FIELDS,
  INITIAL_SCHEDULES,
  INITIAL_WATER_LOGS,
} from '../data/demoPhase2Data';
import { translations } from '../i18n/translations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // Explicitly indicate simulated demo telemetry until backend & MQTT hardware connect in Phases 3-5
  const [dataSourceMode] = useState('DEMO');
  const [selectedFarmId, setSelectedFarmId] = useState('farm-1');

  const [user, setUser] = useState({
    name: 'Karthik Rajan',
    email: 'karthik.farm@example.com',
    phone: '+91 98765 43210',
    region: 'Thanjavur District, Tamil Nadu',
    role: 'farmer',
    authenticated: true,
  });

  const [safetySettings, setSafetySettings] = useState({
    defaultMaxRuntimeMins: 45,
    lowTankCutoffPct: 15,
    maxSessionLitres: 2000,
    smsAlertsEnabled: true,
    offlineAlertDelayMins: 10,
  });

  const [farms, setFarms] = useState(INITIAL_FARMS);
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const [crops, setCrops] = useState(INITIAL_CROPS);
  const [devices, setDevices] = useState(INITIAL_DEVICES);
  const [schedules, setSchedules] = useState(INITIAL_SCHEDULES);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [waterLogs, setWaterLogs] = useState(INITIAL_WATER_LOGS);
  const [tankLevelPct, setTankLevelPct] = useState(74);

  const t = useMemo(() => translations[language] || translations.en, [language]);

  const toggleLanguage = (lang) => {
    if (lang === 'en' || lang === 'ta') {
      setLanguage(lang);
    }
  };

  const loginUser = ({ name, email, role = 'farmer' }) => {
    setUser((prev) => ({
      ...prev,
      name: name || prev.name,
      email: email || prev.email,
      role,
      authenticated: true,
    }));
  };

  const logout = () => {
    setUser((prev) => ({ ...prev, authenticated: false }));
  };

  const restoreDemoSession = () => {
    setUser((prev) => ({ ...prev, authenticated: true }));
  };

  const unreadAlertsCount = useMemo(
    () => alerts.filter((item) => item.unread).length,
    [alerts]
  );

  const value = {
    language,
    setLanguage: toggleLanguage,
    t,
    sidebarOpen,
    setSidebarOpen,
    sidebarCollapsed,
    setSidebarCollapsed,
    dataSourceMode,
    selectedFarmId,
    setSelectedFarmId,
    user,
    setUser,
    loginUser,
    logout,
    restoreDemoSession,
    safetySettings,
    setSafetySettings,
    farms,
    setFarms,
    fields,
    setFields,
    crops,
    setCrops,
    devices,
    setDevices,
    schedules,
    setSchedules,
    alerts,
    setAlerts,
    unreadAlertsCount,
    waterLogs,
    setWaterLogs,
    tankLevelPct,
    setTankLevelPct,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
