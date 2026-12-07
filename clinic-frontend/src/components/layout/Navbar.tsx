import {
  ArrowRight,
  Building2,
  CalendarPlus,
  ChevronDown,
  Clock,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PhoneCall,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../assets/clinicLogo';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { getHomePathForRole } from '../../hooks/useRoleAccess';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

interface NavbarProps {
  variant: 'public' | 'patient' | 'dashboard';
  onOpenMobileSidebar?: () => void;
}

const PUBLIC_NAV_LINKS = [
  { to: '/', label: 'Home', end: true, icon: Home },
  { to: '/services', label: 'Services', icon: Stethoscope },
  { to: '/doctors', label: 'Find a Doctor', icon: Users },
  { to: '/about', label: 'About Clinic', icon: Building2 },
  { to: '/contact', label: 'Contact', icon: PhoneCall },
];

const PATIENT_NAV_LINKS = [
  { to: '/', label: 'Home', end: true, icon: Home },
  { to: '/patient/dashboard', label: 'My Health Portal', end: true, icon: LayoutDashboard },
  { to: '/appointments/book', label: 'Book Appointment', icon: CalendarPlus },
  { to: '/billing', label: 'Billing & Rx', icon: CreditCard },
  { to: '/doctors', label: 'Find Doctors', icon: Users },
];

export function Navbar({ variant, onOpenMobileSidebar }: NavbarProps) {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { clinicConfig } = useClinic();
  const navigate = useNavigate();
  const location = useLocation();
  const [openMobilePath, setOpenMobilePath] = useState<string | null>(null);
  const [openProfilePath, setOpenProfilePath] = useState<string | null>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const mobilePublicMenuOpen = openMobilePath === location.pathname;
  const profileMenuOpen = openProfilePath === location.pathname;
  const setMobilePublicMenuOpen = (open: boolean) =>
    setOpenMobilePath(open ? location.pathname : null);
  const setProfileMenuOpen = (open: boolean) =>
    setOpenProfilePath(open ? location.pathname : null);

  const isConsumerNav = variant === 'public' || variant === 'patient';
  const navLinks = variant === 'patient' ? PATIENT_NAV_LINKS : PUBLIC_NAV_LINKS;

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

  useEffect(() => {
    if (!mobilePublicMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMobilePath(null);
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [mobilePublicMenuOpen]);

  const handleLogout = () => {
    const wasAdmin = currentUser?.role === 'ADMIN';
    logout();
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  const portalLabel =
    currentUser?.role === 'ADMIN'
      ? 'Restricted Admin Console'
      : currentUser?.role === 'DOCTOR'
        ? 'Physician Workbench'
        : 'Patient Health Portal';

  return (
    <>
      <header className="sticky top-0 z-30 no-print">
        {/* Top Clinical Utility Strip */}
        {isConsumerNav && (
          <div className="bg-[#0B2545] text-white border-b border-[#163863]">
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-1.5 sm:py-0 sm:h-9 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#E2E8F0] truncate">
                  <span className="h-2 w-2 rounded-full bg-[#10B981] shrink-0" />
                  <span className="sm:hidden">Open Today • Same-Day Slots</span>
                  <span className="hidden sm:inline">
                    Clinic Open Today • Same-Day &amp; Urgent Slots Available
                  </span>
                </span>
                <span className="hidden lg:inline-flex items-center gap-1 text-[#94A3B8]">
                  <MapPin className="h-3.5 w-3.5 text-[#60A5FA]" />
                  {clinicConfig.address}
                </span>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="hidden md:inline-flex items-center gap-1.5 text-[#CBD5E1]">
                  <Clock className="h-3.5 w-3.5 text-[#60A5FA]" />
                  Mon–Fri: {clinicConfig.weekdayHours}
                </span>
                <a
                  href={`tel:${clinicConfig.triagePhone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#FCA5A5] hover:text-white transition-colors"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span className="hidden xs:inline sm:inline">Triage:</span>
                  <span>{clinicConfig.triagePhone}</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Main Navigation Bar */}
        <div
          className={[
            'bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]',
            variant === 'dashboard'
              ? 'border-t-[3px] border-t-[#0F4C81] shadow-[0_1px_3px_rgba(15,23,42,0.05)]'
              : 'shadow-[0_2px_10px_rgba(15,23,42,0.04)]',
          ].join(' ')}
        >
          <div
            className="mx-auto flex h-16 sm:h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
          >
            {/* Left: Brand & Desktop Links */}
            <div className="flex items-center gap-3 min-w-0">
              {variant === 'dashboard' && onOpenMobileSidebar && (
                <button
                  type="button"
                  onClick={onOpenMobileSidebar}
                  className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#E2E8F0] p-2 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
              )}

              <Link to="/" className="flex items-center group shrink-0">
                <BrandLogo className="h-8 sm:h-10 transition-transform group-hover:scale-[1.02]" />
              </Link>

              {isConsumerNav && (
                <div className="hidden lg:flex items-center gap-1 ml-6 pl-6 border-l border-[#E2E8F0]">
                  {navLinks.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        [
                          'rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap',
                          isActive
                            ? 'bg-[#EFF6FF] text-[#0F4C81]'
                            : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F4C81]',
                        ].join(' ')
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            {/* Right Actions */}
            {isConsumerNav ? (
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                {isAuthenticated && currentUser ? (
                  <>
                    {variant === 'public' && (
                      <Button
                        variant="primary"
                        size="sm"
                        className="sm:h-10 sm:px-4"
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                        onClick={() => navigate(getHomePathForRole(currentUser.role))}
                      >
                        <span className="sm:hidden">Portal</span>
                        <span className="hidden sm:inline">Open My Portal</span>
                      </Button>
                    )}

                    {currentUser.role === 'PATIENT' && (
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
                            <p className="text-[10px] font-medium text-[#475569]">Patient Account</p>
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
                              <p className="text-[11px] text-[#475569] truncate">
                                {currentUser.email}
                              </p>
                            </div>
                            <div className="p-1.5 space-y-0.5">
                              <Link
                                to="/patient/dashboard"
                                onClick={() => setProfileMenuOpen(false)}
                                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                              >
                                <LayoutDashboard className="h-3.5 w-3.5 text-[#0F4C81]" />
                                <span>My Health Portal</span>
                              </Link>
                              <Link
                                to="/appointments/book"
                                onClick={() => setProfileMenuOpen(false)}
                                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                              >
                                <CalendarPlus className="h-3.5 w-3.5 text-[#0F4C81]" />
                                <span>Book Appointment</span>
                              </Link>
                              <Link
                                to="/billing"
                                onClick={() => setProfileMenuOpen(false)}
                                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                              >
                                <CreditCard className="h-3.5 w-3.5 text-[#0F4C81]" />
                                <span>Billing &amp; Prescriptions</span>
                              </Link>
                              <Link
                                to="/settings"
                                onClick={() => setProfileMenuOpen(false)}
                                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                              >
                                <Settings className="h-3.5 w-3.5 text-[#0F4C81]" />
                                <span>Account Settings</span>
                              </Link>
                              <div className="my-1 border-t border-[#E2E8F0]" />
                              <button
                                type="button"
                                onClick={() => {
                                  setProfileMenuOpen(false);
                                  handleLogout();
                                }}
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
                  </>
                ) : (
                  <>
                    <Link to="/login" className="hidden sm:inline-flex">
                      <Button variant="ghost" size="md" className="text-[#0F172A]">
                        Patient Sign In
                      </Button>
                    </Link>
                    <Link to="/register">
                      <Button
                        variant="primary"
                        size="sm"
                        className="sm:h-10 sm:px-4"
                        leftIcon={<CalendarPlus className="h-4 w-4" />}
                      >
                        <span className="sm:hidden">Book</span>
                        <span className="hidden sm:inline">Book / Register</span>
                      </Button>
                    </Link>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setMobilePublicMenuOpen(true)}
                  className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                  aria-label="Open site menu"
                  aria-expanded={mobilePublicMenuOpen}
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                {currentUser && (
                  <div className="hidden md:flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#0F4C81]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
                    <span>{portalLabel}</span>
                  </div>
                )}

                {currentUser && (
                  <div className="flex items-center gap-2.5 pl-1">
                    <div className="hidden sm:block text-right leading-tight">
                      <p className="text-sm font-semibold text-[#0F172A]">{currentUser.name}</p>
                      <div className="flex items-center justify-end gap-1.5 mt-0.5">
                        <Badge tone="brand" className="text-[10px] px-2 py-0">
                          {currentUser.role}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F4C81] text-xs font-bold text-white shadow-sm">
                      {currentUser.avatarInitials}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleLogout}
                      title="Sign out"
                      aria-label="Sign out"
                      className="text-[#475569] hover:text-[#DC2626] hover:border-[#FECACA] hover:bg-[#FEF2F2]"
                    >
                      <LogOut className="h-4 w-4" />
                      <span className="hidden sm:inline">Sign Out</span>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Industry-Standard Slide-Over Mobile Drawer (Public & Patient Web Nav) */}
      {isConsumerNav && mobilePublicMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-[#071A33]/60 backdrop-blur-[2px]"
            onClick={() => setMobilePublicMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="relative z-10 w-[86vw] max-w-sm h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-5 h-16 border-b border-[#E2E8F0]">
                <Link
                  to="/"
                  onClick={() => setMobilePublicMenuOpen(false)}
                  className="flex items-center"
                >
                  <BrandLogo className="h-8" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobilePublicMenuOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  aria-label="Close site menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Nav Links */}
              <div className="p-4 space-y-1.5">
                <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  {variant === 'patient' ? 'Patient Health Portal' : 'Clinic Navigation'}
                </p>
                {navLinks.map(({ to, label, end, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobilePublicMenuOpen(false)}
                    className={({ isActive }) =>
                      [
                        'flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-[#EFF6FF] text-[#0F4C81] border border-[#BFDBFE]'
                          : 'text-[#0F172A] hover:bg-[#F8FAFC]',
                      ].join(' ')
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#0F4C81]" />
                    <span>{label}</span>
                  </NavLink>
                ))}

                {isAuthenticated && currentUser?.role === 'PATIENT' && (
                  <>
                    <div className="my-2 border-t border-[#E2E8F0]" />
                    <p className="px-3 pt-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      {variant === 'patient' ? 'Clinic Information' : 'My Account'}
                    </p>
                    {variant === 'patient' ? (
                      <>
                        <NavLink
                          to="/services"
                          onClick={() => setMobilePublicMenuOpen(false)}
                          className={({ isActive }) =>
                            [
                              'flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                              isActive
                                ? 'bg-[#EFF6FF] text-[#0F4C81] border border-[#BFDBFE]'
                                : 'text-[#0F172A] hover:bg-[#F8FAFC]',
                            ].join(' ')
                          }
                        >
                          <Stethoscope className="h-4 w-4 shrink-0 text-[#0F4C81]" />
                          <span>Services &amp; Pricing</span>
                        </NavLink>
                        <NavLink
                          to="/contact"
                          onClick={() => setMobilePublicMenuOpen(false)}
                          className={({ isActive }) =>
                            [
                              'flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                              isActive
                                ? 'bg-[#EFF6FF] text-[#0F4C81] border border-[#BFDBFE]'
                                : 'text-[#0F172A] hover:bg-[#F8FAFC]',
                            ].join(' ')
                          }
                        >
                          <PhoneCall className="h-4 w-4 shrink-0 text-[#0F4C81]" />
                          <span>Contact &amp; Hours</span>
                        </NavLink>
                      </>
                    ) : null}
                    <NavLink
                      to="/settings"
                      onClick={() => setMobilePublicMenuOpen(false)}
                      className={({ isActive }) =>
                        [
                          'flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                          isActive
                            ? 'bg-[#EFF6FF] text-[#0F4C81] border border-[#BFDBFE]'
                            : 'text-[#0F172A] hover:bg-[#F8FAFC]',
                        ].join(' ')
                      }
                    >
                      <Settings className="h-4 w-4 shrink-0 text-[#0F4C81]" />
                      <span>Account Settings</span>
                    </NavLink>
                  </>
                )}
              </div>

              {/* Clinic Quick Info Card */}
              <div className="mx-4 mt-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0F172A]">24/7 Urgent Triage</span>
                  <Badge tone="confirmed" dot>
                    Open Now
                  </Badge>
                </div>
                <a
                  href={`tel:${clinicConfig.triagePhone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 text-sm font-extrabold text-[#0F4C81]"
                >
                  <PhoneCall className="h-4 w-4 text-[#059669]" />
                  <span>{clinicConfig.triagePhone}</span>
                </a>
                <p className="text-[#475569] flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#0F4C81] shrink-0 mt-0.5" />
                  <span>{clinicConfig.address}</span>
                </p>
              </div>
            </div>

            {/* Drawer Footer CTAs */}
            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] space-y-2.5">
              {isAuthenticated && currentUser ? (
                <div className="space-y-2">
                  {variant === 'public' && (
                    <Button
                      variant="primary"
                      size="lg"
                      fullWidth
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                      onClick={() => {
                        setMobilePublicMenuOpen(false);
                        navigate(getHomePathForRole(currentUser.role));
                      }}
                    >
                      Open My Portal
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="lg"
                    fullWidth
                    leftIcon={<LogOut className="h-4 w-4 text-[#DC2626]" />}
                    className="text-[#DC2626] border-[#FECACA] hover:bg-[#FEF2F2]"
                    onClick={() => {
                      setMobilePublicMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <>
                  <Link
                    to="/register"
                    onClick={() => setMobilePublicMenuOpen(false)}
                    className="block"
                  >
                    <Button
                      variant="primary"
                      size="lg"
                      fullWidth
                      leftIcon={<CalendarPlus className="h-4 w-4" />}
                    >
                      Book / Register as Patient
                    </Button>
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobilePublicMenuOpen(false)}
                    className="block"
                  >
                    <Button variant="outline" size="lg" fullWidth>
                      Patient &amp; Physician Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
