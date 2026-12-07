import {
  Bell,
  Building2,
  CheckCircle2,
  Laptop,
  Lock,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { PatientLayout } from '../../components/layout/PatientLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { NotificationPreferences } from '../../types/clinic';
import { FEE_TIER_CONFIG } from '../../utils/feeCalculator';
import { formatCurrency, getInitials } from '../../utils/formatters';

type SettingsTab = 'profile' | 'security' | 'notifications' | 'clinic';

function SettingsShell({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();
  if (currentUser?.role === 'ADMIN') {
    return <AdminLayout pageTitle="Account & Clinic Settings">{children}</AdminLayout>;
  }
  if (currentUser?.role === 'PATIENT') {
    return <PatientLayout>{children}</PatientLayout>;
  }
  return <DashboardLayout>{children}</DashboardLayout>;
}

export function AccountSettingsPage() {
  const { currentUser, updateProfile, changePassword } = useAuth();
  const { doctors, clinicConfig, updateDoctorProfile, updateClinicConfig, logEvent } = useClinic();

  const isPatient = currentUser?.role === 'PATIENT';
  const isDoctor = currentUser?.role === 'DOCTOR';
  const isAdmin = currentUser?.role === 'ADMIN';

  const activeDoctor = useMemo(
    () =>
      isDoctor
        ? doctors.find((d) => d.id === currentUser?.doctorId) ??
          doctors.find((d) => d.email.toLowerCase() === currentUser?.email.toLowerCase())
        : undefined,
    [isDoctor, doctors, currentUser],
  );

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [savedMessage, setSavedMessage] = useState('');

  // Profile State
  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [age, setAge] = useState(String(currentUser?.age ?? 30));
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>(
    currentUser?.gender ?? 'Male',
  );
  const [bloodGroup, setBloodGroup] = useState(currentUser?.bloodGroup ?? 'O+');
  const [allergies, setAllergies] = useState(currentUser?.allergies ?? 'None Reported');
  const [emergencyContact, setEmergencyContact] = useState(
    currentUser?.emergencyContact ?? '',
  );

  // Doctor Profile Fields
  const [qualification, setQualification] = useState(activeDoctor?.qualification ?? '');
  const [roomNumber, setRoomNumber] = useState(activeDoctor?.roomNumber ?? '');
  const [experienceYears, setExperienceYears] = useState(
    String(activeDoctor?.experienceYears ?? 8),
  );
  const [bio, setBio] = useState(activeDoctor?.bio ?? '');

  // Security State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    currentUser?.twoFactorEnabled ?? false,
  );
  const [otherSessionsSignedOut, setOtherSessionsSignedOut] = useState(false);

  // Notification State
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(
    currentUser?.notificationPrefs ?? {
      appointmentRemindersEmail: true,
      appointmentRemindersSms: true,
      clinicalOrAuditAlerts: true,
    },
  );

  // Admin Clinic Config State
  const [clinicName, setClinicName] = useState(clinicConfig.clinicName);
  const [triagePhone, setTriagePhone] = useState(clinicConfig.triagePhone);
  const [supportEmail, setSupportEmail] = useState(clinicConfig.supportEmail);
  const [address, setAddress] = useState(clinicConfig.address);
  const [weekdayHours, setWeekdayHours] = useState(clinicConfig.weekdayHours);
  const [weekendHours, setWeekendHours] = useState(clinicConfig.weekendHours);

  const flashSuccess = (message: string) => {
    setSavedMessage(message);
    window.setTimeout(() => {
      setSavedMessage('');
    }, 3500);
  };

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault();
    if (!currentUser) return;

    const parsedAge = Number.parseInt(age, 10);
    updateProfile({
      name,
      phone,
      ...(isPatient
        ? {
            age: Number.isNaN(parsedAge) ? currentUser.age : parsedAge,
            gender,
            bloodGroup,
            allergies: allergies.trim() || 'None Reported',
            emergencyContact: emergencyContact.trim(),
          }
        : {}),
    });

    if (isDoctor && activeDoctor) {
      updateDoctorProfile(
        activeDoctor.id,
        {
          name: name.trim() || activeDoctor.name,
          qualification: qualification.trim() || activeDoctor.qualification,
          roomNumber: roomNumber.trim() || activeDoctor.roomNumber,
          experienceYears: Number.parseInt(experienceYears, 10) || activeDoctor.experienceYears,
          bio: bio.trim() || activeDoctor.bio,
        },
        name || currentUser.name,
      );
    }

    logEvent({
      category: 'STATUS_CHANGED',
      title: 'Account Profile Updated',
      description: `${name || currentUser.name} updated account profile & contact settings.`,
      actorName: name || currentUser.name,
      actorRole: currentUser.role,
      severity: 'info',
    });

    flashSuccess('Profile details updated and synced across your portal.');
  };

  const passwordStrength = useMemo(() => {
    if (!newPassword) return { label: '', tone: 'neutral' as const };
    if (newPassword.length < 8) return { label: 'Weak (min 8 chars)', tone: 'cancelled' as const };
    const hasMixed = /[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword);
    if (hasMixed && newPassword.length >= 10) {
      return { label: 'Strong Password', tone: 'confirmed' as const };
    }
    return { label: 'Fair Strength', tone: 'pending' as const };
  }, [newPassword]);

  const handleChangePassword = (event: FormEvent) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    const result = changePassword(currentPassword, newPassword);
    if (!result.success) {
      setPasswordError(result.error ?? 'Could not update password.');
      return;
    }

    setPasswordError('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    flashSuccess('Password updated securely for this account.');
  };

  const handleToggleTwoFactor = () => {
    const next = !twoFactorEnabled;
    setTwoFactorEnabled(next);
    updateProfile({ twoFactorEnabled: next });
    flashSuccess(`Two-Factor Authentication ${next ? 'enabled' : 'disabled'}.`);
  };

  const handleSaveNotifications = (event: FormEvent) => {
    event.preventDefault();
    updateProfile({ notificationPrefs: notifPrefs });
    flashSuccess('Notification preferences saved.');
  };

  const handleSaveClinicConfig = (event: FormEvent) => {
    event.preventDefault();
    updateClinicConfig(
      {
        clinicName,
        triagePhone,
        supportEmail,
        address,
        weekdayHours,
        weekendHours,
      },
      currentUser?.name ?? 'Admin',
    );
    flashSuccess('Clinic configuration saved to operations state.');
  };

  const TABS: { id: SettingsTab; label: string; icon: typeof UserRound; visible: boolean }[] = [
    { id: 'profile', label: 'Profile & Details', icon: UserRound, visible: true },
    { id: 'security', label: 'Security & 2FA', icon: ShieldCheck, visible: true },
    { id: 'notifications', label: 'Notifications', icon: Bell, visible: true },
    { id: 'clinic', label: 'Clinic Configuration', icon: Building2, visible: isAdmin },
  ];

  return (
    <SettingsShell>
      <div className="space-y-6 max-w-5xl">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
            Preferences &amp; Security
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Account Settings
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Manage your personal profile, clinical information, password security, and alerts.
          </p>
        </div>

        {savedMessage && (
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 flex items-center gap-2.5 text-sm font-semibold text-[#059669]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{savedMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Settings Tab Rail (Horizontal scroll on mobile, vertical rail on desktop) */}
          <Card
            padding="sm"
            className="md:col-span-4 lg:col-span-3 flex md:flex-col overflow-x-auto md:overflow-visible gap-1.5 md:gap-0 md:space-y-1"
          >
            {TABS.filter((t) => t.visible).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={[
                    'shrink-0 md:w-full flex items-center gap-2.5 md:gap-3 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors text-left whitespace-nowrap',
                    active
                      ? 'bg-[#0F4C81] text-white shadow-sm'
                      : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]',
                  ].join(' ')}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </Card>

          {/* Right Settings Content Panel */}
          <div className="md:col-span-8 lg:col-span-9 space-y-6">
            {activeTab === 'profile' && (
              <Card padding="lg">
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  {/* Avatar & Identity Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F4C81] text-lg font-extrabold text-white shadow-sm">
                        {getInitials(name || currentUser?.name || 'MC')}
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-[#0F172A]">
                          {name || currentUser?.name}
                        </h2>
                        <p className="text-xs text-[#475569]">{currentUser?.email}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <Badge tone="brand">{currentUser?.role}</Badge>
                          <Badge tone="confirmed" dot>
                            Verified Account
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Common Identity Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="set-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="set-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="set-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="set-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Patient Medical Profile Fields */}
                  {isPatient && (
                    <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                        Patient Health Profile
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label
                            htmlFor="set-age"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Age
                          </label>
                          <input
                            id="set-age"
                            type="number"
                            min={1}
                            max={120}
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="set-gender"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Gender
                          </label>
                          <select
                            id="set-gender"
                            value={gender}
                            onChange={(e) =>
                              setGender(e.target.value as 'Male' | 'Female' | 'Other')
                            }
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="set-blood"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Blood Group
                          </label>
                          <select
                            id="set-blood"
                            value={bloodGroup}
                            onChange={(e) => setBloodGroup(e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                          >
                            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Not set'].map(
                              (bg) => (
                                <option key={bg} value={bg}>
                                  {bg}
                                </option>
                              ),
                            )}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="set-allergies"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Known Allergies
                          </label>
                          <input
                            id="set-allergies"
                            type="text"
                            value={allergies}
                            onChange={(e) => setAllergies(e.target.value)}
                            placeholder="e.g., Penicillin, Peanuts, or None Reported"
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="set-emergency"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Emergency Contact
                          </label>
                          <input
                            id="set-emergency"
                            type="text"
                            value={emergencyContact}
                            onChange={(e) => setEmergencyContact(e.target.value)}
                            placeholder="Name • Phone Number"
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Doctor Clinical Profile Fields */}
                  {isDoctor && activeDoctor && (
                    <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                        Physician Directory Details
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="set-qual"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Qualification &amp; Credentials
                          </label>
                          <input
                            id="set-qual"
                            type="text"
                            value={qualification}
                            onChange={(e) => setQualification(e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="set-room"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Clinic Suite / Room
                          </label>
                          <input
                            id="set-room"
                            type="text"
                            value={roomNumber}
                            onChange={(e) => setRoomNumber(e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label
                            htmlFor="set-exp"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Years of Experience
                          </label>
                          <input
                            id="set-exp"
                            type="number"
                            min={1}
                            max={60}
                            value={experienceYears}
                            onChange={(e) => setExperienceYears(e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="set-bio"
                            className="block text-xs font-semibold text-[#475569] mb-1"
                          >
                            Public Clinical Bio
                          </label>
                          <textarea
                            id="set-bio"
                            rows={2}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-2 border-t border-[#E2E8F0]">
                    <Button type="submit" variant="primary">
                      Save Profile Changes
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <Card padding="lg">
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-[#0F4C81]" />
                      <h2 className="text-base font-bold text-[#0F172A]">Change Password</h2>
                    </div>

                    <div>
                      <label
                        htmlFor="sec-cur"
                        className="block text-xs font-semibold text-[#475569] mb-1"
                      >
                        Current Password
                      </label>
                      <input
                        id="sec-cur"
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor="sec-new"
                            className="text-xs font-semibold text-[#475569]"
                          >
                            New Password
                          </label>
                          {passwordStrength.label && (
                            <Badge tone={passwordStrength.tone} className="text-[10px]">
                              {passwordStrength.label}
                            </Badge>
                          )}
                        </div>
                        <input
                          id="sec-new"
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="sec-conf"
                          className="block text-xs font-semibold text-[#475569] mb-1"
                        >
                          Confirm New Password
                        </label>
                        <input
                          id="sec-conf"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A]"
                        />
                      </div>
                    </div>

                    {passwordError && (
                      <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-semibold text-[#DC2626]">
                        {passwordError}
                      </div>
                    )}

                    <div className="flex justify-end">
                      <Button type="submit" variant="primary">
                        Update Password
                      </Button>
                    </div>
                  </form>
                </Card>

                <Card className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#0F172A]">
                        Two-Factor Authentication (2FA)
                      </h3>
                      <Badge tone={twoFactorEnabled ? 'confirmed' : 'neutral'} dot>
                        {twoFactorEnabled ? 'Enabled' : 'Off'}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#475569] mt-1">
                      Require a one-time verification code via SMS or Authenticator app at sign-in.
                    </p>
                  </div>
                  <Button
                    variant={twoFactorEnabled ? 'outline' : 'success'}
                    size="sm"
                    onClick={handleToggleTwoFactor}
                  >
                    {twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                  </Button>
                </Card>

                <Card className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Laptop className="h-4 w-4 text-[#0F4C81]" />
                      <h3 className="text-sm font-bold text-[#0F172A]">Active Sessions</h3>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[#DC2626]"
                      disabled={otherSessionsSignedOut}
                      onClick={() => {
                        setOtherSessionsSignedOut(true);
                        flashSuccess('All other browser sessions have been signed out.');
                      }}
                    >
                      {otherSessionsSignedOut
                        ? 'Other Sessions Revoked'
                        : 'Sign Out Other Sessions'}
                    </Button>
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        Current Browser Session • macOS Web Portal
                      </p>
                      <p className="text-[#475569] mt-0.5">
                        Role: {currentUser?.role} • Encrypted TLS Session
                      </p>
                    </div>
                    <Badge tone="confirmed" dot>
                      Active Now
                    </Badge>
                  </div>
                </Card>
              </div>
            )}

            {activeTab === 'notifications' && (
              <Card padding="lg">
                <form onSubmit={handleSaveNotifications} className="space-y-5">
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A]">
                      Notification &amp; Care Alerts
                    </h2>
                    <p className="text-xs text-[#475569] mt-0.5">
                      Choose how you receive scheduling updates and clinical alerts.
                    </p>
                  </div>

                  <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0]">
                    <label className="flex items-center justify-between gap-4 p-4 cursor-pointer">
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          Email Appointment Reminders
                        </p>
                        <p className="text-xs text-[#475569]">
                          Receive confirmation receipts and 24-hour visit reminders via email.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifPrefs.appointmentRemindersEmail}
                        onChange={(e) =>
                          setNotifPrefs((prev) => ({
                            ...prev,
                            appointmentRemindersEmail: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#0F4C81]"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-4 p-4 cursor-pointer">
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          SMS Schedule Alerts
                        </p>
                        <p className="text-xs text-[#475569]">
                          Instant text alerts when an appointment is confirmed or rescheduled.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifPrefs.appointmentRemindersSms}
                        onChange={(e) =>
                          setNotifPrefs((prev) => ({
                            ...prev,
                            appointmentRemindersSms: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#0F4C81]"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-4 p-4 cursor-pointer">
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          {isAdmin
                            ? 'Audit Trail & Daily Revenue Digest'
                            : isDoctor
                              ? 'New Booking & Cancellation Queue Alerts'
                              : 'Digital Prescription & Invoice Ready Alerts'}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {isAdmin
                            ? 'Alerts for high-priority system events and pending invoice settlements.'
                            : isDoctor
                              ? 'Notify immediately when patients book or cancel a slot in your queue.'
                              : 'Get notified as soon as your digital prescription or receipt is ready.'}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifPrefs.clinicalOrAuditAlerts}
                        onChange={(e) =>
                          setNotifPrefs((prev) => ({
                            ...prev,
                            clinicalOrAuditAlerts: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#0F4C81]"
                      />
                    </label>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" variant="primary">
                      Save Notification Preferences
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {activeTab === 'clinic' && isAdmin && (
              <div className="space-y-6">
                <Card padding="lg">
                  <form onSubmit={handleSaveClinicConfig} className="space-y-5">
                    <div>
                      <h2 className="text-base font-bold text-[#0F172A]">
                        Clinic Facility &amp; Contact Settings
                      </h2>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Configure clinic identity, triage desk contact, and operating hours.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#475569] mb-1">
                          Clinic Display Name
                        </label>
                        <input
                          type="text"
                          value={clinicName}
                          onChange={(e) => setClinicName(e.target.value)}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#475569] mb-1">
                          24/7 Triage Hotline
                        </label>
                        <input
                          type="text"
                          value={triagePhone}
                          onChange={(e) => setTriagePhone(e.target.value)}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#475569] mb-1">
                          Support Email
                        </label>
                        <input
                          type="email"
                          value={supportEmail}
                          onChange={(e) => setSupportEmail(e.target.value)}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#475569] mb-1">
                          Plaza Address
                        </label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#475569] mb-1">
                          Weekday Hours
                        </label>
                        <input
                          type="text"
                          value={weekdayHours}
                          onChange={(e) => setWeekdayHours(e.target.value)}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#475569] mb-1">
                          Weekend Hours
                        </label>
                        <input
                          type="text"
                          value={weekendHours}
                          onChange={(e) => setWeekendHours(e.target.value)}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" variant="primary">
                        Save Clinic Configuration
                      </Button>
                    </div>
                  </form>
                </Card>

                <Card padding="lg" className="space-y-3">
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    Active Consultation Fee Schedule
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(['Standard', 'Specialist', 'Emergency'] as const).map((tier) => {
                      const cfg = FEE_TIER_CONFIG[tier];
                      return (
                        <div
                          key={tier}
                          className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                        >
                          <p className="text-xs font-bold text-[#0F4C81]">{tier} Tier</p>
                          <p className="text-lg font-extrabold text-[#0F172A] mt-1">
                            {formatCurrency(cfg.baseFee)}
                          </p>
                          <p className="text-[11px] text-[#475569] mt-0.5">
                            + {formatCurrency(cfg.serviceCharge)} facility fee
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </SettingsShell>
  );
}

