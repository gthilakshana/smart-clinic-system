import {
  Activity,
  ArrowRight,
  Baby,
  CheckCircle2,
  HeartPulse,
  Microscope,
  Sparkles,
  Stethoscope,
  Zap,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import bannerPrimaryCare from '../../assets/banner-primary-care.jpg';
import bannerSpecialistCare from '../../assets/banner-specialist-care.jpg';
import bannerUrgentDigital from '../../assets/banner-urgent-digital.jpg';
import diagnosticsLab from '../../assets/diagnostics-lab.jpg';
import pediatricsCare from '../../assets/pediatrics-care.jpg';
import { FeeTierBadge } from '../../components/appointments/StatusBadge';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { ConsultationFeeTier } from '../../types/clinic';
import { FEE_TIER_CONFIG } from '../../utils/feeCalculator';
import { formatCurrency } from '../../utils/formatters';

interface DepartmentDetail {
  id: string;
  name: string;
  tier: ConsultationFeeTier;
  waitTime: string;
  image: string;
  icon: typeof Stethoscope;
  summary: string;
  treatments: string[];
}

const DEPARTMENTS: DepartmentDetail[] = [
  {
    id: 'general-medicine',
    name: 'General Medicine',
    tier: 'Standard',
    waitTime: 'Same-day appointments',
    image: bannerPrimaryCare,
    icon: Stethoscope,
    summary:
      'Comprehensive primary care for adults and seniors, covering annual wellness physicals, chronic condition tracking, and acute illness visits.',
    treatments: [
      'Annual Preventive Health Physicals',
      'Hypertension & Diabetes Monitoring',
      'Respiratory & Seasonal Illness Care',
      'Digital Referral & Specialist Coordination',
    ],
  },
  {
    id: 'cardiology',
    name: 'Cardiology',
    tier: 'Specialist',
    waitTime: 'Next-day ECG review',
    image: bannerSpecialistCare,
    icon: HeartPulse,
    summary:
      'Non-invasive cardiac diagnostics, arrhythmia evaluation, lipid management, and preventive heart health led by board-certified cardiologists.',
    treatments: [
      '12-Lead ECG & Rhythm Assessment',
      'Stage 1–2 Hypertension Care Plans',
      'Lipid Profile & Risk Stratification',
      'Exercise Palpitation & Stress Follow-up',
    ],
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    tier: 'Standard',
    waitTime: 'Walk-in & family slots',
    image: pediatricsCare,
    icon: Baby,
    summary:
      'Gentle, family-centered care for infants, children, and adolescents—from routine immunizations and school physicals to sudden fevers.',
    treatments: [
      'Childhood Immunization Schedules',
      'Growth & Developmental Screenings',
      'Acute Pediatric Ear, Throat & Fever Visits',
      'Adolescent Sports & School Physicals',
    ],
  },
  {
    id: 'urgent-care',
    name: 'Emergency & Urgent Care',
    tier: 'Emergency',
    waitTime: '< 15 min triage intake',
    image: bannerUrgentDigital,
    icon: Zap,
    summary:
      'Immediate outpatient triage and rapid stabilization for sprains, lacerations, acute infections, and urgent diagnostic evaluations.',
    treatments: [
      'Priority < 15 Minute Clinical Triage',
      'Acute Sprain, Injury & Wound Care',
      'Rapid Fever & Infection Diagnostics',
      'Direct Stabilization & Lab Fast-Track',
    ],
  },
  {
    id: 'diagnostics',
    name: 'Preventive Diagnostics & Lab',
    tier: 'Standard',
    waitTime: 'Morning fasting slots',
    image: diagnosticsLab,
    icon: Microscope,
    summary:
      'Automated on-site blood panels, lipid & HbA1c screenings, and rapid point-of-care testing synced directly with your physician.',
    treatments: [
      'Complete Blood Count & Lipid Panels',
      'HbA1c & Thyroid Screening',
      'Point-of-Care Strep, Flu & COVID Testing',
      'Physician-Reviewed Digital Lab Summaries',
    ],
  },
  {
    id: 'dermatology',
    name: 'Dermatology',
    tier: 'Specialist',
    waitTime: '48 hr specialist slots',
    image: bannerSpecialistCare,
    icon: Sparkles,
    summary:
      'Targeted outpatient care for allergic dermatitis, eczema, acne, skin screenings, and minor dermatological procedures.',
    treatments: [
      'Full-Body Skin & Mole Screenings',
      'Eczema & Allergic Dermatitis Plans',
      'Targeted Prescription Topical Therapy',
      'Minor Outpatient Skin Procedures',
    ],
  },
];

export function ServicesPage() {
  const { doctors } = useClinic();
  const { isAuthenticated, currentUser, loginAsDemoRole } = useAuth();
  const navigate = useNavigate();

  const handleBookDepartment = (specialization: string) => {
    const matchedDoctor =
      doctors.find((d) =>
        d.specialization.toLowerCase().includes(specialization.split(' ')[0].toLowerCase()),
      ) ?? doctors[0];

    const targetUrl = `/appointments/book?doctorId=${matchedDoctor.id}`;
    if (!isAuthenticated) {
      navigate('/login', { state: { redirectTo: targetUrl } });
      return;
    }
    if (currentUser?.role === 'DOCTOR') {
      loginAsDemoRole('PATIENT');
    }
    navigate(targetUrl);
  };

  return (
    <PublicLayout>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#0B2545] text-white border-b border-[#163863]">
        <img
          src={diagnosticsLab}
          alt="LankaCare clinical diagnostics suite"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071A33]/95 via-[#0B2545]/85 to-[#0B2545]/60" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-18 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C81] border border-white/20 px-3.5 py-1 text-xs font-bold text-white">
            <Activity className="h-3.5 w-3.5 text-[#34D399]" />
            Clinical Departments &amp; Fee Tiers
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight max-w-3xl">
            Comprehensive Outpatient Care, Diagnostics &amp; Urgent Triage
          </h1>
          <p className="text-sm sm:text-base text-[#E2E8F0] max-w-2xl leading-relaxed">
            Explore our six specialized departments, transparent consultation tiers, and book a
            physician directly online with upfront pricing.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/doctors">
              <Button variant="success" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Browse Attending Doctors
              </Button>
            </Link>
            <Link to="/register">
              <Button
                variant="outline"
                size="lg"
                className="border-white/35 bg-white/10 text-white hover:bg-white/20"
              >
                Create Patient Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Departments Grid with Editorial Photos */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Medical Specialties
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
              Departments &amp; Clinical Capabilities
            </h2>
          </div>
          <Link to="/doctors" className="text-sm font-bold text-[#0F4C81] hover:underline">
            Filter all {doctors.length} physicians →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DEPARTMENTS.map((dept) => {
            const Icon = dept.icon;
            const cfg = FEE_TIER_CONFIG[dept.tier];
            const deptDoctors = doctors.filter((d) =>
              d.specialization.toLowerCase().includes(dept.name.split(' ')[0].toLowerCase()),
            );

            return (
              <Card
                key={dept.id}
                padding="none"
                className="overflow-hidden flex flex-col justify-between hover:border-[#94A3B8] transition-colors"
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-[#0B2545]">
                    <img
                      src={dept.image}
                      alt={dept.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-[#0F172A] shadow-sm">
                        <Icon className="h-3.5 w-3.5 text-[#0F4C81]" />
                        {dept.waitTime}
                      </span>
                      <FeeTierBadge tier={dept.tier} />
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#0F172A]">{dept.name}</h3>
                      <p className="text-xs font-semibold text-[#0F4C81] mt-0.5">
                        {formatCurrency(cfg.baseFee)} base + {formatCurrency(cfg.serviceCharge)}{' '}
                        facility fee
                      </p>
                    </div>

                    <p className="text-sm text-[#475569] leading-relaxed">{dept.summary}</p>

                    <ul className="space-y-1.5 pt-1 text-xs text-[#0F172A]">
                      {dept.treatments.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#059669] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
                  <Badge tone="neutral">
                    {deptDoctors.length > 0
                      ? `${deptDoctors.length} specialist(s) open`
                      : 'Clinic Care Team'}
                  </Badge>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleBookDepartment(dept.name)}
                  >
                    Book Visit
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Transparent Pricing Comparison */}
      <section className="border-t border-[#E2E8F0] bg-white py-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Good Faith Pricing
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
              Standardized Consultation Fee Tiers
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Every appointment displays its exact base consultation and clinic record charge before
              booking confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(['Standard', 'Specialist', 'Emergency'] as const).map((tier) => {
              const cfg = FEE_TIER_CONFIG[tier];
              return (
                <Card key={tier} padding="lg" className="bg-[#F8FAFC] space-y-4">
                  <FeeTierBadge tier={tier} />
                  <div>
                    <h3 className="text-lg font-bold text-[#0F172A]">{cfg.label}</h3>
                    <p className="text-2xl font-extrabold text-[#0F4C81] mt-1">
                      {formatCurrency(cfg.baseFee + cfg.serviceCharge)}{' '}
                      <span className="text-xs font-medium text-[#475569]">total base visit</span>
                    </p>
                  </div>
                  <p className="text-sm text-[#475569]">{cfg.description}</p>
                  <Link to={`/doctors?tier=${tier}`} className="inline-block">
                    <Button size="sm" variant="outline">
                      View {tier} Physicians
                    </Button>
                  </Link>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

