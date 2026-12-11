import {
  CalendarClock,
  CalendarPlus,
  ChevronDown,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sidebar } from './Sidebar';

interface DashboardLayoutProps {
  children: ReactNode;
}

const ROUTE_TITLES: Record<string, string> = {
  '/patient/dashboard': 'My Health Portal',
  '/appointments/book': 'Book Appointment',
  '/billing': 'Billing & Prescriptions',
  '/doctor/dashboard': 'Schedule & Queue',
  '/doctor/patients': 'My Patients',
  '/doctor/prescriptions': 'Issued Prescriptions',
  '/doctor/availability': 'Availability & Slots',
  '/settings': 'Account Settings',
  '/admin/dashboard': 'Clinic Overview',
};

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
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

  const portalName =
    currentUser?.role === 'DOCTOR'
      ? 'Physician Workbench'
      : currentUser?.role === 'ADMIN'
        ? 'Admin Console'
        : 'Patient Health Portal';

  const currentPageLabel = ROUTE_TITLES[location.pathname] ?? 'Dashboard';

  const handleLogout = () => {
    const wasAdmin = currentUser?.role === 'ADMIN';
    logout();
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  const isPatient = currentUser?.role === 'PATIENT';
  const isDoctor = currentUser?.role === 'DOCTOR';
  const showBottomTabBar = isPatient || isDoctor;

  const isFindDoctorsActive =
    isPatient && location.pathname === '/patient/dashboard' && location.hash === '#find-doctors';

  const handleMobileFindDoctors = () => {
    if (location.pathname === '/patient/dashboard') {
      navigate('/patient/dashboard#find-doctors');
      document.getElementById('find-doctors')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate('/patient/dashboard#find-doctors');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Full-height continuous Sidebar */}
      <Sidebar
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Right Main Column: Slim Contextual Utility Bar + Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          {/* Left: Mobile drawer button + Contextual Breadcrumb */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="font-semibold text-[#475569] hidden sm:inline">{portalName}</span>
              <span className="text-[#CBD5E1] hidden sm:inline">/</span>
              <span className="font-bold text-[#0F172A] truncate">{currentPageLabel}</span>
            </div>
          </div>

          {/* Right: Session Pill & Compact User Profile Menu */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[11px] font-semibold text-[#059669]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Encrypted Care Session</span>
            </div>

            {currentUser && (
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0F4C81] text-[11px] font-bold text-white">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="hidden sm:block text-left leading-tight pr-1">
                    <p className="text-xs font-bold text-[#0F172A]">{currentUser.name}</p>
                    <p className="text-[10px] font-semibold text-[#0F4C81]">{currentUser.role}</p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                      <p className="text-xs font-bold text-[#0F172A]">{currentUser.name}</p>
                      <p className="text-[11px] text-[#475569] truncate">{currentUser.email}</p>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <Link
                        to="/settings"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                      >
                        <Settings className="h-3.5 w-3.5 text-[#0F4C81]" />
                        <span>Account Settings</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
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
        </header>

        <main className={`flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 ${showBottomTabBar ? 'pb-24 lg:pb-6' : ''}`}>
          {children}
        </main>

        <footer
          className={`border-t border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8 py-3.5 no-print ${
            showBottomTabBar ? 'mb-16 lg:mb-0' : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#475569]">
            <div className="flex items-center gap-2 font-medium text-[#0F172A]">
              <ShieldCheck className="h-4 w-4 text-[#059669]" />
              <span>LankaCare Smart Clinic Portal • Encrypted Clinical Session</span>
            </div>
            <p>Support Desk: +94 11 269 9110 • care@lankacare.lk</p>
          </div>
        </footer>
      </div>

      {/* Industry-Standard Mobile Bottom Navigation Bar (Patient & Doctor Portals) */}
      {isPatient && (
        <nav
          aria-label="Mobile Patient Navigation"
          className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md shadow-[0_-4px_12px_rgba(15,23,42,0.06)] no-print"
        >
          <div className="grid grid-cols-4 h-16">
            <NavLink
              to="/patient/dashboard"
              end
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                  isActive && !isFindDoctorsActive ? 'text-[#0F4C81]' : 'text-[#64748B]',
                ].join(' ')
              }
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Portal</span>
            </NavLink>

            <button
              type="button"
              onClick={handleMobileFindDoctors}
              className={[
                'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                isFindDoctorsActive ? 'text-[#0F4C81]' : 'text-[#64748B]',
              ].join(' ')}
            >
              <Search className="h-5 w-5" />
              <span>Doctors</span>
            </button>

            <NavLink
              to="/appointments/book"
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                  isActive ? 'text-[#0F4C81]' : 'text-[#64748B]',
                ].join(' ')
              }
            >
              <CalendarPlus className="h-5 w-5" />
              <span>Book</span>
            </NavLink>

            <NavLink
              to="/billing"
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                  isActive ? 'text-[#0F4C81]' : 'text-[#64748B]',
                ].join(' ')
              }
            >
              <CreditCard className="h-5 w-5" />
              <span>Billing</span>
            </NavLink>
          </div>
        </nav>
      )}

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
