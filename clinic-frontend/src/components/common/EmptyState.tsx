import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F5F9] text-[#0F4C81] mb-3">
        {icon}
      </div>
      <h4 className="text-sm font-bold text-[#0F172A]">{title}</h4>
      <p className="text-sm text-[#475569] mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

