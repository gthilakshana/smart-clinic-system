import { Banknote, Building2, CreditCard } from 'lucide-react';
import type { PaymentMethod } from '../../types/clinic';

interface PaymentMethodSelectorProps {
  selected: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

const METHODS: {
  value: PaymentMethod;
  label: string;
  description: string;
  icon: typeof CreditCard;
}[] = [
  {
    value: 'CARD',
    label: 'Credit / Debit Card',
    description: 'Instant Visa, Mastercard, or Amex settlement',
    icon: CreditCard,
  },
  {
    value: 'CASH',
    label: 'Cash at Reception',
    description: 'Pay in person at the clinic front desk',
    icon: Banknote,
  },
  {
    value: 'BANK_TRANSFER',
    label: 'Bank Transfer',
    description: 'Direct ACH or instant bank payment reference',
    icon: Building2,
  },
];

export function PaymentMethodSelector({ selected, onChange }: PaymentMethodSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {METHODS.map(({ value, label, description, icon: Icon }) => {
        const active = selected === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={[
              'flex flex-col items-start text-left rounded-xl border p-3.5 transition-all',
              active
                ? 'border-[#0F4C81] bg-[#EFF6FF] ring-2 ring-[#0F4C81]/20'
                : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]',
            ].join(' ')}
          >
            <div
              className={[
                'flex h-8 w-8 items-center justify-center rounded-lg mb-2',
                active ? 'bg-[#0F4C81] text-white' : 'bg-[#F1F5F9] text-[#475569]',
              ].join(' ')}
            >
              <Icon className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold text-[#0F172A]">{label}</span>
            <span className="text-[11px] text-[#475569] mt-0.5 leading-snug">{description}</span>
          </button>
        );
      })}
    </div>
  );
}

