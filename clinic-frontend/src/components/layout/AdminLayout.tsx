import {
  Activity,
  Bell,
  CalendarDays,
  ChevronDown,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../assets/clinicLogo';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { formatDateTime } from '../../utils/formatters';

interface AdminLayoutProps {
  pageTitle: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children: ReactNode;
}

const OPERATIONS_NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/admin/doctors', label: 'Doctors & Roster', icon: Stethoscope },
  { to: '/admin/patients', label: 'Patients', icon: Users },
];

const GOVERNANCE_NAV = [
  { to: '/admin/billing', label: 'Billing & Revenue', icon: CreditCard },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: Activity },
  { to: '/admin/settings', label: 'Clinic Settings', icon: Settings },
];

export function AdminLayout({
  pageTitle,
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search patients, doctors, invoices...',
  children,
}: AdminLayoutProps) {
  const { currentUser, logout } = useAuth();
  const { auditLogs } = useClinic();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const handleGlobalSearchKey = (value: string) => {
    if (onSearchChange) {
      onSearchChange(value);
    }
  };

  const renderSidebarInner = () => (
    <div className="flex h-full flex-col justify-between bg-[#0B2545] text-white">
      <div>
        {/* Brand Header inside Sidebar (Enterprise AppShell standard) */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-[#163863]">
          <Link to="/admin/dashboard" className="flex items-center">
            <BrandLogo tone="light" className="h-7" />
          </Link>
          <span className="rounded-md bg-[#0F4C81] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Admin
          </span>
        </div>

        {/* Navigation Groups */}
        <div className="px-3 py-5 space-y-6">
          <div>
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">
              Operations
            </p>
            <nav className="space-y-1">
              {OPERATIONS_NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                      isActive
                        ? 'bg-[#0F4C81] text-white shadow-sm ring-1 ring-white/15'
                        : 'text-[#CBD5E1] hover:bg-[#163863]/70 hover:text-white',
                    ].join(' ')
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div>
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">
              Finance &amp; Governance
            </p>
            <nav className="space-y-1">
              {GOVERNANCE_NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                      isActive
                        ? 'bg-[#0F4C81] text-white shadow-sm ring-1 ring-white/15'
                        : 'text-[#CBD5E1] hover:bg-[#163863]/70 hover:text-white',
                    ].join(' ')
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom Sidebar Utility */}
      <div className="p-3 border-t border-[#163863] space-y-2.5">
        <div className="rounded-lg bg-[#071A33] border border-[#1E3A5F] px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#34D399]">
            <span className="h-2 w-2 rounded-full bg-[#34D399]" />
            <span>Clinic Operations Active</span>
          </div>
          <p className="text-[11px] text-[#94A3B8] mt-1">
            Audit trail logging enabled across all roles.
          </p>
        </div>

        <Link
          to="/"
          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-[#CBD5E1] hover:bg-[#163863]/70 hover:text-white transition-colors"
        >
          <span>View Public Clinic Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Desktop Full-Height Dark Navy Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 no-print">
        <div className="sticky top-0 h-screen">{renderSidebarInner()}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[82vw] h-full shadow-2xl flex flex-col">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3.5 z-20 rounded-lg p-1.5 text-[#CBD5E1] hover:bg-[#163863] hover:text-white"
              aria-label="Close admin sidebar"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarInner()}
          </div>
        </div>
      )}

      {/* Right Main Area: Slim 56px Utility Header + Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          {/* Left: Mobile Trigger + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-[#F8FAFC]"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="font-semibold text-[#475569] hidden sm:inline">Admin Console</span>
              <span className="text-[#CBD5E1] hidden sm:inline">/</span>
              <span className="font-bold text-[#0F172A] truncate">{pageTitle}</span>
            </div>
          </div>

          {/* Right: Search + Notifications + Profile Dropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {onSearchChange && (
              <div className="relative hidden md:block w-64 lg:w-72">
                <Search className="h-3.5 w-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery ?? ''}
                  onChange={(e) => handleGlobalSearchKey(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label="Search admin records"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-3 py-1.5 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                />
              </div>
            )}

            {/* Audit Log Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                aria-label="Recent audit notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0F4C81] px-1 text-[10px] font-bold text-white">
                  {Math.min(auditLogs.length, 9)}
                </span>
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                    <span className="text-xs font-bold text-[#0F172A]">Recent System Events</span>
                    <Link
                      to="/admin/audit-logs"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-bold text-[#0F4C81] hover:underline"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="divide-y divide-[#E2E8F0] max-h-72 overflow-y-auto">
                    {auditLogs.slice(0, 5).map((log) => (
                      <div key={log.id} className="px-4 py-2.5 hover:bg-[#F8FAFC]">
                        <p className="text-xs font-bold text-[#0F172A]">{log.title}</p>
                        <p className="text-[11px] text-[#475569] line-clamp-2 mt-0.5">
                          {log.description}
                        </p>
                        <p className="text-[10px] text-[#64748B] mt-1">
                          {formatDateTime(log.timestamp)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown Menu */}
            {currentUser && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0B2545] text-[11px] font-bold text-white">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="hidden sm:block text-left leading-tight pr-1">
                    <p className="text-xs font-bold text-[#0F172A]">{currentUser.name}</p>
                    <p className="text-[10px] font-semibold text-[#0F4C81]">Administrator</p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                      <p className="text-xs font-bold text-[#0F172A]">{currentUser.name}</p>
                      <p className="text-[11px] text-[#475569] truncate">{currentUser.email}</p>
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#0F4C81]">
                        <ShieldCheck className="h-3 w-3" />
                        ADMIN SESSION
                      </span>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <Link
                        to="/admin/settings"
                        onClick={() => setProfileOpen(false)}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                      >
                        <Settings className="h-3.5 w-3.5 text-[#0F4C81]" />
                        <span>Account &amp; Clinic Settings</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out to Admin Gateway</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        <footer className="border-t border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8 py-3.5 no-print">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#475569]">
            <span>LankaCare Operations Console • Role-Protected Administrative Workspace</span>
            <span className="font-mono text-[11px]">Gateway: /admin/login</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

