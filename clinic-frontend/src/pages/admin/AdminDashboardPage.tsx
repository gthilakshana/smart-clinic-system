import {
  ArrowRight,
  CalendarDays,
  DollarSign,
  Printer,
  Receipt,
  Stethoscope,
  UserPlus,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AppointmentStatusBadge,
  FeeTierBadge,
  PaymentStatusBadge,
} from '../../components/appointments/StatusBadge';
import { InvoiceModal } from '../../components/billing/InvoiceModal';
import { Button } from '../../components/common/Button';
import { Card, CardHeader } from '../../components/common/Card';
import { DoctorAvatar } from '../../components/common/DoctorAvatar';
import { EmptyState } from '../../components/common/EmptyState';
import { Table, type TableColumn } from '../../components/common/Table';
import { ActivityFeed } from '../../components/dashboard/ActivityFeed';
import { AddDoctorModal } from '../../components/dashboard/AddDoctorModal';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic, type AddDoctorInput } from '../../context/ClinicContext';
import type { Appointment, BillingRecord } from '../../types/clinic';
import { formatCurrency, formatDate, TODAY_ISO_DATE } from '../../utils/formatters';

export function AdminDashboardPage() {
  const { users, currentUser, registerDoctorUser } = useAuth();
  const {
    doctors,
    appointments,
    billings,
    auditLogs,
    addDoctor,
    updateAppointmentStatus,
    payInvoice,
  } = useClinic();

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDoctorOpen, setIsAddDoctorOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<BillingRecord | null>(null);

  const totalPatients = useMemo(
    () => users.filter((u) => u.role === 'PATIENT').length,
    [users],
  );

  const todaysAppointments = useMemo(
    () => appointments.filter((a) => a.date === TODAY_ISO_DATE).length,
    [appointments],
  );

  const revenueStats = useMemo(() => {
    const paid = billings
      .filter((b) => b.paymentStatus === 'PAID')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const outstanding = billings
      .filter((b) => b.paymentStatus !== 'PAID')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    return { paid, outstanding };
  }, [billings]);

  const recentAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? appointments.filter(
          (a) =>
            a.patientName.toLowerCase().includes(q) ||
            a.doctorName.toLowerCase().includes(q) ||
            a.id.toLowerCase().includes(q) ||
            a.specialization.toLowerCase().includes(q),
        )
      : appointments;
    return list.slice(0, 6);
  }, [appointments, searchQuery]);

  const handleAddDoctor = (input: AddDoctorInput) => {
    const created = addDoctor(input, currentUser?.name ?? 'Clinic Admin');
    registerDoctorUser(created.name, created.email, created.id);
  };

  const getBillingForAppointment = (appointmentId: string): BillingRecord | undefined =>
    billings.find((b) => b.appointmentId === appointmentId);

  const appointmentColumns: TableColumn<Appointment>[] = [
    {
      key: 'patient',
      header: 'Patient',
      render: (apt) => (
        <div>
          <p className="font-bold text-[#0F172A]">{apt.patientName}</p>
          <p className="text-xs font-mono text-[#475569]">#{apt.id}</p>
        </div>
      ),
    },
    {
      key: 'doctor',
      header: 'Doctor & Tier',
      render: (apt) => (
        <div className="space-y-1">
          <p className="font-semibold text-[#0F172A]">{apt.doctorName}</p>
          <FeeTierBadge tier={apt.feeTier} />
        </div>
      ),
    },
    {
      key: 'datetime',
      header: 'Schedule',
      render: (apt) => (
        <div>
          <p className="font-medium text-[#0F172A]">{formatDate(apt.date)}</p>
          <p className="text-xs text-[#475569]">{apt.timeSlot}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Visit Status',
      render: (apt) => <AppointmentStatusBadge status={apt.status} />,
    },
    {
      key: 'billing',
      header: 'Payment',
      render: (apt) => {
        const bill = getBillingForAppointment(apt.id);
        if (!bill) {
          return <span className="text-xs text-[#475569]">{formatCurrency(apt.estimatedFee)}</span>;
        }
        return (
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#0F172A]">{formatCurrency(bill.totalAmount)}</p>
            <PaymentStatusBadge status={bill.paymentStatus} />
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (apt) => {
        const bill = getBillingForAppointment(apt.id);
        return (
          <div className="inline-flex items-center gap-1.5">
            {apt.status === 'PENDING' && (
              <Button
                size="sm"
                variant="success"
                onClick={() =>
                  updateAppointmentStatus(
                    apt.id,
                    'CONFIRMED',
                    currentUser?.name ?? 'Admin',
                    'ADMIN',
                  )
                }
              >
                Confirm
              </Button>
            )}
            {bill && (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Receipt className="h-3.5 w-3.5" />}
                onClick={() => setActiveInvoice(bill)}
              >
                Invoice
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <AdminLayout
      pageTitle="Clinic Operations Overview"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search appointments by patient, doctor, or ID..."
    >
      <div className="space-y-6">
        {/* Clean Enterprise Operations Page Header (keeps KPIs above the fold) */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Clinic Operations Overview
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Live clinic metrics, scheduling queue, revenue summary, and system audit events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#475569]">
              Today: {formatDate(TODAY_ISO_DATE)}
            </span>
            <Button
              variant="outline"
              size="md"
              leftIcon={<Printer className="h-4 w-4" />}
              onClick={() => window.print()}
            >
              Print Summary
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<UserPlus className="h-4 w-4" />}
              onClick={() => setIsAddDoctorOpen(true)}
            >
              Add New Doctor
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="Total Patients"
            value={totalPatients}
            sublabel="Registered patient profiles"
            icon={<Users className="h-5 w-5" />}
            tone="brand"
          />
          <KpiCard
            label="Active Doctors"
            value={doctors.length}
            sublabel={`${doctors.filter((d) => d.isAvailableToday).length} on duty today`}
            icon={<Stethoscope className="h-5 w-5" />}
            tone="confirmed"
          />
          <KpiCard
            label="Today's Appointments"
            value={todaysAppointments}
            sublabel={`${appointments.filter((a) => a.status === 'PENDING').length} awaiting approval`}
            icon={<CalendarDays className="h-5 w-5" />}
            tone="pending"
          />
          <KpiCard
            label="Collected Revenue"
            value={formatCurrency(revenueStats.paid)}
            sublabel={`${formatCurrency(revenueStats.outstanding)} pending collection`}
            icon={<DollarSign className="h-5 w-5" />}
            tone="confirmed"
          />
        </div>

        {/* Main Operations Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-6">
            <Card padding="none" className="overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E2E8F0]">
                <CardHeader
                  title="Recent Clinic Appointments"
                  subtitle="Latest scheduled visits across all departments"
                  action={
                    <Link to="/admin/appointments">
                      <Button
                        size="sm"
                        variant="outline"
                        rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                      >
                        Manage All ({appointments.length})
                      </Button>
                    </Link>
                  }
                />
              </div>

              <div className="p-4">
                <Table
                  columns={appointmentColumns}
                  data={recentAppointments}
                  rowKey={(apt) => apt.id}
                  emptyState={
                    <EmptyState
                      icon={<CalendarDays className="h-5 w-5" />}
                      title="No matching appointments"
                      description="Try clearing your search filter in the top bar."
                    />
                  }
                />
              </div>
            </Card>

            {/* Quick Physician Duty Snapshot */}
            <Card>
              <CardHeader
                title="On-Duty Physicians Snapshot"
                subtitle="Quick overview of active doctors & consultation tiers"
                action={
                  <Link to="/admin/doctors">
                    <Button
                      size="sm"
                      variant="ghost"
                      rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    >
                      Full Roster
                    </Button>
                  </Link>
                }
              />
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {doctors.slice(0, 3).map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <DoctorAvatar name={doc.name} avatarUrl={doc.avatarUrl} size="sm" />
                        <p className="text-sm font-bold text-[#0F172A] truncate">{doc.name}</p>
                      </div>
                      <FeeTierBadge tier={doc.feeTier} />
                    </div>
                    <p className="text-xs text-[#475569]">
                      {doc.specialization} • {doc.roomNumber}
                    </p>
                    <p className="text-xs font-bold text-[#0F4C81]">
                      {formatCurrency(doc.baseFee)} base • {doc.scheduleDays.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="xl:col-span-4 space-y-4">
            <ActivityFeed logs={auditLogs} limit={8} />
            <div className="text-right">
              <Link
                to="/admin/audit-logs"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0F4C81] hover:underline"
              >
                <span>Open Full Audit Trail</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <AddDoctorModal
        isOpen={isAddDoctorOpen}
        onClose={() => setIsAddDoctorOpen(false)}
        onAddDoctor={handleAddDoctor}
      />

      <InvoiceModal
        billing={
          activeInvoice
            ? billings.find((b) => b.id === activeInvoice.id) ?? activeInvoice
            : null
        }
        isOpen={activeInvoice !== null}
        onClose={() => setActiveInvoice(null)}
        onPay={(billingId, method) => {
          payInvoice(billingId, method, currentUser?.name ?? 'Admin', 'ADMIN');
        }}
      />
    </AdminLayout>
  );
}
