import {
  CalendarClock,
  CalendarPlus,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  MapPin,
  PhoneCall,
  Search,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../assets/clinicLogo';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { Role } from '../../types/clinic';

interface SidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/admin/dashboard',
    label: 'Clinic Overview',
    icon: LayoutDashboard,
    roles: ['ADMIN'],
  },
  {
    to: '/doctor/dashboard',
    label: 'Schedule & Queue',
    icon: Stethoscope,
    roles: ['DOCTOR'],
  },
  {
    to: '/doctor/patients',
    label: 'My Patients',
    icon: Users,
    roles: ['DOCTOR'],
  },
  {
    to: '/doctor/prescriptions',
    label: 'Prescriptions',
    icon: FileText,
    roles: ['DOCTOR'],
  },
  {
    to: '/doctor/availability',
    label: 'Availability & Slots',
    icon: CalendarClock,
    roles: ['DOCTOR'],
  },
  {
    to: '/patient/dashboard',
    label: 'My Health Portal',
    icon: LayoutDashboard,
    roles: ['PATIENT'],
    end: true,
  },
  {
    to: '/appointments/book',
    label: 'Book Appointment',
    icon: CalendarPlus,
    roles: ['PATIENT', 'ADMIN'],
  },
  {
    to: '/billing',
    label: 'Billing & Prescriptions',
    icon: CreditCard,
    roles: ['PATIENT', 'ADMIN'],
  },
];

export function Sidebar({ isOpenMobile, onCloseMobile }: SidebarProps) {
  const { currentUser } = useAuth();
  const { doctors } = useClinic();
  const location = useLocation();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const isPatient = currentUser.role === 'PATIENT';
  const isDoctor = currentUser.role === 'DOCTOR';
  const isLightClinical = isDoctor || isPatient;
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(currentUser.role));

  const attendingDoctor = isDoctor
    ? doctors.find((d) => d.id === currentUser.doctorId) ??
      doctors.find((d) => d.email.toLowerCase() === currentUser.email.toLowerCase())
    : undefined;

  const roleBadge =
    currentUser.role === 'DOCTOR'
      ? 'Physician'
      : currentUser.role === 'ADMIN'
        ? 'Admin'
        : 'Patient';

  const isFindDoctorsActive =
    isPatient && location.pathname === '/patient/dashboard' && location.hash === '#find-doctors';

  const handleFindDoctorsClick = () => {
    onCloseMobile();
    if (location.pathname === '/patient/dashboard') {
      navigate('/patient/dashboard#find-doctors');
      document.getElementById('find-doctors')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate('/patient/dashboard#find-doctors');
  };

  const sidebarContent = (
    <div
      className={[
        'flex h-full flex-col overflow-hidden',
        isDoctor
          ? 'bg-white text-[#0F172A] border-r border-[#E2E8F0]'
          : isPatient
            ? 'bg-[#EEF4FA] text-[#0F172A] border-r border-[#CBD5E1]'
            : 'bg-[#0F4C81] text-white',
      ].join(' ')}
    >
      {/* Brand Header */}
      <div
        className={[
          'flex h-16 shrink-0 items-center justify-between px-4 border-b',
          isLightClinical ? 'border-[#E2E8F0] bg-white' : 'border-white/15',
        ].join(' ')}
      >
        <Link to="/" onClick={onCloseMobile} className="flex items-center min-w-0">
          <BrandLogo
            tone={isLightClinical ? 'default' : 'light'}
            className={isLightClinical ? 'h-8' : 'h-7'}
          />
        </Link>
        <span
          className={[
            'rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0',
            isDoctor
              ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
              : isPatient
                ? 'bg-[#EFF6FF] text-[#0F4C81]'
                : 'bg-white/15 text-white',
          ].join(' ')}
        >
          {roleBadge}
        </span>
      </div>

      {/* Scrollable Navigation Links */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div>
          <p
            className={[
              'px-3 mb-2 text-[10px] font-bold uppercase tracking-widest',
              isLightClinical ? 'text-[#64748B]' : 'text-[#BFDBFE]/80',
            ].join(' ')}
          >
            {isDoctor ? 'Clinical Workbench' : 'Care Workspace'}
          </p>
          <nav className="space-y-1">
            {visibleItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onCloseMobile}
                className={({ isActive }) => {
                  const effectivelyActive =
                    isActive && !(to === '/patient/dashboard' && isFindDoctorsActive);
                  if (isDoctor) {
                    return [
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all',
                      effectivelyActive
                        ? 'bg-[#EFF6FF] text-[#0F4C81] border border-[#BFDBFE] shadow-xs'
                        : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] border border-transparent',
                    ].join(' ');
                  }
                  if (isPatient) {
                    return [
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all',
                      effectivelyActive
                        ? 'bg-white text-[#0F4C81] shadow-sm border border-[#CBD5E1]/80'
                        : 'text-[#475569] hover:bg-white/70 hover:text-[#0F172A]',
                    ].join(' ');
                  }
                  return [
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all',
                    effectivelyActive
                      ? 'bg-white text-[#0F4C81] shadow-sm'
                      : 'text-[#E2E8F0] hover:bg-white/10 hover:text-white',
                  ].join(' ');
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}

            {isPatient && (
              <button
                type="button"
                onClick={handleFindDoctorsClick}
                className={[
                  'w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all text-left',
                  isFindDoctorsActive
                    ? 'bg-white text-[#0F4C81] shadow-sm border border-[#CBD5E1]/80'
                    : 'text-[#475569] hover:bg-white/70 hover:text-[#0F172A]',
                ].join(' ')}
              >
                <Search className="h-4 w-4 shrink-0" />
                <span>Find Doctors</span>
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Compact Fixed Bottom Clinical Duty Card / Care Desk & Public Home Link */}
      <div
        className={[
          'shrink-0 p-3 border-t space-y-1.5',
          isLightClinical ? 'border-[#E2E8F0] bg-[#F8FAFC]' : 'border-white/15',
        ].join(' ')}
      >
        {isDoctor && attendingDoctor ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0F172A]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    attendingDoctor.isAvailableToday ? 'bg-[#10B981]' : 'bg-[#94A3B8]'
                  }`}
                />
                {attendingDoctor.isAvailableToday ? 'On Duty Today' : 'Scheduled Shift'}
              </span>
              <Link
                to="/doctor/availability"
                onClick={onCloseMobile}
                className="text-[11px] font-semibold text-[#0F4C81] hover:underline"
              >
                Slots
              </Link>
            </div>
            <p className="text-[11px] text-[#475569] flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 text-[#0F4C81] shrink-0" />
              <span className="truncate">
                {attendingDoctor.specialization} • {attendingDoctor.roomNumber}
              </span>
            </p>
          </div>
        ) : (
          <div
            className={[
              'rounded-xl border p-2.5 space-y-1',
              isLightClinical
                ? 'border-[#CBD5E1] bg-white text-[#0F172A]'
                : 'border-white/15 bg-[#0A3760] text-white',
            ].join(' ')}
          >
            <div className="flex items-center gap-2 text-xs font-bold">
              <PhoneCall className="h-3.5 w-3.5 text-[#059669]" />
              <span>24/7 Care Desk</span>
            </div>
            <p
              className={[
                'text-[11px] leading-snug',
                isLightClinical ? 'text-[#475569]' : 'text-[#CBD5E1]',
              ].join(' ')}
            >
              Triage &amp; help: +94 11 269 9110
            </p>
          </div>
        )}

        <Link
          to="/"
          onClick={onCloseMobile}
          className={[
            'flex items-center justify-between rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
            isLightClinical
              ? 'text-[#475569] hover:bg-white hover:text-[#0F4C81]'
              : 'text-[#E2E8F0] hover:bg-white/10 hover:text-white',
          ].join(' ')}
        >
          <span>Clinic Public Home</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 no-print">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/55"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[82vw] h-full shadow-2xl flex flex-col">
            <button
              type="button"
              onClick={onCloseMobile}
              className={[
                'absolute right-3 top-3.5 z-20 rounded-lg p-1.5',
                isLightClinical
                  ? 'text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]'
                  : 'text-[#E2E8F0] hover:bg-white/15 hover:text-white',
              ].join(' ')}
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
