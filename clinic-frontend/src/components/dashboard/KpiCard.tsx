import type { ReactNode } from 'react';
import { Card } from '../common/Card';

type KpiTone = 'brand' | 'confirmed' | 'pending' | 'cancelled';

interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: ReactNode;
  tone?: KpiTone;
}

const ICON_TONE: Record<KpiTone, string> = {
  brand: 'bg-[#EFF6FF] text-[#0F4C81]',
  confirmed: 'bg-[#ECFDF5] text-[#059669]',
  pending: 'bg-[#FFFBEB] text-[#D97706]',
  cancelled: 'bg-[#FEF2F2] text-[#DC2626]',
};

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  tone = 'brand',
}: KpiCardProps) {
  return (
    <Card className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
          {label}
        </p>
        <p className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          {value}
        </p>
        {sublabel && (
          <p className="mt-1.5 text-xs font-medium text-[#475569] truncate">{sublabel}</p>
        )}
      </div>
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${ICON_TONE[tone]}`}
      >
        {icon}
      </div>
    </Card>
  );
}

