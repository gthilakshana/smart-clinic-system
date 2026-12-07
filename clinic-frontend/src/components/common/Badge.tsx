import type { ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'brand' | 'confirmed' | 'pending' | 'cancelled';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  brand: 'bg-[#EFF6FF] text-[#0F4C81] border-[#BFDBFE]',
  confirmed: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
  pending: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
  cancelled: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#64748B]',
  brand: 'bg-[#0F4C81]',
  confirmed: 'bg-[#059669]',
  pending: 'bg-[#D97706]',
  cancelled: 'bg-[#DC2626]',
};

export function Badge({ tone = 'neutral', children, dot = false, className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} />}
      {children}
    </span>
  );
}

