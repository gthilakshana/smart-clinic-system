import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import bannerPrimaryCare from '../../assets/banner-primary-care.jpg';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { DEMO_ACCOUNTS } from '../../data/mockUsers';
import { getHomePathForRole } from '../../hooks/useRoleAccess';
import type { Role } from '../../types/clinic';

export function LoginPage() {
  const { login, loginAsDemoRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { redirectTo?: string } | null)?.redirectTo;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = login(email, password);
    if (!result.success || !result.user) {
      setError(result.error ?? 'Unable to sign in.');
      return;
    }

    if (result.user.role === 'ADMIN') {
      logout();
      setError('Invalid patient or physician credentials.');
      return;
    }

    setError('');
    navigate(redirectTo || getHomePathForRole(result.user.role));
  };

  const handleDemoLogin = (role: Extract<Role, 'PATIENT' | 'DOCTOR'>) => {
    const user = loginAsDemoRole(role);
    if (redirectTo && role === 'PATIENT') {
      navigate(redirectTo);
      return;
    }
    navigate(getHomePathForRole(user.role));
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-white shadow-lg">
          {/* Left 5 cols: Editorial Medical Side Image Panel */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[620px] bg-[#0B2545] text-white flex flex-col justify-between p-7 sm:p-9">
            <img
              src={bannerPrimaryCare}
              alt="LankaCare physician consulting with patient"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/95 via-[#0B2545]/80 to-[#0B2545]/60" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-3 py-1 text-xs font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
                Encrypted Health Portal
              </span>
            </div>

            <div className="relative z-10 space-y-4 mt-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white">
                Your Complete Care Journey, Always Within Reach.
              </h2>
              <p className="text-sm text-[#E2E8F0] leading-relaxed">
                Sign in to manage upcoming appointments, review digital prescriptions, and settle
                transparent clinic invoices.
              </p>

              <ul className="space-y-2.5 pt-2 text-xs text-[#E2E8F0]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>Instant appointment confirmations &amp; slot updates</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>Printable digital prescriptions &amp; follow-up notes</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>Card, Cash &amp; Bank Transfer invoice settlement</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right 7 cols: Clean Sign-In Form + Quick Portal Access */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                Patient &amp; Physician Access
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
                Sign in to LankaCare Clinic
              </h1>
              <p className="text-sm text-[#475569] mt-1">
                Enter your registered email and password, or launch a sample portal below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g., aiden.perera@example.com"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Sign In
              </Button>
            </form>

            {/* Quick Patient / Doctor Portal Shortcuts */}
            <Card padding="sm" className="bg-[#F8FAFC]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-2.5">
                Instant Portal Preview
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('PATIENT')}
                  className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white hover:border-[#0F4C81] hover:bg-[#EFF6FF]/60 p-3 text-left transition-all"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F4C81] text-white">
                    <UserRound className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] truncate">
                      {DEMO_ACCOUNTS.PATIENT.label}
                    </p>
                    <p className="text-[11px] font-mono text-[#0F4C81] truncate">
                      {DEMO_ACCOUNTS.PATIENT.email}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoLogin('DOCTOR')}
                  className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white hover:border-[#059669] hover:bg-[#ECFDF5]/60 p-3 text-left transition-all"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#059669] text-white">
                    <Stethoscope className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] truncate">
                      {DEMO_ACCOUNTS.DOCTOR.label}
                    </p>
                    <p className="text-[11px] font-mono text-[#059669] truncate">
                      {DEMO_ACCOUNTS.DOCTOR.email}
                    </p>
                  </div>
                </button>
              </div>
            </Card>

            <p className="text-center text-sm text-[#475569]">
              New to LankaCare Clinic?{' '}
              <Link to="/register" className="font-bold text-[#0F4C81] hover:underline">
                Create a Patient Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
