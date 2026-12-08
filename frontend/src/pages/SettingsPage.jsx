import { Globe, KeyRound, Save, Shield, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';

export function SettingsPage() {
  const { user, setUser, language, setLanguage, safetySettings, setSafetySettings } = useApp();

  const [profileForm, setProfileForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    region: user.region,
    role: user.role,
  });

  const [safetyForm, setSafetyForm] = useState({ ...safetySettings });
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);

  const handleProfileSave = (e) => {
    e.preventDefault();
    const next = {};
    if (profileForm.name.trim().length < 2) next.name = 'Name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email.trim())) {
      next.email = 'Valid email is required.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setUser((prev) => ({
      ...prev,
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      phone: profileForm.phone.trim(),
      region: profileForm.region.trim(),
      role: profileForm.role,
    }));
    setBanner({
      tone: 'success',
      title: 'Profile Settings Saved',
      message: 'Updated active user profile in workspace state.',
    });
  };

  const handleSafetySave = (e) => {
    e.preventDefault();
    const runtime = Number(safetyForm.defaultMaxRuntimeMins);
    const cutoff = Number(safetyForm.lowTankCutoffPct);
    const maxL = Number(safetyForm.maxSessionLitres);

    if (runtime < 5 || runtime > 180 || cutoff < 5 || cutoff > 50 || maxL < 100) {
      setBanner({
        tone: 'error',
        title: 'Invalid Safety Limits',
        message: 'Check runtime (5–180 min), tank cutoff (5–50%), and session litres (>= 100 L).',
      });
      return;
    }

    setSafetySettings({
      ...safetyForm,
      defaultMaxRuntimeMins: runtime,
      lowTankCutoffPct: cutoff,
      maxSessionLitres: maxL,
    });
    setBanner({
      tone: 'success',
      title: 'Safety Defaults Updated',
      message: 'Updated global safety parameters synced to Irrigation Control panel.',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & User Profile"
        subtitle="Manage farmer profile, language localization, safety defaults, and authentication preview."
        badge={<Badge variant="demo">WORKSPACE SETTINGS</Badge>}
        actions={
          <Link
            to="/auth"
            className="inline-flex items-center gap-1.5 rounded-xl border border-surface-border bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-surface-muted"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Open Auth UI Preview
          </Link>
        }
      />

      {banner && (
        <AlertBanner
          tone={banner.tone}
          title={banner.title}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* User Profile */}
        <Card>
          <CardHeader
            title="User Profile & Role Preview"
            subtitle="Changes update the Topbar account display immediately"
            action={<User className="h-4 w-4 text-agri-700" />}
          />
          <CardContent>
            <form onSubmit={handleProfileSave} noValidate className="space-y-4">
              <FormField label="Full Name" htmlFor="set-name" required error={errors.name}>
                <input
                  id="set-name"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Email Address" htmlFor="set-email" required error={errors.email}>
                <input
                  id="set-email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Phone" htmlFor="set-phone">
                  <input
                    id="set-phone"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className={INPUT_CLASSES}
                  />
                </FormField>

                <FormField label="Role Preview" htmlFor="set-role">
                  <select
                    id="set-role"
                    value={profileForm.role}
                    onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                    className={INPUT_CLASSES}
                  >
                    <option value="farmer">Farmer</option>
                    <option value="admin">Admin</option>
                  </select>
                </FormField>
              </div>

              <FormField label="Agricultural Region" htmlFor="set-region">
                <input
                  id="set-region"
                  value={profileForm.region}
                  onChange={(e) => setProfileForm({ ...profileForm, region: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-agri-700"
              >
                <Save className="h-3.5 w-3.5" />
                Save Profile
              </button>
            </form>
          </CardContent>
        </Card>

        {/* Localization & Safety Limits */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Language & Localization"
              subtitle="English is active with Tamil (தமிழ்) translation support built in"
              action={<Globe className="h-4 w-4 text-agri-700" />}
            />
            <CardContent className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  language === 'en'
                    ? 'border-agri-700 bg-agri-800 text-white'
                    : 'border-surface-border bg-white text-slate-700 hover:bg-surface-muted'
                }`}
              >
                English (EN)
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ta')}
                className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  language === 'ta'
                    ? 'border-agri-700 bg-agri-800 text-white'
                    : 'border-surface-border bg-white text-slate-700 hover:bg-surface-muted'
                }`}
              >
                தமிழ் (Tamil)
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Default Safety Thresholds"
              subtitle="Synced to local ESP32 controllers in Phase 5–6"
              action={<Shield className="h-4 w-4 text-agri-700" />}
            />
            <CardContent>
              <form onSubmit={handleSafetySave} className="grid gap-4 sm:grid-cols-2">
                <FormField label="Max Pump Runtime (mins)" htmlFor="saf-runtime">
                  <input
                    id="saf-runtime"
                    type="number"
                    value={safetyForm.defaultMaxRuntimeMins}
                    onChange={(e) =>
                      setSafetyForm({ ...safetyForm, defaultMaxRuntimeMins: e.target.value })
                    }
                    className={INPUT_CLASSES}
                  />
                </FormField>

                <FormField label="Low Tank Cutoff (%)" htmlFor="saf-tank">
                  <input
                    id="saf-tank"
                    type="number"
                    value={safetyForm.lowTankCutoffPct}
                    onChange={(e) =>
                      setSafetyForm({ ...safetyForm, lowTankCutoffPct: e.target.value })
                    }
                    className={INPUT_CLASSES}
                  />
                </FormField>

                <FormField label="Max Water / Session (L)" htmlFor="saf-litres">
                  <input
                    id="saf-litres"
                    type="number"
                    value={safetyForm.maxSessionLitres}
                    onChange={(e) =>
                      setSafetyForm({ ...safetyForm, maxSessionLitres: e.target.value })
                    }
                    className={INPUT_CLASSES}
                  />
                </FormField>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-agri-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-agri-700"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Update Safety Defaults
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
