import {
  Activity,
  CalendarCheck,
  CalendarPlus,
  Clock,
  CreditCard,
  FileText,
  HeartPulse,
  MapPin,
  Pill,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppointmentCard } from '../../components/appointments/AppointmentCard';
import { AppointmentStatusBadge, FeeTierBadge } from '../../components/appointments/StatusBadge';
import { InvoiceModal } from '../../components/billing/InvoiceModal';
import { PrescriptionModal } from '../../components/billing/PrescriptionModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DoctorAvatar } from '../../components/common/DoctorAvatar';
import { EmptyState } from '../../components/common/EmptyState';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { PatientLayout } from '../../components/layout/PatientLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { BillingRecord, ConsultationFeeTier, Prescription } from '../../types/clinic';
import { formatCurrency, formatDate } from '../../utils/formatters';

type AppointmentTab = 'ALL' | 'UPCOMING' | 'COMPLETED' | 'CANCELLED';

export function PatientDashboardPage() {
  const { currentUser } = useAuth();
  const {
    doctors,
    appointments,
    billings,
    prescriptions,
    updateAppointmentStatus,
    payInvoice,
  } = useClinic();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#find-doctors') {
      document.getElementById('find-doctors')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  const [appointmentTab, setAppointmentTab] = useState<AppointmentTab>('ALL');
  const [doctorQuery, setDoctorQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'ALL' | ConsultationFeeTier>('ALL');
  const [activeInvoice, setActiveInvoice] = useState<BillingRecord | null>(null);
  const [activePrescription, setActivePrescription] = useState<Prescription | null>(null);

  const myAppointments = useMemo(
    () => appointments.filter((a) => a.patientId === currentUser?.id),
    [appointments, currentUser],
  );

  const filteredAppointments = useMemo(() => {
    switch (appointmentTab) {
      case 'UPCOMING':
        return myAppointments.filter((a) => a.status === 'PENDING' || a.status === 'CONFIRMED');
      case 'COMPLETED':
        return myAppointments.filter((a) => a.status === 'COMPLETED');
      case 'CANCELLED':
        return myAppointments.filter((a) => a.status === 'CANCELLED');
      default:
        return myAppointments;
    }
  }, [myAppointments, appointmentTab]);

  const myBillings = useMemo(
    () => billings.filter((b) => b.patientId === currentUser?.id),
    [billings, currentUser],
  );

  const myPrescriptions = useMemo(
    () => prescriptions.filter((rx) => rx.patientId === currentUser?.id),
    [prescriptions, currentUser],
  );

  const nextUpcomingVisit = useMemo(
    () =>
      myAppointments.find((a) => a.status === 'CONFIRMED') ??
      myAppointments.find((a) => a.status === 'PENDING') ??
      null,
    [myAppointments],
  );

  const activeMedications = useMemo(
    () =>
      myPrescriptions.flatMap((rx) =>
        rx.medications.map((med) => ({
          ...med,
          prescribedBy: rx.doctorName,
          prescription: rx,
        })),
      ),
    [myPrescriptions],
  );

  const upcomingCount = myAppointments.filter(
    (a) => a.status === 'PENDING' || a.status === 'CONFIRMED',
  ).length;

  const unpaidBalance = myBillings
    .filter((b) => b.paymentStatus !== 'PAID')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const filteredDoctors = useMemo(() => {
    const q = doctorQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesTier = tierFilter === 'ALL' || doc.feeTier === tierFilter;
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q);
      return matchesTier && matchesQuery;
    });
  }, [doctors, doctorQuery, tierFilter]);

  const handleOpenPrescription = (appointmentId: string) => {
    const rx = myPrescriptions.find((p) => p.appointmentId === appointmentId);
    if (rx) setActivePrescription(rx);
  };

  const handleOpenInvoice = (appointmentId: string) => {
    const bill = myBillings.find((b) => b.appointmentId === appointmentId);
    if (bill) setActiveInvoice(bill);
  };

  return (
    <PatientLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Personal Health Portal
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Welcome back, {currentUser?.name}
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Manage appointments, review medications, check vitals, and settle clinic invoices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/billing">
              <Button variant="outline" leftIcon={<CreditCard className="h-4 w-4" />}>
                Billing &amp; Prescriptions
              </Button>
            </Link>
            <Link to="/appointments/book">
              <Button variant="primary" leftIcon={<CalendarPlus className="h-4 w-4" />}>
                Book Appointment
              </Button>
            </Link>
          </div>
        </div>

        {/* Next Visit Spotlight Banner */}
        {nextUpcomingVisit && (
          <Card className="border-[#BFDBFE] bg-[#EFF6FF]/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F4C81] text-white">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                    Next Scheduled Visit
                  </span>
                  <AppointmentStatusBadge status={nextUpcomingVisit.status} />
                </div>
                <p className="text-base font-bold text-[#0F172A] mt-0.5">
                  {nextUpcomingVisit.doctorName} • {nextUpcomingVisit.specialization}
                </p>
                <p className="text-xs text-[#475569] mt-0.5">
                  {formatDate(nextUpcomingVisit.date)} at {nextUpcomingVisit.timeSlot} —{' '}
                  {nextUpcomingVisit.reason}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenInvoice(nextUpcomingVisit.id)}
              >
                View Invoice ({formatCurrency(nextUpcomingVisit.estimatedFee)})
              </Button>
            </div>
          </Card>
        )}

        {/* Patient KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label="Upcoming Visits"
            value={upcomingCount}
            sublabel="Pending & confirmed slots"
            icon={<CalendarCheck className="h-5 w-5" />}
            tone="brand"
          />
          <KpiCard
            label="Completed Visits"
            value={myAppointments.filter((a) => a.status === 'COMPLETED').length}
            sublabel="Full consultation history"
            icon={<Stethoscope className="h-5 w-5" />}
            tone="confirmed"
          />
          <KpiCard
            label="Active Prescriptions"
            value={myPrescriptions.length}
            sublabel={`${activeMedications.length} active medication(s)`}
            icon={<FileText className="h-5 w-5" />}
            tone="confirmed"
          />
          <KpiCard
            label="Balance Due"
            value={formatCurrency(unpaidBalance)}
            sublabel={unpaidBalance > 0 ? 'Unpaid clinic invoices' : 'All invoices settled'}
            icon={<CreditCard className="h-5 w-5" />}
            tone={unpaidBalance > 0 ? 'pending' : 'confirmed'}
          />
        </div>

        {/* Main 2-column Patient Workspace: Appointments + Health Profile/Meds */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: Appointments with Tabs */}
          <div className="xl:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  My Appointments ({myAppointments.length})
                </h2>
                <p className="text-xs text-[#475569]">
                  Track confirmations, view digital prescriptions, or settle invoices.
                </p>
              </div>

              <div className="w-full sm:w-auto flex flex-wrap gap-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-1">
                {(['ALL', 'UPCOMING', 'COMPLETED', 'CANCELLED'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setAppointmentTab(tab)}
                    className={[
                      'flex-1 sm:flex-initial rounded-md px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition-colors',
                      appointmentTab === tab
                        ? 'bg-[#0F4C81] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]',
                    ].join(' ')}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {filteredAppointments.length === 0 ? (
              <EmptyState
                icon={<CalendarPlus className="h-6 w-6" />}
                title={
                  myAppointments.length === 0
                    ? 'No appointments booked yet'
                    : 'No appointments in this tab'
                }
                description="Browse available doctors below or open the booking flow to schedule a new consultation."
                action={
                  <Link to="/appointments/book">
                    <Button variant="primary" leftIcon={<CalendarPlus className="h-4 w-4" />}>
                      Book an Appointment
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3.5">
                {filteredAppointments.map((apt) => {
                  const hasRx = myPrescriptions.some((rx) => rx.appointmentId === apt.id);
                  return (
                    <AppointmentCard
                      key={apt.id}
                      appointment={apt}
                      hasPrescription={hasRx}
                      onViewPrescription={handleOpenPrescription}
                      onViewInvoice={handleOpenInvoice}
                      onCancel={(id) =>
                        updateAppointmentStatus(
                          id,
                          'CANCELLED',
                          currentUser?.name ?? 'Patient',
                          'PATIENT',
                        )
                      }
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Right 4 cols: Patient Vitals, Active Medications & Preventive Care */}
          <div className="xl:col-span-4 space-y-5">
            {/* Patient Health Profile & Vitals */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HeartPulse className="h-4 w-4 text-[#0F4C81]" />
                  <h3 className="text-sm font-bold text-[#0F172A]">Health Profile &amp; Vitals</h3>
                </div>
                <Link to="/settings" className="text-xs font-bold text-[#0F4C81] hover:underline">
                  Edit Profile
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                  <p className="text-[#475569]">Age / Gender</p>
                  <p className="font-bold text-[#0F172A] mt-0.5">
                    {currentUser?.age ?? 32} yrs • {currentUser?.gender ?? 'Not set'}
                  </p>
                </div>
                <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                  <p className="text-[#475569]">Blood Group</p>
                  <p className="font-bold text-[#0F4C81] mt-0.5">
                    {currentUser?.bloodGroup || 'O+'}
                  </p>
                </div>
                <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                  <p className="text-[#475569]">Last Blood Pressure</p>
                  <p className="font-bold text-[#059669] mt-0.5">118 / 76 mmHg</p>
                </div>
                <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                  <p className="text-[#475569]">Known Allergies</p>
                  <p className="font-bold text-[#0F172A] mt-0.5 truncate">
                    {currentUser?.allergies || 'None Reported'}
                  </p>
                </div>
              </div>
            </Card>

            {/* Active Medications */}
            <Card className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pill className="h-4 w-4 text-[#0F4C81]" />
                  <h3 className="text-sm font-bold text-[#0F172A]">Active Medications</h3>
                </div>
                <Link to="/billing" className="text-xs font-bold text-[#0F4C81] hover:underline">
                  View All
                </Link>
              </div>

              {activeMedications.length === 0 ? (
                <p className="text-xs text-[#475569] leading-relaxed">
                  No active prescriptions on file yet. Digital prescriptions appear here after a
                  doctor completes your visit.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {activeMedications.map((med, idx) => (
                    <div
                      key={`${med.name}-${idx}`}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 flex items-start justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#0F172A]">
                          {med.name} ({med.dosage})
                        </p>
                        <p className="text-[11px] text-[#475569] mt-0.5">
                          {med.frequency} • {med.duration}
                        </p>
                        <p className="text-[11px] text-[#0F4C81] mt-1">By {med.prescribedBy}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setActivePrescription(med.prescription)}
                      >
                        Rx
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Preventive Care Reminder */}
            <Card className="bg-[#F8FAFC] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                <Activity className="h-4 w-4" />
                <span>Preventive Care Notice</span>
              </div>
              <p className="text-xs text-[#0F172A] font-semibold">
                Winter Wellness &amp; Lipid Panel Checkups Open
              </p>
              <p className="text-xs text-[#475569] leading-relaxed">
                Annual preventive screenings are available under the Standard consultation tier
                with morning fasting slots starting at 08:30 AM.
              </p>
              <div className="pt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#059669]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Instant digital lab summary included</span>
              </div>
            </Card>
          </div>
        </div>

        {/* Browse Available Doctors & Direct Slot Booking */}
        <section id="find-doctors" className="space-y-4 pt-2 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                Find Doctors &amp; Book Available Slots
              </h2>
              <p className="text-sm text-[#475569]">
                Click any open slot badge to jump directly into the booking confirmation page.
              </p>
            </div>

            <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="h-4 w-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={doctorQuery}
                  onChange={(e) => setDoctorQuery(e.target.value)}
                  placeholder="Search doctor or specialty..."
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 py-2 sm:py-1.5 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1">
                {(['ALL', 'Standard', 'Specialist', 'Emergency'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setTierFilter(tier)}
                    className={[
                      'flex-1 sm:flex-initial rounded-md px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition-colors',
                      tierFilter === tier
                        ? 'bg-[#0F4C81] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]',
                    ].join(' ')}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredDoctors.map((doctor) => (
              <Card key={doctor.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <DoctorAvatar name={doctor.name} avatarUrl={doctor.avatarUrl} size="md" />
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-[#0F172A] truncate">
                          {doctor.name}
                        </h3>
                        <p className="text-xs font-semibold text-[#0F4C81] truncate">
                          {doctor.specialization}
                        </p>
                      </div>
                    </div>
                    <FeeTierBadge tier={doctor.feeTier} />
                  </div>

                  <p className="text-xs text-[#475569] mt-1.5">{doctor.qualification}</p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs text-[#475569]">
                    <Badge tone={doctor.isAvailableToday ? 'confirmed' : 'neutral'} dot>
                      {doctor.isAvailableToday ? 'Available Today' : 'Next Scheduled Day'}
                    </Badge>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                      <Star className="h-3.5 w-3.5 text-[#D97706] fill-[#D97706]" />
                      {doctor.rating.toFixed(1)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#0F4C81]" />
                      {doctor.roomNumber}
                    </span>
                  </div>

                  <div className="mt-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] mb-1.5">
                      Quick Slot Select
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {doctor.availableSlots.slice(0, 3).map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() =>
                            navigate(
                              `/appointments/book?doctorId=${doctor.id}&slot=${encodeURIComponent(slot)}`,
                            )
                          }
                          className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-1 text-[11px] font-semibold text-[#0F4C81] hover:bg-[#0F4C81] hover:text-white transition-colors"
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-[#475569] flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {doctor.scheduleDays.join(', ')}
                    </p>
                    <p className="text-sm font-extrabold text-[#0F172A] mt-0.5">
                      {formatCurrency(doctor.baseFee)}{' '}
                      <span className="text-xs font-normal text-[#475569]">base fee</span>
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => navigate(`/appointments/book?doctorId=${doctor.id}`)}
                  >
                    Book Slot
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>

      <InvoiceModal
        billing={
          activeInvoice
            ? billings.find((b) => b.id === activeInvoice.id) ?? activeInvoice
            : null
        }
        isOpen={activeInvoice !== null}
        onClose={() => setActiveInvoice(null)}
        onPay={(billingId, method) => {
          payInvoice(billingId, method, currentUser?.name ?? 'Patient', 'PATIENT');
        }}
      />

      <PrescriptionModal
        prescription={activePrescription}
        isOpen={activePrescription !== null}
        onClose={() => setActivePrescription(null)}
      />
    </PatientLayout>
  );
}
