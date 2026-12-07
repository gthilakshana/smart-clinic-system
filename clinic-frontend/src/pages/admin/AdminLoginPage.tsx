import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import bannerSpecialistCare from '../../assets/banner-specialist-care.jpg';
import { BrandLogo } from '../../assets/clinicLogo';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { DEMO_ACCOUNTS } from '../../data/mockUsers';

export function AdminLoginPage() {
  const { login, loginAsDemoRole, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = login(email, password);

    if (!result.success || !result.user) {
      setError(result.error ?? 'Invalid administrator credentials.');
      return;
    }

    if (result.user.role !== 'ADMIN') {
      logout();
      setError(
        'Access denied: this portal is restricted to Clinic Administrators. Patients and Doctors must sign in at /login.',
      );
      return;
    }

    setError('');
    navigate('/admin/dashboard', { replace: true });
  };

  const handleDemoAdminSignIn = () => {
    loginAsDemoRole('ADMIN');
    navigate('/admin/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#071A33] text-white flex flex-col justify-between px-4 py-6 sm:py-8">
      <div className="mx-auto w-full max-w-[1160px] flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#CBD5E1] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to LankaCare Public Site</span>
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E3A5F] bg-[#0B2545] px-3 py-1 text-[11px] font-semibold text-[#CBD5E1]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
          Restricted Operations Portal
        </span>
      </div>

      <div className="mx-auto w-full max-w-[1040px] my-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#1E3A5F] bg-white text-[#0F172A] shadow-2xl">
          {/* Left 5 cols: Split-Screen Clinical Operations Side Visual */}
          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[560px] bg-[#0B2545] text-white flex flex-col justify-between p-7 sm:p-8">
            <img
              src={bannerSpecialistCare}
              alt="LankaCare clinical operations and diagnostic suite"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061428]/95 via-[#0B2545]/82 to-[#071A33]/75" />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <BrandLogo tone="light" className="h-8" />
            </div>

            <div className="relative z-10 space-y-4 mt-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C81] border border-white/20 px-3 py-1 text-[11px] font-bold text-white">
                <Activity className="h-3.5 w-3.5 text-[#34D399]" />
                Operations Command Center
              </span>

              <h2 className="text-2xl font-extrabold leading-tight text-white">
                Centralized Clinic Oversight &amp; Audit Control.
              </h2>

              <ul className="space-y-2.5 text-xs text-[#E2E8F0]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>Monitor daily appointments, KPIs &amp; collected revenue</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>Onboard physicians &amp; configure consultation fee tiers</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>Full real-time system audit trail &amp; invoice settlement</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right 7 cols: Admin Authentication Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                Authorized Staff Gateway
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
                Clinic Administration Sign-In
              </h1>
              <p className="text-sm text-[#475569] mt-1">
                Sign in with an administrator account to access clinic operations.
              </p>
            </div>

            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
              <ShieldAlert className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
              <span>
                Security Notice: All administrative actions, roster edits, and billing updates are
                logged with actor identity and timestamp.
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                >
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={DEMO_ACCOUNTS.ADMIN.email}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
                  {error}
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" fullWidth>
                Sign In to Admin Console
              </Button>
            </form>

            <div className="mt-5 pt-4 border-t border-[#E2E8F0] space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] text-center">
                Prototype Evaluation Access
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                leftIcon={<ShieldCheck className="h-4 w-4 text-[#0F4C81]" />}
                onClick={handleDemoAdminSignIn}
              >
                Demo Sign-In as {DEMO_ACCOUNTS.ADMIN.email}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[#64748B]">
        LankaCare Smart Clinic Management System • Isolated Admin Gateway (`/admin/login`)
      </p>
    </div>
  );
}
