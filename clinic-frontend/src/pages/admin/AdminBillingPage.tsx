import { CheckCircle2, CreditCard, DollarSign, Receipt } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FeeTierBadge, PaymentStatusBadge } from '../../components/appointments/StatusBadge';
import { InvoiceModal } from '../../components/billing/InvoiceModal';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Table, type TableColumn } from '../../components/common/Table';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { BillingRecord, PaymentStatus } from '../../types/clinic';
import { formatCurrency, formatDateTime, formatPaymentMethod } from '../../utils/formatters';

export function AdminBillingPage() {
  const { currentUser } = useAuth();
  const { billings, payInvoice } = useClinic();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentStatus>('ALL');
  const [activeInvoice, setActiveInvoice] = useState<BillingRecord | null>(null);

  const summary = useMemo(() => {
    const paid = billings.filter((b) => b.paymentStatus === 'PAID');
    const unpaid = billings.filter((b) => b.paymentStatus !== 'PAID');
    return {
      collected: paid.reduce((s, b) => s + b.totalAmount, 0),
      outstanding: unpaid.reduce((s, b) => s + b.totalAmount, 0),
      paidCount: paid.length,
      totalCount: billings.length,
    };
  }, [billings]);

  const filteredBillings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return billings.filter((b) => {
      const matchesStatus = statusFilter === 'ALL' || b.paymentStatus === statusFilter;
      const matchesQuery =
        !q ||
        b.invoiceNumber.toLowerCase().includes(q) ||
        b.patientName.toLowerCase().includes(q) ||
        b.doctorName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [billings, statusFilter, searchQuery]);

  const columns: TableColumn<BillingRecord>[] = [
    {
      key: 'invoice',
      header: 'Invoice #',
      render: (bill) => (
        <div>
          <p className="font-bold font-mono text-xs text-[#0F172A]">{bill.invoiceNumber}</p>
          <p className="text-xs text-[#475569]">Appt #{bill.appointmentId}</p>
        </div>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (bill) => <span className="font-semibold text-[#0F172A]">{bill.patientName}</span>,
    },
    {
      key: 'doctor',
      header: 'Provider & Tier',
      render: (bill) => (
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#0F172A]">{bill.doctorName}</p>
          <FeeTierBadge tier={bill.feeTier} />
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Total',
      render: (bill) => (
        <span className="font-extrabold text-[#0F172A]">{formatCurrency(bill.totalAmount)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status & Method',
      render: (bill) => (
        <div className="space-y-1">
          <PaymentStatusBadge status={bill.paymentStatus} />
          <p className="text-[11px] text-[#475569]">
            {bill.paymentMethod ? formatPaymentMethod(bill.paymentMethod) : `Issued ${formatDateTime(bill.issuedAt)}`}
          </p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (bill) => (
        <Button
          size="sm"
          variant={bill.paymentStatus === 'PAID' ? 'outline' : 'primary'}
          leftIcon={<Receipt className="h-3.5 w-3.5" />}
          onClick={() => setActiveInvoice(bill)}
        >
          {bill.paymentStatus === 'PAID' ? 'Receipt' : 'Collect Payment'}
        </Button>
      ),
    },
  ];

  return (
    <AdminLayout
      pageTitle="Billing & Revenue"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search invoice #, patient, or doctor..."
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Clinic Billing &amp; Revenue</h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Track collected payments, settle reception cash/card invoices, and inspect line items.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard
            label="Collected Revenue"
            value={formatCurrency(summary.collected)}
            sublabel={`${summary.paidCount} settled invoice(s)`}
            icon={<DollarSign className="h-5 w-5" />}
            tone="confirmed"
          />
          <KpiCard
            label="Pending Collection"
            value={formatCurrency(summary.outstanding)}
            sublabel="Awaiting settlement"
            icon={<CreditCard className="h-5 w-5" />}
            tone={summary.outstanding > 0 ? 'pending' : 'confirmed'}
          />
          <KpiCard
            label="Total Invoices"
            value={summary.totalCount}
            sublabel="Across all consultation tiers"
            icon={<CheckCircle2 className="h-5 w-5" />}
            tone="brand"
          />
        </div>

        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'PAID', 'UNPAID'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  statusFilter === status
                    ? 'bg-[#0F4C81] text-white'
                    : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]',
                ].join(' ')}
              >
                {status}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-[#475569]">
            {filteredBillings.length} invoice(s)
          </span>
        </Card>

        <Table
          columns={columns}
          data={filteredBillings}
          rowKey={(bill) => bill.id}
          emptyState={
            <EmptyState
              icon={<Receipt className="h-5 w-5" />}
              title="No matching invoices"
              description="Try adjusting your payment status filter or search query."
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

