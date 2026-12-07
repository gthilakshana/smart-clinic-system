import type { AppointmentStatus, ConsultationFeeTier, PaymentStatus } from '../../types/clinic';
import { formatAppointmentStatus, formatPaymentStatus } from '../../utils/formatters';
import { Badge, type BadgeTone } from '../common/Badge';

const APPOINTMENT_TONE: Record<AppointmentStatus, BadgeTone> = {
  CONFIRMED: 'confirmed',
  COMPLETED: 'confirmed',
  PENDING: 'pending',
  CANCELLED: 'cancelled',
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <Badge tone={APPOINTMENT_TONE[status]} dot>
      {formatAppointmentStatus(status)}
    </Badge>
  );
}

const PAYMENT_TONE: Record<PaymentStatus, BadgeTone> = {
  PAID: 'confirmed',
  PENDING_VERIFICATION: 'pending',
  UNPAID: 'cancelled',
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge tone={PAYMENT_TONE[status]} dot>
      {formatPaymentStatus(status)}
    </Badge>
  );
}

const TIER_TONE: Record<ConsultationFeeTier, BadgeTone> = {
  Standard: 'brand',
  Specialist: 'pending',
  Emergency: 'cancelled',
};

export function FeeTierBadge({ tier }: { tier: ConsultationFeeTier }) {
  return <Badge tone={TIER_TONE[tier]}>{tier}</Badge>;
}

