import { CssBaseline, ThemeProvider } from '@mui/material';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { AlertsPage } from './pages/AlertsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AuthPage } from './pages/AuthPage';
import { CropsPage } from './pages/CropsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DevicesPage } from './pages/DevicesPage';
import { FarmsPage } from './pages/FarmsPage';
import { FieldsPage } from './pages/FieldsPage';
import { IrrigationPage } from './pages/IrrigationPage';
import { MonitoringPage } from './pages/MonitoringPage';
import { SchedulingPage } from './pages/SchedulingPage';
import { SettingsPage } from './pages/SettingsPage';
import { WeatherPage } from './pages/WeatherPage';
import { agriTheme } from './utils/theme';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/farms" element={<FarmsPage />} />
        <Route path="/fields" element={<FieldsPage />} />
        <Route path="/crops" element={<CropsPage />} />
        <Route path="/monitoring" element={<MonitoringPage />} />
        <Route path="/irrigation" element={<IrrigationPage />} />
        <Route path="/schedules" element={<SchedulingPage />} />
        <Route path="/weather" element={<WeatherPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/devices" element={<DevicesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <ThemeProvider theme={agriTheme}>
      <CssBaseline />
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
