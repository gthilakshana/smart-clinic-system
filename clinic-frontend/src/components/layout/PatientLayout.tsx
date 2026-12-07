import type { ReactNode } from 'react';
import { PublicLayout } from './PublicLayout';

interface PatientLayoutProps {
  children: ReactNode;
}

/** Consumer-friendly top-navigation page shell (Header + Footer, no admin sidebar) for patients. */
export function PatientLayout({ children }: PatientLayoutProps) {
  return (
    <PublicLayout navVariant="patient">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {children}
      </div>
    </PublicLayout>
  );
}
