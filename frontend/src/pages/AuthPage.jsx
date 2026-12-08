import { KeyRound, Lock, Mail, ShieldCheck, Sprout, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent } from '../components/ui/Card';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { useApp } from '../context/AppContext';

const AUTH_MODES = [
  { id: 'farmer-login', label: 'Farmer Login' },
  { id: 'register', label: 'Register' },
  { id: 'admin-login', label: 'Admin Login' },
  { id: 'forgot', label: 'Forgot / Reset' },
];

export function AuthPage() {
  const { loginUser } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('farmer-login');
  const [resetStep, setResetStep] = useState('request'); // 'request' | 'reset'
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    fullName: '',
    email: 'karthik.farm@example.com',
    phone: '',
    password: '',
    confirmPassword: '',
    resetCode: '',
  });

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setFeedback(null);
    setResetStep('request');
    if (nextMode === 'admin-login') {
      setForm((prev) => ({ ...prev, email: 'admin@agriflow.demo', password: '' }));
    } else if (nextMode === 'farmer-login') {
      setForm((prev) => ({ ...prev, email: 'karthik.farm@example.com', password: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (mode === 'register') {
      if (form.fullName.trim().length < 2) {
        nextErrors.fullName = 'Full name must be at least 2 characters.';
      }
      if (form.phone.trim() && !/^[+\d\s-]{8,15}$/.test(form.phone.trim())) {
        nextErrors.phone = 'Enter a valid phone number (8–15 digits).';
      }
    }

    if (mode !== 'forgot' || resetStep === 'reset') {
      if (form.password.length < 8) {
        nextErrors.password = 'Password must be at least 8 characters.';
      }
    }

    if (mode === 'register' || (mode === 'forgot' && resetStep === 'reset')) {
      if (form.confirmPassword !== form.password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    if (mode === 'forgot' && resetStep === 'reset' && form.resetCode.trim().length < 4) {
      nextErrors.resetCode = 'Enter the 4–6 digit verification code.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!validate()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (mode === 'forgot') {
        if (resetStep === 'request') {
          setResetStep('reset');
          setFeedback({
            tone: 'info',
            title: 'Reset Code Preview (Demo UI)',
            message:
              'In Phase 3, FastAPI will dispatch an email/SMS OTP. Use any 4+ character code below to test the password reset form.',
          });
          return;
        }
        setFeedback({
          tone: 'success',
          title: 'Password Reset Form Validated',
          message:
            'Password reset flow validated in frontend demo mode. You can now sign in with your updated credentials.',
        });
        setMode('farmer-login');
        setResetStep('request');
        return;
      }

      if (mode === 'register') {
        loginUser({
          name: form.fullName.trim(),
          email: form.email.trim(),
          role: 'farmer',
        });
        navigate('/');
        return;
      }

      const role = mode === 'admin-login' ? 'admin' : 'farmer';
      loginUser({
        name: role === 'admin' ? 'Dr. Meena Sundaram (Admin)' : 'Karthik Rajan',
        email: form.email.trim(),
        role,
      });
      navigate('/');
    }, 350);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-4xl items-center justify-center py-6">
      <div className="grid w-full overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card md:grid-cols-5">
        {/* Left brand panel */}
        <div className="flex flex-col justify-between bg-agri-950 p-7 text-white md:col-span-2">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-agri-400 text-agri-950">
                <Sprout className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-lg font-bold">AgriFlow</p>
                <p className="text-xs text-agri-300">Smart Irrigation Platform</p>
              </div>
            </div>

            <h1 className="mt-8 font-display text-2xl font-bold leading-snug">
              Role-Based Farm &amp; Water Access
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-agri-100/85">
              Farmers manage only their own farms, fields, crops, and ESP32 nodes. Admin accounts
              oversee platform-wide device health, water analytics, and agronomic defaults.
            </p>
          </div>

          <div className="mt-8 space-y-2 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-agri-100">
            <div className="flex items-center gap-2 font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-agri-300" />
              Phase 2 Frontend Auth UI
            </div>
            <p className="text-[11px] leading-relaxed text-agri-200/80">
              Client-side validation and workspace role preview only. JWT tokens and bcrypt password
              hashing connect to FastAPI in Phase 3.
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <Card className="rounded-none border-0 shadow-none md:col-span-3">
          <CardContent className="p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="demo">AUTH UI DEMO</Badge>
              <div className="flex flex-wrap gap-1 rounded-xl bg-surface-muted p-1">
                {AUTH_MODES.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchMode(tab.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      mode === tab.id
                        ? 'bg-agri-800 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <h2 className="mt-5 font-display text-xl font-bold text-slate-900">
              {mode === 'farmer-login' && 'Farmer Sign In'}
              {mode === 'register' && 'Create Farmer Account'}
              {mode === 'admin-login' && 'Administrator Sign In'}
              {mode === 'forgot' &&
                (resetStep === 'request' ? 'Forgot Password' : 'Reset Password')}
            </h2>

            {feedback && (
              <AlertBanner
                tone={feedback.tone}
                title={feedback.title}
                message={feedback.message}
                onDismiss={() => setFeedback(null)}
                className="mt-4"
              />
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {mode === 'register' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Full Name"
                    htmlFor="auth-name"
                    required
                    error={errors.fullName}
                  >
                    <input
                      id="auth-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="e.g. Karthik Rajan"
                      className={INPUT_CLASSES}
                    />
                  </FormField>

                  <FormField label="Phone Number" htmlFor="auth-phone" error={errors.phone}>
                    <input
                      id="auth-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className={INPUT_CLASSES}
                    />
                  </FormField>
                </div>
              )}

              <FormField label="Email Address" htmlFor="auth-email" required error={errors.email}>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="auth-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="farmer@example.com"
                    className={`${INPUT_CLASSES} pl-9`}
                  />
                </div>
              </FormField>

              {mode === 'forgot' && resetStep === 'reset' && (
                <FormField
                  label="Verification Code"
                  htmlFor="auth-code"
                  required
                  error={errors.resetCode}
                >
                  <input
                    id="auth-code"
                    type="text"
                    value={form.resetCode}
                    onChange={(e) => updateField('resetCode', e.target.value)}
                    placeholder="Enter verification code"
                    className={INPUT_CLASSES}
                  />
                </FormField>
              )}

              {(mode !== 'forgot' || resetStep === 'reset') && (
                <FormField
                  label={mode === 'forgot' ? 'New Password' : 'Password'}
                  htmlFor="auth-password"
                  required
                  error={errors.password}
                  helper="Minimum 8 characters"
                >
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      id="auth-password"
                      type="password"
                      value={form.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      placeholder="Enter password"
                      className={`${INPUT_CLASSES} pl-9`}
                    />
                  </div>
                </FormField>
              )}

              {(mode === 'register' || (mode === 'forgot' && resetStep === 'reset')) && (
                <FormField
                  label="Confirm Password"
                  htmlFor="auth-confirm"
                  required
                  error={errors.confirmPassword}
                >
                  <input
                    id="auth-confirm"
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    className={INPUT_CLASSES}
                  />
                </FormField>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-agri-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-agri-700 disabled:opacity-60"
              >
                {mode === 'register' ? (
                  <UserPlus className="h-4 w-4" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                {loading
                  ? 'Validating...'
                  : mode === 'register'
                    ? 'Register Demo Account'
                    : mode === 'admin-login'
                      ? 'Sign In as Admin (Demo)'
                      : mode === 'forgot'
                        ? resetStep === 'request'
                          ? 'Request Reset Code'
                          : 'Confirm New Password'
                        : 'Sign In to Farm Dashboard'}
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
