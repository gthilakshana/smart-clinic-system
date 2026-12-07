import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  History,
  Search,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppointmentCard } from '../../components/appointments/AppointmentCard';
import { AppointmentStatusBadge, FeeTierBadge } from '../../components/appointments/StatusBadge';
import { InvoiceModal } from '../../components/billing/InvoiceModal';
import { PrescriptionModal } from '../../components/billing/PrescriptionModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { ConsultationModal } from '../../components/dashboard/ConsultationModal';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { PatientHistoryModal } from '../../components/dashboard/PatientHistoryModal';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { Appointment, AppointmentStatus, BillingRecord, Prescription } from '../../types/clinic';
import { formatDate, TODAY_ISO_DATE } from '../../utils/formatters';

type DateScope = 'ALL' | 'TODAY' | 'UPCOMING' | 'PAST';

export function DoctorDashboardPage() {
  const { currentUser } = useAuth();
  const {
    doctors,
    appointments,
    prescriptions,
    billings,
    updateAppointmentStatus,
    completeConsultation,
  } = useClinic();

  const [statusFilter, setStatusFilter] = useState<'ALL' | AppointmentStatus>('ALL');
  const [dateScope, setDateScope] = useState<DateScope>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [consultTarget, setConsultTarget] = useState<Appointment | null>(null);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [selectedBilling, setSelectedBilling] = useState<BillingRecord | null>(null);
  const [historyPatient, setHistoryPatient] = useState<{
    patientId: string;
    patientName: string;
    patientPhone?: string;
  } | null>(null);

  const activeDoctor = useMemo(
    () =>
      doctors.find((d) => d.id === currentUser?.doctorId) ??
      doctors.find((d) => d.email.toLowerCase() === currentUser?.email.toLowerCase()) ??
      doctors[0],
    [doctors, currentUser],
  );

  const assignedAppointments = useMemo(
    () => appointments.filter((a) => a.doctorId === activeDoctor?.id),
    [appointments, activeDoctor],
  );

  const nextPatient = useMemo(
    () =>
      assignedAppointments.find((a) => a.status === 'CONFIRMED' && a.date >= TODAY_ISO_DATE) ??
      assignedAppointments.find((a) => a.status === 'CONFIRMED') ??
      assignedAppointments.find((a) => a.status === 'PENDING') ??
      null,
    [assignedAppointments],
  );

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignedAppointments.filter((a) => {
      const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
      const matchesDate =
        dateScope === 'ALL'
          ? true
          : dateScope === 'TODAY'
            ? a.date === TODAY_ISO_DATE
            : dateScope === 'UPCOMING'
              ? a.date >= TODAY_ISO_DATE
              : a.date < TODAY_ISO_DATE;
      const matchesQuery =
        !q ||
        a.patientName.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.reason.toLowerCase().includes(q);
      return matchesStatus && matchesDate && matchesQuery;
    });
  }, [assignedAppointments, statusFilter, dateScope, searchQuery]);

  const counts = useMemo(
    () => ({
      total: assignedAppointments.length,
      pending: assignedAppointments.filter((a) => a.status === 'PENDING').length,
      confirmed: assignedAppointments.filter((a) => a.status === 'CONFIRMED').length,
      completed: assignedAppointments.filter((a) => a.status === 'COMPLETED').length,
    }),
    [assignedAppointments],
  );

  const handleViewPrescription = (appointmentId: string) => {
    const rx = prescriptions.find((p) => p.appointmentId === appointmentId);
    if (rx) setSelectedPrescription(rx);
  };

  const handleViewInvoice = (appointmentId: string) => {
    const bill = billings.find((b) => b.appointmentId === appointmentId);
    if (bill) setSelectedBilling(bill);
  };

  const historyAppointments = useMemo(
    () =>
      historyPatient
        ? appointments.filter((a) => a.patientId === historyPatient.patientId)
        : [],
    [appointments, historyPatient],
  );

  const historyPrescriptions = useMemo(
    () =>
      historyPatient
        ? prescriptions.filter((rx) => rx.patientId === historyPatient.patientId)
        : [],
    [prescriptions, historyPatient],
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Physician Workbench
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              {activeDoctor?.name ?? currentUser?.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-sm text-[#475569]">
              <span>{activeDoctor?.specialization}</span>
              <span>•</span>
              <span>{activeDoctor?.roomNumber}</span>
              {activeDoctor && <FeeTierBadge tier={activeDoctor.feeTier} />}
              {activeDoctor && (
                <Badge tone={activeDoctor.isAvailableToday ? 'confirmed' : 'neutral'} dot>
                  {activeDoctor.isAvailableToday ? 'On Duty Today' : 'Off Duty'}
                </Badge>
              )}
            </div>
          </div>

          <Link to="/doctor/availability">
            <Button variant="outline" leftIcon={<CalendarClock className="h-4 w-4" />}>
              Manage Availability &amp; Slots
            </Button>
          </Link>
        </div>

        {/* Next Patient Spotlight Banner */}
        {nextPatient && (
          <Card className="border-[#BFDBFE] bg-[#EFF6FF]/75 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F4C81] text-white">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                    Next Patient in Queue
                  </span>
                  <AppointmentStatusBadge status={nextPatient.status} />
                  <span className="text-xs font-mono text-[#475569]">#{nextPatient.id}</span>
                </div>
                <p className="text-base font-bold text-[#0F172A] mt-0.5">
                  {nextPatient.patientName} • {formatDate(nextPatient.date)} at {nextPatient.timeSlot}
                </p>
                <p className="text-xs text-[#475569] mt-0.5">
                  <span className="font-semibold text-[#0F172A]">Reason:</span> {nextPatient.reason}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                leftIcon={<History className="h-3.5 w-3.5" />}
                onClick={() =>
                  setHistoryPatient({
                    patientId: nextPatient.patientId,
                    patientName: nextPatient.patientName,
                    patientPhone: nextPatient.patientPhone,
                  })
                }
              >
                Patient History
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => setConsultTarget(nextPatient)}
              >
                Start Consult &amp; Bill
              </Button>
            </div>
          </Card>
        )}

        {/* Doctor KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label="Assigned Visits"
            value={counts.total}
            sublabel="Total in your queue"
            icon={<Stethoscope className="h-5 w-5" />}
            tone="brand"
          />
          <KpiCard
            label="Awaiting Approval"
            value={counts.pending}
            sublabel="Pending confirmation"
            icon={<Clock className="h-5 w-5" />}
            tone="pending"
          />
          <KpiCard
            label="Confirmed Queue"
            value={counts.confirmed}
            sublabel="Ready for consultation"
            icon={<CalendarCheck className="h-5 w-5" />}
            tone="confirmed"
          />
          <KpiCard
            label="Completed Visits"
            value={counts.completed}
            sublabel="With issued prescriptions"
            icon={<CheckCircle2 className="h-5 w-5" />}
            tone="confirmed"
          />
        </div>

        {/* Search + Date Scope + Status Filter Bar */}
        <Card padding="sm" className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-[#0F4C81]" />
              <span className="text-sm font-bold text-[#0F172A]">
                Assigned Patient Appointments ({filteredAppointments.length})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search className="h-3.5 w-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search patient, #id, or reason..."
                  aria-label="Search assigned patient appointments"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-3 py-1.5 text-xs text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div className="flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
                {(['ALL', 'TODAY', 'UPCOMING', 'PAST'] as const).map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => setDateScope(scope)}
                    className={[
                      'rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors',
                      dateScope === scope
                        ? 'bg-white text-[#0F4C81] shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]',
                    ].join(' ')}
                  >
                    {scope}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E2E8F0]">
            {(['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  statusFilter === st
                    ? 'bg-[#0F4C81] text-white'
                    : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]',
                ].join(' ')}
              >
                {st}
              </button>
            ))}
          </div>
        </Card>

        {/* Appointment Cards */}
        {filteredAppointments.length === 0 ? (
          <EmptyState
            icon={<Stethoscope className="h-6 w-6" />}
            title="No appointments match these filters"
            description="Adjust your search query, date scope, or status filter above."
          />
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((apt) => {
              const hasRx = prescriptions.some((rx) => rx.appointmentId === apt.id);
              return (
                <AppointmentCard
                  key={apt.id}
                  appointment={apt}
                  showPatientName
                  hasPrescription={hasRx}
                  onConfirm={(id) =>
                    updateAppointmentStatus(
                      id,
                      'CONFIRMED',
                      activeDoctor?.name ?? currentUser?.name ?? 'Doctor',
                      'DOCTOR',
                    )
                  }
                  onCancel={(id) =>
                    updateAppointmentStatus(
                      id,
                      'CANCELLED',
                      activeDoctor?.name ?? currentUser?.name ?? 'Doctor',
                      'DOCTOR',
                    )
                  }
                  onOpenConsultation={(target) => setConsultTarget(target)}
                  onViewHistory={(target) =>
                    setHistoryPatient({
                      patientId: target.patientId,
                      patientName: target.patientName,
                      patientPhone: target.patientPhone,
                    })
                  }
                  onViewPrescription={handleViewPrescription}
                  onViewInvoice={handleViewInvoice}
                />
              );
            })}
          </div>
        )}
      </div>

      <ConsultationModal
        appointment={consultTarget}
        isOpen={consultTarget !== null}
        onClose={() => setConsultTarget(null)}
        onComplete={(payload) =>
          completeConsultation({
            ...payload,
            actorName: activeDoctor?.name ?? currentUser?.name ?? 'Doctor',
          })
        }
      />

      <PatientHistoryModal
        patientName={historyPatient?.patientName ?? ''}
        patientPhone={historyPatient?.patientPhone}
        appointments={historyAppointments}
        prescriptions={historyPrescriptions}
        isOpen={historyPatient !== null}
        onClose={() => setHistoryPatient(null)}
      />

      <PrescriptionModal
        prescription={selectedPrescription}
        isOpen={selectedPrescription !== null}
        onClose={() => setSelectedPrescription(null)}
      />

      <InvoiceModal
        billing={selectedBilling}
        isOpen={selectedBilling !== null}
        onClose={() => setSelectedBilling(null)}
        canPay={false}
      />
    </DashboardLayout>
  );
}
