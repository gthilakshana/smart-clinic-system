import type { ConsultationFeeTier, FeeBreakdown } from '../types/clinic';

export const FEE_TIER_CONFIG: Record<
  ConsultationFeeTier,
  {
    label: string;
    baseFee: number;
    serviceCharge: number;
    description: string;
    badgeTone: 'brand' | 'pending' | 'cancelled';
  }
> = {
  Standard: {
    label: 'Standard Consultation',
    baseFee: 45,
    serviceCharge: 5,
    description: 'Routine checkups, general medicine & follow-up consultations',
    badgeTone: 'brand',
  },
  Specialist: {
    label: 'Specialist Consultation',
    baseFee: 95,
    serviceCharge: 10,
    description: 'Board-certified specialist evaluation & care planning',
    badgeTone: 'pending',
  },
  Emergency: {
    label: 'Emergency / Priority Care',
    baseFee: 160,
    serviceCharge: 15,
    description: 'Immediate triage, urgent care assessment & priority diagnostics',
    badgeTone: 'cancelled',
  },
};

export function calculateConsultationFee(
  tier: ConsultationFeeTier,
  labFee = 0,
  customBaseFee?: number,
): FeeBreakdown {
  const config = FEE_TIER_CONFIG[tier];
  const consultationFee = customBaseFee ?? config.baseFee;
  const serviceCharge = config.serviceCharge;
  const normalizedLabFee = Math.max(0, Number.isFinite(labFee) ? labFee : 0);

  return {
    tier,
    consultationFee,
    serviceCharge,
    labFee: normalizedLabFee,
    totalAmount: consultationFee + serviceCharge + normalizedLabFee,
  };
}

export function getEstimatedFeeByTier(tier: ConsultationFeeTier, customBaseFee?: number): number {
  const breakdown = calculateConsultationFee(tier, 0, customBaseFee);
  return breakdown.totalAmount;
}

