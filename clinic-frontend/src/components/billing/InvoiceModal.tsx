import { CheckCircle2, Printer, Receipt } from 'lucide-react';
import { useState } from 'react';
import type { BillingRecord, PaymentMethod } from '../../types/clinic';
import { formatCurrency, formatDateTime, formatPaymentMethod } from '../../utils/formatters';
import { FeeTierBadge, PaymentStatusBadge } from '../appointments/StatusBadge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { PaymentMethodSelector } from './PaymentMethodSelector';

interface InvoiceModalProps {
  billing: BillingRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onPay?: (billingId: string, method: PaymentMethod) => void;
  canPay?: boolean;
}

export function InvoiceModal({
  billing,
  isOpen,
  onClose,
  onPay,
  canPay = true,
}: InvoiceModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('CARD');
  const [cardLastFour, setCardLastFour] = useState('4242');
  const [bankRef, setBankRef] = useState('TXN-884210');

  if (!billing) return null;

  const isPaid = billing.paymentStatus === 'PAID';

  const handleConfirmPayment = () => {
    if (!onPay) return;
    onPay(billing.id, selectedMethod);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Invoice ${billing.invoiceNumber}`}
      subtitle={`Issued ${formatDateTime(billing.issuedAt)} • Appointment #${billing.appointmentId}`}
      maxWidth="xl"
      footer={
        <>
          <Button
            variant="outline"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={() => window.print()}
          >
            Print Receipt
          </Button>
          {!isPaid && canPay && onPay ? (
            <Button
              variant="success"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleConfirmPayment}
            >
              Complete Payment ({formatCurrency(billing.totalAmount)})
            </Button>
          ) : (
            <Button variant="primary" onClick={onClose}>
              Done
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C81]/10 text-[#0F4C81]">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">{billing.patientName}</p>
              <p className="text-xs text-[#475569]">
                {billing.doctorName} • {billing.specialization}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <FeeTierBadge tier={billing.feeTier} />
            <PaymentStatusBadge status={billing.paymentStatus} />
          </div>
        </div>

        {/* Line Items */}
        <div className="rounded-xl border border-[#E2E8F0] overflow-hidden">
          <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#E2E8F0] text-xs font-bold uppercase tracking-wider text-[#475569]">
            Itemized Charges
          </div>
          <div className="divide-y divide-[#E2E8F0] text-sm">
            <div className="flex justify-between px-4 py-3">
              <span className="text-[#475569]">
                {billing.feeTier} Consultation Fee ({billing.doctorName})
              </span>
              <span className="font-semibold text-[#0F172A]">
                {formatCurrency(billing.consultationFee)}
              </span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-[#475569]">Clinic Facility &amp; Electronic Record Charge</span>
              <span className="font-semibold text-[#0F172A]">
                {formatCurrency(billing.serviceCharge)}
              </span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-[#475569]">Diagnostics / Lab Work</span>
              <span className="font-semibold text-[#0F172A]">
                {formatCurrency(billing.labFee)}
              </span>
            </div>
            <div className="flex justify-between items-center px-4 py-3.5 bg-[#F8FAFC]">
              <span className="font-bold text-[#0F172A]">Total Amount</span>
              <span className="text-lg font-extrabold text-[#0F4C81]">
                {formatCurrency(billing.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {isPaid ? (
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-[#059669] shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-[#059669]">Payment Confirmed</p>
              <p className="text-[#0F172A] mt-0.5">
                Paid via <span className="font-semibold">{formatPaymentMethod(billing.paymentMethod)}</span>
                {billing.paidAt ? ` on ${formatDateTime(billing.paidAt)}` : ''}.
              </p>
            </div>
          </div>
        ) : (
          canPay &&
          onPay && (
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                Select Payment Method
              </p>
              <PaymentMethodSelector
                selected={selectedMethod}
                onChange={setSelectedMethod}
              />

              {selectedMethod === 'CARD' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Mock Card Ending In
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={cardLastFour}
                      onChange={(e) => setCardLastFour(e.target.value)}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      defaultValue={billing.patientName}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]"
                    />
                  </div>
                </div>
              )}

              {selectedMethod === 'BANK_TRANSFER' && (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Transfer Reference Number
                  </label>
                  <input
                    type="text"
                    value={bankRef}
                    onChange={(e) => setBankRef(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>
              )}

              {selectedMethod === 'CASH' && (
                <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]">
                  Simulated reception desk cash receipt: clicking &ldquo;Complete Payment&rdquo; marks
                  this invoice as settled in clinic records.
                </div>
              )}
            </div>
          )
        )}
      </div>
    </Modal>
  );
}

