import { Calendar, Clock, FileText, History, Receipt, Stethoscope } from 'lucide-react';
import type { Appointment } from '../../types/clinic';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { AppointmentStatusBadge, FeeTierBadge } from './StatusBadge';

interface AppointmentCardProps {
  appointment: Appointment;
  showPatientName?: boolean;
  hasPrescription?: boolean;
  onViewPrescription?: (appointmentId: string) => void;
  onViewInvoice?: (appointmentId: string) => void;
  onCancel?: (appointmentId: string) => void;
  onConfirm?: (appointmentId: string) => void;
  onOpenConsultation?: (appointment: Appointment) => void;
  onViewHistory?: (appointment: Appointment) => void;
}

export function AppointmentCard({
  appointment,
  showPatientName = false,
  hasPrescription = false,
  onViewPrescription,
  onViewInvoice,
  onCancel,
  onConfirm,
  onOpenConsultation,
  onViewHistory,
}: AppointmentCardProps) {
  return (
    <Card className="hover:border-[#CBD5E1] transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <AppointmentStatusBadge status={appointment.status} />
            <FeeTierBadge tier={appointment.feeTier} />
            <span className="text-xs font-mono text-[#475569]">#{appointment.id}</span>
          </div>

          <div>
            <h4 className="text-base font-bold text-[#0F172A]">
              {showPatientName ? appointment.patientName : appointment.doctorName}
            </h4>
            <p className="text-sm text-[#475569] flex items-center gap-1.5 mt-0.5">
              <Stethoscope className="h-3.5 w-3.5 text-[#0F4C81]" />
              <span>
                {showPatientName
                  ? `${appointment.doctorName} • ${appointment.specialization}`
                  : appointment.specialization}
              </span>
            </p>
          </div>

          <p className="text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2">
            <span className="font-semibold text-[#475569]">Reason: </span>
            {appointment.reason}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#0F4C81]" />
              {formatDate(appointment.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#0F4C81]" />
              {appointment.timeSlot}
            </span>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#E2E8F0]">
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Est. Fee
            </p>
            <p className="text-lg font-extrabold text-[#0F172A]">
              {formatCurrency(appointment.estimatedFee)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {onConfirm && appointment.status === 'PENDING' && (
              <Button
                variant="success"
                size="sm"
                onClick={() => onConfirm(appointment.id)}
              >
                Confirm
              </Button>
            )}

            {onViewHistory && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<History className="h-3.5 w-3.5" />}
                onClick={() => onViewHistory(appointment)}
              >
                History
              </Button>
            )}

            {onOpenConsultation &&
              (appointment.status === 'CONFIRMED' || appointment.status === 'PENDING') && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onOpenConsultation(appointment)}
                >
                  Consult &amp; Bill
                </Button>
              )}

            {onViewPrescription && hasPrescription && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<FileText className="h-3.5 w-3.5" />}
                onClick={() => onViewPrescription(appointment.id)}
              >
                Prescription
              </Button>
            )}

            {onViewInvoice && appointment.status !== 'CANCELLED' && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Receipt className="h-3.5 w-3.5" />}
                onClick={() => onViewInvoice(appointment.id)}
              >
                Billing
              </Button>
            )}

            {onCancel &&
              (appointment.status === 'PENDING' || appointment.status === 'CONFIRMED') && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                  onClick={() => onCancel(appointment.id)}
                >
                  Cancel
                </Button>
              )}
          </div>
        </div>
      </div>
    </Card>
  );
}

