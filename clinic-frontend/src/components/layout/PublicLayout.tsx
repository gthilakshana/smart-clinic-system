import {
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  MapPin,
  PhoneCall,
  Send,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../../assets/clinicLogo';
import { useClinic } from '../../context/ClinicContext';
import { Navbar } from './Navbar';

interface PublicLayoutProps {
  children: ReactNode;
  navVariant?: 'public' | 'patient';
}

export function PublicLayout({ children, navVariant = 'public' }: PublicLayoutProps) {
  const { clinicConfig } = useClinic();
  const [alertEmail, setAlertEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    if (!alertEmail.trim()) return;
    setSubscribed(true);
    setAlertEmail('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <Navbar variant={navVariant} />
      <main className="flex-1">{children}</main>

      {/* Industry-Standard Deep Medical Navy Footer */}
      <footer className="mt-auto bg-[#0B2545] text-white border-t border-[#163863]">
        {/* Trust & Accreditation Strip */}
        <div className="border-b border-[#163863] bg-[#0F3159]">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-[#E2E8F0]">
            <div className="flex items-center gap-2.5 font-semibold">
              <ShieldCheck className="h-4 w-4 text-[#34D399] shrink-0" />
              <span>HIPAA-Aligned Digital Medical Records</span>
            </div>
            <div className="flex items-center gap-2.5 font-semibold">
              <Stethoscope className="h-4 w-4 text-[#60A5FA] shrink-0" />
              <span>Board-Certified Attending Specialists</span>
            </div>
            <div className="flex items-center gap-2.5 font-semibold">
              <Lock className="h-4 w-4 text-[#34D399] shrink-0" />
              <span>256-Bit Encrypted Patient &amp; Billing Portal</span>
            </div>
            <div className="flex items-center gap-2.5 font-semibold">
              <PhoneCall className="h-4 w-4 text-[#FCA5A5] shrink-0" />
              <span>24/7 Urgent Care &amp; Nurse Triage</span>
            </div>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Brand & Urgent Triage (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <Link to="/" className="inline-block">
                <BrandLogo tone="light" className="h-9" />
              </Link>

              <p className="text-xs text-[#CBD5E1] leading-relaxed max-w-sm">
                Delivering accessible primary care, specialist diagnostics, upfront consultation
                pricing, and instant digital prescriptions for individuals and families.
              </p>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-md border border-[#1E3A5F] bg-[#071A33] px-2.5 py-1 text-[11px] font-semibold text-[#34D399]">
                  Accredited Outpatient Center
                </span>
                <span className="rounded-md border border-[#1E3A5F] bg-[#071A33] px-2.5 py-1 text-[11px] font-semibold text-[#60A5FA]">
                  Instant e-Rx Enabled
                </span>
              </div>

              <div className="rounded-xl border border-[#1E3A5F] bg-[#071A33] p-4 space-y-1.5 max-w-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                  24/7 Urgent Care &amp; Nurse Triage
                </p>
                <p className="text-sm font-extrabold text-white flex items-center gap-2">
                  <PhoneCall className="h-4 w-4 text-[#34D399]" />
                  {clinicConfig.triagePhone}
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  For life-threatening emergencies in Sri Lanka, please dial 1990 (Suwa Seriya) immediately.
                </p>
              </div>
            </div>

            {/* Specialties (2 cols) */}
            <div className="lg:col-span-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                Specialties
              </h4>
              <ul className="space-y-2.5 text-xs text-[#CBD5E1]">
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    General Medicine
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    Cardiology &amp; ECG
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    Pediatrics
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    Dermatology
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    Urgent &amp; Emergency Care
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    Preventive Diagnostics
                  </Link>
                </li>
              </ul>
            </div>

            {/* Patient Services (3 cols) */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                Patient Resources
              </h4>
              <ul className="space-y-2.5 text-xs text-[#CBD5E1]">
                <li>
                  <Link to="/doctors" className="hover:text-white transition-colors">
                    Browse Physicians &amp; Open Slots
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About LankaCare &amp; Facilities
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact &amp; Triage Support
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Patient &amp; Physician Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-white transition-colors">
                    New Patient Registration
                  </Link>
                </li>
              </ul>
            </div>

            {/* Clinic Hours, Location & Health Updates (3 cols) */}
            <div className="lg:col-span-3 space-y-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                  Clinic Hours &amp; Contact
                </h4>
                <ul className="space-y-2.5 text-xs text-[#CBD5E1]">
                  <li className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-[#60A5FA] shrink-0 mt-0.5" />
                    <span>{clinicConfig.address}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-[#60A5FA] shrink-0 mt-0.5" />
                    <span>
                      Mon – Fri: {clinicConfig.weekdayHours}
                      <br />
                      {clinicConfig.weekendHours}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#60A5FA] shrink-0" />
                    <span>{clinicConfig.supportEmail}</span>
                  </li>
                </ul>
              </div>

              {/* Preventive Health Alerts Signup */}
              <div className="rounded-xl border border-[#1E3A5F] bg-[#071A33] p-3.5 space-y-2">
                <p className="text-xs font-bold text-white">Clinic Health Advisories</p>
                <p className="text-[11px] text-[#94A3B8]">
                  Seasonal vaccination &amp; screening reminders.
                </p>
                {subscribed ? (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#34D399] pt-1">
                    <CheckCircle2 className="h-4 w-4" />
                    Subscribed to LankaCare health updates.
                  </p>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex gap-1.5 pt-1">
                    <input
                      type="email"
                      value={alertEmail}
                      onChange={(e) => setAlertEmail(e.target.value)}
                      placeholder="your@email.com"
                      aria-label="Email for clinic health advisories"
                      className="min-w-0 flex-1 rounded-lg border border-[#1E3A5F] bg-[#0B2545] px-2.5 py-1.5 text-xs text-white placeholder:text-[#64748B] focus:border-[#60A5FA] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-lg bg-[#059669] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#047857] transition-colors"
                      aria-label="Subscribe"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Compliance Bar */}
        <div className="bg-[#061428] border-t border-[#163863]">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#94A3B8]">
            <p>© 2026 LankaCare Smart Clinic &amp; Care Network (Sri Lanka). All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <a href="/#faq" className="hover:text-white transition-colors">
                Notice of Privacy Practices
              </a>
              <span>•</span>
              <a href="/#pricing" className="hover:text-white transition-colors">
                Good Faith Billing Policy
              </a>
              <span>•</span>
              <a href="/#faq" className="hover:text-white transition-colors">
                Patient Rights &amp; Accessibility
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
