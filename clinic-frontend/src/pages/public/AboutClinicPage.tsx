import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import clinicLounge from '../../assets/clinic-lounge.jpg';
import diagnosticsLab from '../../assets/diagnostics-lab.jpg';
import medicalTeam from '../../assets/medical-team.jpg';
import pediatricsCare from '../../assets/pediatrics-care.jpg';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useClinic } from '../../context/ClinicContext';

const STANDARDS = [
  {
    icon: Clock,
    title: 'Zero Waiting Room Bottlenecks',
    description:
      'Digital pre-registration and real-time slot scheduling keep average patient check-in under 3 minutes.',
  },
  {
    icon: ShieldCheck,
    title: 'HIPAA-Aligned Digital Care',
    description:
      'Electronic prescriptions, diagnostic summaries, and billing invoices are stored securely in one unified portal.',
  },
  {
    icon: HeartPulse,
    title: 'Upfront Fee Transparency',
    description:
      'Standard, Specialist, and Emergency tiers display clear pricing estimates before you confirm any booking.',
  },
  {
    icon: Award,
    title: 'Board-Certified Specialists',
    description:
      'Every attending physician brings years of clinical experience across internal medicine, cardiology, pediatrics, and urgent triage.',
  },
];

export function AboutClinicPage() {
  const { doctors, clinicConfig } = useClinic();

  return (
    <PublicLayout>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#0B2545] text-white border-b border-[#163863]">
        <img
          src={medicalTeam}
          alt="LankaCare physicians in sunlit clinic atrium"
          className="absolute inset-0 h-full w-full object-cover object-top opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071A33]/95 via-[#0B2545]/82 to-[#0B2545]/50" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-18 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C81] border border-white/20 px-3.5 py-1 text-xs font-bold text-white">
            <Users className="h-3.5 w-3.5 text-[#34D399]" />
            About {clinicConfig.clinicName}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight max-w-3xl">
            Designed Around Patient Trust, Clinical Speed &amp; Digital Clarity
          </h1>
          <p className="text-sm sm:text-base text-[#E2E8F0] max-w-2xl leading-relaxed">
            {clinicConfig.clinicName} brings primary care, specialist consultations, on-site
            diagnostics, and digital prescriptions into a calm, modern outpatient center.
          </p>
        </div>
      </section>

      {/* Split Story + Facility Image */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
            Our Care Philosophy
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Healthcare That Respects Your Time and Budget
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Traditional clinics force patients to navigate disconnected phone lines, paper forms,
            and unclear medical bills. LankaCare replaces that friction with an integrated digital
            portal—connecting patients, attending doctors, and clinic operations seamlessly.
          </p>

          <ul className="space-y-2.5 text-sm text-[#0F172A]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              <span>{doctors.length} active physicians across core &amp; specialist care</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              <span>Same-day primary care &amp; &lt; 15 min urgent triage intake</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              <span>Instant digital prescriptions &amp; itemized Card/Cash/Bank invoices</span>
            </li>
          </ul>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/doctors">
              <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Meet Our Medical Team
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" leftIcon={<MapPin className="h-4 w-4" />}>
                Visit &amp; Hours
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] shadow-lg">
            <img
              src={clinicLounge}
              alt="LankaCare daylight waiting lounge and reception"
              className="h-80 sm:h-96 w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Core Clinical Standards */}
      <section className="border-y border-[#E2E8F0] bg-white py-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Why Families Choose LankaCare
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
              Clinical Excellence in Every Detail
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STANDARDS.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="bg-[#F8FAFC]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C81] text-white mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">{title}</h3>
                <p className="text-sm text-[#475569] mt-2 leading-relaxed">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Facility & Care Gallery */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
            Inside Our Clinic
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
            Modern Suites, Diagnostics &amp; Family Spaces
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card padding="none" className="overflow-hidden">
            <img
              src={clinicLounge}
              alt="Daylight Reception & Lounge"
              className="h-52 w-full object-cover"
            />
            <div className="p-4">
              <h3 className="text-sm font-bold text-[#0F172A]">Daylight Reception &amp; Lounge</h3>
              <p className="text-xs text-[#475569] mt-1">
                Calm, sunlit waiting area at {clinicConfig.address}.
              </p>
            </div>
          </Card>

          <Card padding="none" className="overflow-hidden">
            <img
              src={diagnosticsLab}
              alt="On-Site Diagnostics & Lab"
              className="h-52 w-full object-cover"
            />
            <div className="p-4">
              <h3 className="text-sm font-bold text-[#0F172A]">On-Site Preventive Lab</h3>
              <p className="text-xs text-[#475569] mt-1">
                Automated blood, lipid, and rapid point-of-care screenings.
              </p>
            </div>
          </Card>

          <Card padding="none" className="overflow-hidden">
            <img
              src={pediatricsCare}
              alt="Family & Pediatric Suites"
              className="h-52 w-full object-cover"
            />
            <div className="p-4">
              <h3 className="text-sm font-bold text-[#0F172A]">Family &amp; Pediatric Suites</h3>
              <p className="text-xs text-[#475569] mt-1">
                Warm, kid-friendly consultation rooms built for comfort.
              </p>
            </div>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}

