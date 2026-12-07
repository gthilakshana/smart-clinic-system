import lankacareLogo from './lankacare-logo.png';

interface BrandLogoProps {
  className?: string;
  tone?: 'default' | 'light';
}

/**
 * Standalone unified horizontal LankaCare brand lockup (lotus + cross emblem & wordmark).
 * On dark navy backgrounds (tone="light"), wraps cleanly inside a crisp white surface pill
 * so the brand colors retain high contrast without needing separate HTML text.
 */
export function BrandLogo({ className = 'h-9', tone = 'default' }: BrandLogoProps) {
  if (tone === 'light') {
    return (
      <div className="inline-flex items-center rounded-xl bg-white px-3 py-1.5 shadow-sm ring-1 ring-white/20 shrink-0">
        <img
          src={lankacareLogo}
          alt="LankaCare Clinic"
          className={`${className} w-auto object-contain select-none`}
        />
      </div>
    );
  }

  return (
    <img
      src={lankacareLogo}
      alt="LankaCare Clinic"
      className={`${className} w-auto object-contain select-none shrink-0`}
    />
  );
}
