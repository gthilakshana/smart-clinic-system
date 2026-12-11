import {
  CalendarClock,
  ChevronDown,
  ExternalLink,
  FileText,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../assets/clinicLogo';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';

interface DashboardLayoutProps {
  children: ReactNode;
}

const DOCTOR_NAV_LINKS = [
  { to: '/doctor/dashboard', label: 'Schedule & Queue', icon: Stethoscope },
  { to: '/doctor/patients', label: 'My Patients', icon: Users },
  { to: '/doctor/prescriptions', label: 'Prescriptions', icon: FileText },
  { to: '/doctor/availability', label: 'Availability & Slots', icon: CalendarClock },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { currentUser, logout } = useAuth();
  const { doctors, clinicConfig } = useClinic();
  const location = useLocation();
  const navigate = useNavigate();

  const [openProfilePath, setOpenProfilePath] = useState<string | null>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const profileMenuOpen = openProfilePath === location.pathname;
  const setProfileMenuOpen = (open: boolean) =>
    setOpenProfilePath(open ? location.pathname : null);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setOpenProfilePath(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenProfilePath(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [profileMenuOpen]);

  const isDoctor = currentUser?.role === 'DOCTOR';
  const attendingDoctor = isDoctor
    ? doctors.find((d) => d.id === currentUser.doctorId) ??
      doctors.find((d) => d.email.toLowerCase() === currentUser.email.toLowerCase())
    : undefined;

  const handleLogout = () => {
    const wasAdmin = currentUser?.role === 'ADMIN';
    logout();
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Slim Clinical Top-Nav Header (No Marketing Strip, No Admin Sidebar) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] border-t-[3px] border-t-[#0F4C81] shadow-[0_1px_3px_rgba(15,23,42,0.04)] no-print">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand + Physician Badge + Clinical Tabs */}
          <div className="flex items-center min-w-0">
            <Link to="/doctor/dashboard" className="flex items-center gap-2.5 shrink-0 group">
              <BrandLogo className="h-8 sm:h-9 transition-transform group-hover:scale-[1.02]" />
              <span className="hidden sm:inline-flex items-center rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#047857]">
                Physician
              </span>
            </Link>

            <nav
              aria-label="Physician Workbench Navigation"
              className="hidden lg:flex items-center gap-1 ml-5 pl-5 border-l border-[#E2E8F0]"
            >
              {DOCTOR_NAV_LINKS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    [
                      'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap',
                      isActive
                        ? 'bg-[#EFF6FF] text-[#0F4C81]'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F4C81]',
                    ].join(' ')
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Right: Attending Duty Status + Doctor Profile Menu */}
          <div className="flex items-center gap-3 shrink-0">
            {attendingDoctor && (
              <Link
                to="/doctor/availability"
                className="hidden xl:inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 transition-colors"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    attendingDoctor.isAvailableToday ? 'bg-[#10B981]' : 'bg-[#94A3B8]'
                  }`}
                />
                <span>{attendingDoctor.isAvailableToday ? 'On Duty' : 'Scheduled'}</span>
                <span className="text-[#CBD5E1]">•</span>
                <span className="inline-flex items-center gap-1 text-[#475569]">
                  <MapPin className="h-3.5 w-3.5 text-[#0F4C81]" />
                  {attendingDoctor.roomNumber}
                </span>
              </Link>
            )}

            {currentUser && (
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-1.5 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F4C81] text-[11px] font-bold text-white">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="hidden sm:block text-left leading-tight pr-0.5">
                    <p className="text-xs font-bold text-[#0F172A]">{currentUser.name}</p>
                    <p className="text-[10px] font-medium text-[#475569]">
                      {attendingDoctor?.specialization ?? 'Attending Physician'}
                    </p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                      <p className="text-xs font-bold text-[#0F172A]">{currentUser.name}</p>
                      <p className="text-[11px] text-[#475569] truncate">{currentUser.email}</p>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <Link
                        to="/doctor/dashboard"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                      >
                        <Stethoscope className="h-3.5 w-3.5 text-[#0F4C81]" />
                        <span>Schedule &amp; Queue</span>
                      </Link>
                      <Link
                        to="/doctor/availability"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                      >
                        <CalendarClock className="h-3.5 w-3.5 text-[#0F4C81]" />
                        <span>Availability &amp; Slots</span>
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                      >
                        <Settings className="h-3.5 w-3.5 text-[#0F4C81]" />
                        <span>Account Settings</span>
                      </Link>
                      <Link
                        to="/"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                      >
                        <span>Clinic Public Home</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <div className="my-1 border-t border-[#E2E8F0]" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Clinical Workspace (Centered 1440px Rail) */}
      <main className="flex-1 w-full mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-8">
        {children}
      </main>

      {/* Minimal 1-Line Clinical Status Footer (No Marketing Footer) */}
      <footer className="border-t border-[#E2E8F0] bg-white no-print mb-16 lg:mb-0">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#475569]">
          <div className="flex items-center gap-2 font-medium text-[#0F172A]">
            <ShieldCheck className="h-4 w-4 text-[#059669]" />
            <span>{clinicConfig.clinicName} Physician Workbench • Encrypted Clinical Session</span>
          </div>
          <p>
            Clinic Front Desk: {clinicConfig.triagePhone} • {clinicConfig.supportEmail}
          </p>
        </div>
      </footer>

      {/* Mobile Bottom 4-Tab Bar */}
      {isDoctor && (
        <nav
          aria-label="Mobile Physician Navigation"
          className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md shadow-[0_-4px_12px_rgba(15,23,42,0.06)] no-print"
        >
          <div className="grid grid-cols-4 h-16">
            <NavLink
              to="/doctor/dashboard"
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                  isActive ? 'text-[#0F4C81]' : 'text-[#64748B]',
                ].join(' ')
              }
            >
              <Stethoscope className="h-5 w-5" />
              <span>Queue</span>
            </NavLink>

            <NavLink
              to="/doctor/patients"
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                  isActive ? 'text-[#0F4C81]' : 'text-[#64748B]',
                ].join(' ')
              }
            >
              <Users className="h-5 w-5" />
              <span>Patients</span>
            </NavLink>

            <NavLink
              to="/doctor/prescriptions"
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                  isActive ? 'text-[#0F4C81]' : 'text-[#64748B]',
                ].join(' ')
              }
            >
              <FileText className="h-5 w-5" />
              <span>Rx</span>
            </NavLink>

            <NavLink
              to="/doctor/availability"
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                  isActive ? 'text-[#0F4C81]' : 'text-[#64748B]',
                ].join(' ')
              }
            >
              <CalendarClock className="h-5 w-5" />
              <span>Slots</span>
            </NavLink>
          </div>
        </nav>
      )}
    </div>
  );
}
