import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { AppProvider } from '../context/AppContext';
import { agriTheme } from '../utils/theme';

// Recharts ResizeObserver mock for jsdom
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverMock;

function renderAtRoute(initialPath = '/') {
  return render(
    <ThemeProvider theme={agriTheme}>
      <AppProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <AppRoutes />
        </MemoryRouter>
      </AppProvider>
    </ThemeProvider>
  );
}

describe('Phase 2 Smart Irrigation Frontend Modules', () => {
  it('renders Dashboard with explicit DEMO DATA label', () => {
    renderAtRoute('/');
    expect(screen.getByText('Farm Operations Overview')).toBeInTheDocument();
    expect(screen.getAllByText(/DEMO DATA/i).length).toBeGreaterThan(0);
  });

  it('validates and creates a new farm in FarmsPage', () => {
    renderAtRoute('/farms');
    expect(screen.getByText('Cauvery Delta Green Farm')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add Farm/i }));
    fireEvent.click(screen.getByRole('button', { name: /Create Farm/i }));
    expect(screen.getByText('Farm name must be at least 3 characters.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Farm Name/i), {
      target: { value: 'Madurai Drip Estate' },
    });
    fireEvent.change(screen.getByLabelText(/Location/i), {
      target: { value: 'Madurai, Tamil Nadu' },
    });
    fireEvent.change(screen.getByLabelText(/Total Area/i), { target: { value: '6.5' } });
    fireEvent.change(screen.getByLabelText(/Water Source/i), {
      target: { value: 'Borewell + 10,000 L Tank' },
    });
    fireEvent.change(screen.getByLabelText(/GPS Latitude/i), { target: { value: '9.9252' } });
    fireEvent.change(screen.getByLabelText(/GPS Longitude/i), { target: { value: '78.1198' } });

    fireEvent.click(screen.getByRole('button', { name: /Create Farm/i }));
    expect(screen.getByText('Madurai Drip Estate')).toBeInTheDocument();
  });

  it('renders all 7 configured crops on CropsPage', () => {
    renderAtRoute('/crops');
    for (const crop of ['Rice', 'Sugarcane', 'Tomato', 'Groundnut', 'Maize', 'Cotton', 'Banana']) {
      expect(screen.getByRole('heading', { name: new RegExp(crop, 'i') })).toBeInTheDocument();
    }
  });

  it('validates AuthPage form fields', () => {
    renderAtRoute('/auth');
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'bad-email' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Farm Dashboard/i }));
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
  });

  it('requires confirmation before manual pump start on IrrigationPage', () => {
    renderAtRoute('/irrigation');
    const startButtons = screen.getAllByRole('button', { name: /Start Pump \(Manual\)/i });
    fireEvent.click(startButtons[0]);
    expect(screen.getByText(/Confirm Manual Pump Start/i)).toBeInTheDocument();
  });

  it('handles Weather API unavailable fallback state cleanly', () => {
    renderAtRoute('/weather');
    fireEvent.click(screen.getByRole('button', { name: /Test API Unavailable/i }));
    expect(screen.getByText(/Weather API Unavailable — Safe Fallback Active/i)).toBeInTheDocument();
  });

  it('renders Fields, Monitoring, Scheduling, Analytics, Alerts, Devices, and Settings pages', () => {
    const routes = [
      ['/fields', /Field & Zone Management/i],
      ['/monitoring', /Live Sensor Monitoring/i],
      ['/schedules', /Smart Irrigation Scheduling/i],
      ['/analytics', /Water Usage Analytics/i],
      ['/alerts', /Alerts & Notifications/i],
      ['/devices', /ESP32 Device Management/i],
      ['/settings', /Settings & User Profile/i],
    ];

    for (const [path, headingRegex] of routes) {
      const { unmount } = renderAtRoute(path);
      expect(screen.getByRole('heading', { name: headingRegex })).toBeInTheDocument();
      unmount();
    }
  });
});
