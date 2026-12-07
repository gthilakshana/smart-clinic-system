import { CreditCard, FileText, Pill, Receipt } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FeeTierBadge, PaymentStatusBadge } from '../../components/appointments/StatusBadge';
import { InvoiceModal } from '../../components/billing/InvoiceModal';
import { PrescriptionModal } from '../../components/billing/PrescriptionModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card, CardHeader } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Table, type TableColumn } from '../../components/common/Table';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { PatientLayout } from '../../components/layout/PatientLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { BillingRecord, Prescription } from '../../types/clinic';
import { formatCurrency, formatDate, formatPaymentMethod } from '../../utils/formatters';

export function BillingPage() {
  const { currentUser } = useAuth();
  const { billings, prescriptions, payInvoice } = useClinic();

  const [selectedInvoice, setSelectedInvoice] = useState<BillingRecord | null>(null);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

  const visibleBillings = useMemo(() => {
    if (currentUser?.role === 'ADMIN') return billings;
    return billings.filter((b) => b.patientId === currentUser?.id);
  }, [billings, currentUser]);

  const visiblePrescriptions = useMemo(() => {
    if (currentUser?.role === 'ADMIN') return prescriptions;
    return prescriptions.filter((rx) => rx.patientId === currentUser?.id);
  }, [prescriptions, currentUser]);

  const totalPaid = visibleBillings
    .filter((b) => b.paymentStatus === 'PAID')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const totalUnpaid = visibleBillings
    .filter((b) => b.paymentStatus !== 'PAID')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const billingColumns: TableColumn<BillingRecord>[] = [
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
      key: 'doctor',
      header: 'Provider & Tier',
      render: (bill) => (
        <div className="space-y-1">
          <p className="font-semibold text-[#0F172A]">{bill.doctorName}</p>
          <FeeTierBadge tier={bill.feeTier} />
        </div>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (bill) => <span className="font-medium text-[#0F172A]">{bill.patientName}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (bill) => (
        <span className="font-extrabold text-[#0F172A]">{formatCurrency(bill.totalAmount)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (bill) => (
        <div className="space-y-1">
          <PaymentStatusBadge status={bill.paymentStatus} />
          {bill.paymentMethod && (
            <p className="text-[11px] text-[#475569]">
              {formatPaymentMethod(bill.paymentMethod)}
            </p>
          )}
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
          onClick={() => setSelectedInvoice(bill)}
        >
          {bill.paymentStatus === 'PAID' ? 'View Receipt' : 'Pay Invoice'}
        </Button>
      ),
    },
  ];

  const content = (
    <>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
            Financial &amp; Clinical Records
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Billing, Payments &amp; Digital Prescriptions
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard
            label="Total Settled"
            value={formatCurrency(totalPaid)}
            sublabel="Confirmed payments"
            icon={<CreditCard className="h-5 w-5" />}
            tone="confirmed"
          />
          <KpiCard
            label="Outstanding Balance"
            value={formatCurrency(totalUnpaid)}
            sublabel="Awaiting payment method"
            icon={<Receipt className="h-5 w-5" />}
            tone={totalUnpaid > 0 ? 'pending' : 'confirmed'}
          />
          <KpiCard
            label="Issued Prescriptions"
            value={visiblePrescriptions.length}
            sublabel="Verified digital summaries"
            icon={<FileText className="h-5 w-5" />}
            tone="brand"
          />
        </div>

        {/* Invoices Table */}
        <Card padding="none" className="overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <CardHeader
              title="Invoices & Payment History"
              subtitle="Click Pay Invoice to choose Card, Cash, or Bank Transfer and settle your balance"
            />
          </div>
          <div className="p-4">
            <Table
              columns={billingColumns}
              data={visibleBillings}
              rowKey={(bill) => bill.id}
              emptyState={
                <EmptyState
                  icon={<Receipt className="h-5 w-5" />}
                  title="No invoices found"
                  description="Invoices are automatically generated whenever you book or complete a consultation."
                />
              }
            />
          </div>
        </Card>

        {/* Prescriptions Section */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              Digital Prescriptions &amp; Visit Summaries
            </h2>
            <p className="text-sm text-[#475569]">
              Open any completed consultation summary for medication dosages and print support.
            </p>
          </div>

          {visiblePrescriptions.length === 0 ? (
            <EmptyState
              icon={<Pill className="h-5 w-5" />}
              title="No prescriptions issued yet"
              description="Digital prescriptions appear here after your doctor completes a consultation."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visiblePrescriptions.map((rx) => (
                <Card key={rx.id} className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge tone="confirmed" dot>
                          {formatDate(rx.visitDate)}
                        </Badge>
                        <h3 className="text-base font-bold text-[#0F172A] mt-2">
                          {rx.diagnosis}
                        </h3>
                        <p className="text-xs text-[#475569] mt-0.5">
                          {rx.doctorName} • {rx.specialization} • Patient: {rx.patientName}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {rx.medications.map((med, i) => (
                        <Badge key={`${med.name}-${i}`} tone="brand">
                          <Pill className="h-3 w-3" />
                          {med.name} {med.dosage}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                    <span className="text-xs font-mono text-[#475569]">Rx #{rx.id}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<FileText className="h-3.5 w-3.5" />}
                      onClick={() => setSelectedPrescription(rx)}
                    >
                      Open &amp; Print Rx
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>

      <InvoiceModal
        billing={
          selectedInvoice
            ? billings.find((b) => b.id === selectedInvoice.id) ?? selectedInvoice
            : null
        }
        isOpen={selectedInvoice !== null}
        onClose={() => setSelectedInvoice(null)}
        onPay={(billingId, method) => {
          payInvoice(
            billingId,
            method,
            currentUser?.name ?? 'User',
            currentUser?.role ?? 'PATIENT',
          );
        }}
      />

      <PrescriptionModal
        prescription={selectedPrescription}
        isOpen={selectedPrescription !== null}
        onClose={() => setSelectedPrescription(null)}
      />
    </>
  );

  if (currentUser?.role === 'ADMIN') {
    return <AdminLayout pageTitle="Billing & Prescriptions">{content}</AdminLayout>;
  }

  return <PatientLayout>{content}</PatientLayout>;
}

