import { CalendarDays, CalendarPlus, Receipt } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AppointmentStatusBadge,
  FeeTierBadge,
  PaymentStatusBadge,
} from '../../components/appointments/StatusBadge';
import { InvoiceModal } from '../../components/billing/InvoiceModal';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Table, type TableColumn } from '../../components/common/Table';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { Appointment, AppointmentStatus, BillingRecord } from '../../types/clinic';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function AdminAppointmentsPage() {
  const { currentUser } = useAuth();
  const { appointments, billings, updateAppointmentStatus, payInvoice } = useClinic();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AppointmentStatus>('ALL');
  const [activeInvoice, setActiveInvoice] = useState<BillingRecord | null>(null);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((apt) => {
      const matchesStatus = statusFilter === 'ALL' || apt.status === statusFilter;
      const matchesQuery =
        !q ||
        apt.patientName.toLowerCase().includes(q) ||
        apt.doctorName.toLowerCase().includes(q) ||
        apt.id.toLowerCase().includes(q) ||
        apt.reason.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [appointments, statusFilter, searchQuery]);

  const getBillingForAppointment = (appointmentId: string): BillingRecord | undefined =>
    billings.find((b) => b.appointmentId === appointmentId);

  const columns: TableColumn<Appointment>[] = [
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
      header: 'Physician & Tier',
      render: (apt) => (
        <div className="space-y-1">
          <p className="font-semibold text-[#0F172A]">{apt.doctorName}</p>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#475569]">{apt.specialization}</span>
            <FeeTierBadge tier={apt.feeTier} />
          </div>
        </div>
      ),
    },
    {
      key: 'datetime',
      header: 'Date & Slot',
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
      header: 'Billing',
      render: (apt) => {
        const bill = getBillingForAppointment(apt.id);
        if (!bill) return <span className="text-xs text-[#475569]">—</span>;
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
            {(apt.status === 'PENDING' || apt.status === 'CONFIRMED') && (
              <Button
                size="sm"
                variant="ghost"
                className="text-[#DC2626] hover:bg-[#FEF2F2]"
                onClick={() =>
                  updateAppointmentStatus(
                    apt.id,
                    'CANCELLED',
                    currentUser?.name ?? 'Admin',
                    'ADMIN',
                  )
                }
              >
                Cancel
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
      pageTitle="Appointments Queue"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search by patient, doctor, or appointment ID..."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F172A]">
              Clinic Appointments ({appointments.length})
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Review, confirm, or cancel patient visits and manage linked invoices.
            </p>
          </div>

          <Link to="/appointments/book">
            <Button variant="primary" leftIcon={<CalendarPlus className="h-4 w-4" />}>
              Book Walk-In / Phone Slot
            </Button>
          </Link>
        </div>

        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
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
          <span className="text-xs font-semibold text-[#475569]">
            {filteredAppointments.length} appointment(s)
          </span>
        </Card>

        <Table
          columns={columns}
          data={filteredAppointments}
          rowKey={(apt) => apt.id}
          emptyState={
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              title="No matching appointments"
              description="Adjust your status tab or search term to view other appointments."
            />
          }
        />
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
          payInvoice(billingId, method, currentUser?.name ?? 'Admin', 'ADMIN');
        }}
      />
    </AdminLayout>
  );
}

