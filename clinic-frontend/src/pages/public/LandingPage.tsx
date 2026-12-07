import {
  Activity,
  ArrowRight,
  Baby,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileText,
  HeartPulse,
  MapPin,
  Sparkles,
  Star,
  Stethoscope,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import clinicLounge from '../../assets/clinic-lounge.jpg';
import diagnosticsLab from '../../assets/diagnostics-lab.jpg';
import medicalTeam from '../../assets/medical-team.jpg';
import pediatricsCare from '../../assets/pediatrics-care.jpg';
import { FeeTierBadge } from '../../components/appointments/StatusBadge';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DoctorAvatar } from '../../components/common/DoctorAvatar';
import { HeroBannerSlider } from '../../components/common/HeroBannerSlider';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { getHomePathForRole } from '../../hooks/useRoleAccess';
import type { ConsultationFeeTier } from '../../types/clinic';
import { FEE_TIER_CONFIG } from '../../utils/feeCalculator';
import { formatCurrency } from '../../utils/formatters';

const DEPARTMENTS = [
  {
    name: 'General Medicine',
    icon: Stethoscope,
    wait: 'Same-day slots',
    tier: 'Standard' as ConsultationFeeTier,
    summary: 'Annual physicals, acute illnesses, chronic care & preventive screenings.',
  },
  {
    name: 'Cardiology',
    icon: HeartPulse,
    wait: 'Next-day ECG',
    tier: 'Specialist' as ConsultationFeeTier,
    summary: 'Blood pressure management, heart rhythm diagnostics & preventive cardiology.',
  },
  {
    name: 'Pediatrics',
    icon: Baby,
    wait: 'Walk-in friendly',
    tier: 'Standard' as ConsultationFeeTier,
    summary: 'Childhood immunizations, wellness milestones & adolescent urgent care.',
  },
  {
    name: 'Emergency & Urgent Care',
    icon: Zap,
    wait: '< 15 min triage',
    tier: 'Emergency' as ConsultationFeeTier,
    summary: 'Rapid stabilization for acute injuries, high fevers & priority lab work.',
  },
  {
    name: 'Dermatology',
    icon: Sparkles,
    wait: '48 hr turnaround',
    tier: 'Specialist' as ConsultationFeeTier,
    summary: 'Eczema, allergy testing, mole mapping & outpatient skin procedures.',
  },
  {
    name: 'Preventive Diagnostics',
    icon: Activity,
    wait: 'Morning fasting',
    tier: 'Standard' as ConsultationFeeTier,
    summary: 'Lipid panels, HbA1c, thyroid screening & digital lab result tracking.',
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Find Your Physician',
    description:
      'Filter board-certified doctors by specialty, availability, and transparent consultation tier before you book.',
  },
  {
    step: '02',
    title: 'Pick a Real-Time Slot',
    description:
      'Choose a convenient date and clinic time slot with an upfront itemized cost estimate—zero surprise billing.',
  },
  {
    step: '03',
    title: 'Digital Rx & Easy Checkout',
    description:
      'Access your doctor’s diagnosis, medication instructions, and printable invoice via Card, Cash, or Bank Transfer.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Booking my cardiology ECG follow-up took under two minutes, and having my prescription and receipt right in the portal saved me an extra trip.',
    author: 'Aiden Perera',
    visit: 'Cardiology Patient',
    rating: 5,
  },
  {
    quote:
      'Seeing exact consultation fees upfront before confirming the slot makes healthcare stress-free. Dr. Chen was right on schedule.',
    author: 'Sophia Alverez',
    visit: 'Primary Care Patient',
    rating: 5,
  },
  {
    quote:
      'When I sprained my ankle, the Emergency triage slot got me seen within 15 minutes with clear diagnostic notes.',
    author: 'Liam O’Connor',
    visit: 'Urgent Care Patient',
    rating: 5,
  },
];

const FAQS = [
  {
    question: 'How are consultation fees calculated before my visit?',
    answer:
      'LankaCare uses three transparent tiers: Standard ($45 + $5 service fee), Specialist ($95 + $10 service fee), and Emergency ($160 + $15 service fee). Any optional lab or diagnostic tests ordered during the visit are itemized separately on your invoice.',
  },
  {
    question: 'Can I view and print my prescriptions online?',
    answer:
      'Yes. As soon as your doctor completes your consultation, your digital prescription—including medication dosages, frequency, clinical instructions, and follow-up date—appears in your Patient Dashboard and Billing & Prescriptions page.',
  },
  {
    question: 'What payment methods are accepted?',
    answer:
      'You can settle invoices online using Credit/Debit Card or Bank Transfer, or choose Cash at Reception when checking in at the clinic front desk.',
  },
  {
    question: 'Can I cancel or reschedule a pending or confirmed appointment?',
    answer:
      'Yes. From your Patient Care Portal, you can cancel any pending or confirmed appointment with one click and immediately book an alternate slot.',
  },
];

export function LandingPage() {
  const { doctors } = useClinic();
  const { isAuthenticated, currentUser, loginAsDemoRole } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<'ALL' | ConsultationFeeTier>('ALL');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('ALL');
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  const specialties = useMemo(
    () => ['ALL', ...Array.from(new Set(doctors.map((d) => d.specialization)))],
    [doctors],
  );

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesTier = selectedTier === 'ALL' || doc.feeTier === selectedTier;
      const matchesSpec =
        selectedSpecialty === 'ALL' || doc.specialization === selectedSpecialty;
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.bio.toLowerCase().includes(q);
      return matchesTier && matchesSpec && matchesQuery;
    });
  }, [doctors, searchQuery, selectedTier, selectedSpecialty]);

  const handleBookWithDoctor = (doctorId: string, slot?: string) => {
    const targetUrl = slot
      ? `/appointments/book?doctorId=${doctorId}&slot=${encodeURIComponent(slot)}`
      : `/appointments/book?doctorId=${doctorId}`;

    if (!isAuthenticated) {
      navigate('/login', { state: { redirectTo: targetUrl } });
      return;
    }
    if (currentUser?.role === 'DOCTOR') {
      loginAsDemoRole('PATIENT');
    }
    navigate(targetUrl);
  };

  const handleSelectDepartment = (deptName: string) => {
    const hasExact = doctors.some((d) => d.specialization === deptName);
    setSelectedSpecialty(hasExact ? deptName : 'ALL');
    setSearchQuery(hasExact ? '' : deptName.split(' ')[0]);
    const el = document.getElementById('doctors');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleHeroSearchSubmit = () => {
    document.getElementById('doctors')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PublicLayout>
      {/* Unified Industry-Standard Clinical Hero Banner Slider */}
      <HeroBannerSlider
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleHeroSearchSubmit}
        doctorsCount={doctors.length}
        isAuthenticated={isAuthenticated}
        onOpenPortal={() => navigate(getHomePathForRole(currentUser?.role))}
      />

      {/* Same-Day Availability Strip */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                Same-Day Availability
              </p>
              <h2 className="text-xl font-extrabold text-[#0F172A] mt-0.5">
                Doctors Open Today
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="hidden md:flex items-center gap-2 text-xs text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-full px-3.5 py-1.5">
                <FileText className="h-3.5 w-3.5 text-[#0F4C81]" />
                <span>Every visit includes digital prescriptions &amp; itemized receipts</span>
              </div>
              <Badge tone="confirmed" dot>
                Live Schedule
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {doctors.slice(0, 3).map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#94A3B8] p-4 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <DoctorAvatar name={doc.name} avatarUrl={doc.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F172A] truncate">{doc.name}</p>
                    <p className="text-xs text-[#475569] truncate">
                      {doc.specialization} • {doc.roomNumber}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <FeeTierBadge tier={doc.feeTier} />
                      <span className="text-xs font-bold text-[#0F4C81]">
                        Next: {doc.availableSlots[0]}
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  className="shrink-0"
                  onClick={() => handleBookWithDoctor(doc.id, doc.availableSlots[0])}
                >
                  Book
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Medical Departments */}
      <section id="departments" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Clinical Departments
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
              Comprehensive Care Across Specialties
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Select a department to explore available physicians and open appointment slots.
            </p>
          </div>
          <Link to="/services">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              Explore All Services
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {DEPARTMENTS.map(({ name, icon: Icon, wait, tier, summary }) => (
            <button
              key={name}
              type="button"
              onClick={() => handleSelectDepartment(name)}
              className="text-left group rounded-xl border border-[#E2E8F0] bg-white p-5 hover:border-[#0F4C81] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F4C81] group-hover:bg-[#0F4C81] group-hover:text-white transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <FeeTierBadge tier={tier} />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] mt-4">{name}</h3>
                <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">{summary}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#059669]">{wait}</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#0F4C81]">
                  View Doctors <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Modern Clinic Facility & Care Experience Visuals */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 relative overflow-hidden rounded-2xl border border-[#E2E8F0] min-h-[280px] bg-[#0B2545] group">
            <img
              src={clinicLounge}
              alt="LankaCare sunlit outpatient lounge and reception"
              className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/90 via-[#071A33]/40 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-end p-6 text-white space-y-2">
              <Badge tone="confirmed" className="w-fit">
                Modern Outpatient Center
              </Badge>
              <h3 className="text-xl font-extrabold">
                Calm, Daylight Suites Built for Stress-Free Visits
              </h3>
              <p className="text-xs sm:text-sm text-[#E2E8F0]">
                Check in digitally in under 3 minutes with comfortable waiting lounges and zero
                paper clipboards.
              </p>
              <div className="pt-1">
                <Link to="/about">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-white/40 bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Tour Our Clinic
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Card padding="none" className="overflow-hidden flex flex-col justify-between">
              <img
                src={diagnosticsLab}
                alt="Automated clinical laboratory and diagnostics"
                className="h-44 w-full object-cover"
              />
              <div className="p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F4C81]">
                  On-Site Diagnostics
                </p>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Rapid Lab &amp; Lipid Screenings
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Same-day blood panels and ECG diagnostics reviewed directly by your physician.
                </p>
              </div>
            </Card>

            <Card padding="none" className="overflow-hidden flex flex-col justify-between">
              <img
                src={pediatricsCare}
                alt="Warm family and pediatric outpatient care"
                className="h-44 w-full object-cover"
              />
              <div className="p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                  Family &amp; Pediatrics
                </p>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Dedicated Child &amp; Family Care
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Gentle pediatric checkups, immunizations, and same-day sick visits for families.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Interactive Doctor Directory */}
      <section id="doctors" className="border-y border-[#E2E8F0] bg-white py-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          {/* Medical Team Spotlight Banner */}
          <div className="mb-8 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 h-52 lg:h-full">
              <img
                src={medicalTeam}
                alt="LankaCare board-certified medical team"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                  Board-Certified Care Team
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  Experienced Physicians Ready to See You Today
                </h2>
                <p className="text-sm text-[#475569]">
                  View full credentials, suite locations, and weekly schedules across every
                  department.
                </p>
              </div>
              <Link to="/doctors" className="shrink-0">
                <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Full Directory
                </Button>
              </Link>
            </div>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                Physician Directory
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
                Choose Your Doctor &amp; Time Slot
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                Click any open slot below to jump straight into appointment booking.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 w-full lg:w-auto">
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full sm:w-auto rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
                aria-label="Filter by specialty"
              >
                {specialties.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec === 'ALL' ? 'All Specialties' : spec}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                {(['ALL', 'Standard', 'Specialist', 'Emergency'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedTier(tier)}
                    className={[
                      'flex-1 sm:flex-initial rounded-md px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition-colors',
                      selectedTier === tier
                        ? 'bg-[#0F4C81] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]',
                    ].join(' ')}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredDoctors.length === 0 ? (
            <Card className="text-center py-10">
              <p className="text-sm font-bold text-[#0F172A]">No doctors match your filters</p>
              <p className="text-xs text-[#475569] mt-1">
                Try clearing your search query or selecting All Specialties.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTier('ALL');
                  setSelectedSpecialty('ALL');
                }}
              >
                Reset Filters
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDoctors.map((doctor) => (
                <Card
                  key={doctor.id}
                  className="flex flex-col justify-between hover:border-[#94A3B8] transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <DoctorAvatar name={doctor.name} avatarUrl={doctor.avatarUrl} size="lg" />
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[#0F172A] truncate">
                            {doctor.name}
                          </h3>
                          <p className="text-sm font-semibold text-[#0F4C81] truncate">
                            {doctor.specialization}
                          </p>
                        </div>
                      </div>
                      <FeeTierBadge tier={doctor.feeTier} />
                    </div>

                    <p className="text-xs text-[#475569] mt-1.5">{doctor.qualification}</p>
                    <p className="text-sm text-[#475569] mt-2.5 leading-relaxed">{doctor.bio}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                        <Star className="h-3.5 w-3.5 text-[#D97706] fill-[#D97706]" />
                        {doctor.rating.toFixed(1)}
                      </span>
                      <span>• {doctor.experienceYears} yrs exp.</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#0F4C81]" />
                        {doctor.roomNumber}
                      </span>
                    </div>

                    {/* Interactive Slot Chips */}
                    <div className="mt-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                        Open Slots ({doctor.scheduleDays.slice(0, 3).join(', ')})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {doctor.availableSlots.slice(0, 3).map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => handleBookWithDoctor(doctor.id, slot)}
                            className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-1 text-[11px] font-semibold text-[#0F4C81] hover:bg-[#0F4C81] hover:text-white transition-colors"
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                    <div>
                      <span className="text-xs text-[#475569]">Consultation: </span>
                      <span className="text-sm font-extrabold text-[#0F172A]">
                        {formatCurrency(doctor.baseFee)}
                      </span>
                    </div>

                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleBookWithDoctor(doctor.id)}
                    >
                      Book Visit
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
            Simple Patient Experience
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
            How LankaCare Care Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {JOURNEY_STEPS.map((item) => (
            <Card key={item.step} className="relative">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C81] text-sm font-extrabold text-white">
                {item.step}
              </span>
              <h3 className="text-base font-bold text-[#0F172A] mt-4">{item.title}</h3>
              <p className="text-sm text-[#475569] mt-2 leading-relaxed">{item.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Transparent Care Tiers & Pricing */}
      <section id="pricing" className="border-y border-[#E2E8F0] bg-white py-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Zero Hidden Charges
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
              Transparent Consultation Tiers
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Know your consultation cost before booking. Every tier includes a verified digital
              prescription and itemized receipt.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(['Standard', 'Specialist', 'Emergency'] as const).map((tier) => {
              const cfg = FEE_TIER_CONFIG[tier];
              const isHighlighted = tier === 'Specialist';
              return (
                <Card
                  key={tier}
                  padding="lg"
                  className={
                    isHighlighted
                      ? 'border-[#0F4C81] ring-2 ring-[#0F4C81]/15 flex flex-col justify-between'
                      : 'flex flex-col justify-between'
                  }
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <FeeTierBadge tier={tier} />
                      {isHighlighted && (
                        <span className="text-[11px] font-bold text-[#0F4C81]">Most Booked</span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[#0F172A] mt-3">{cfg.label}</h3>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold text-[#0F172A]">
                        {formatCurrency(cfg.baseFee)}
                      </span>
                      <span className="text-xs text-[#475569]">
                        + {formatCurrency(cfg.serviceCharge)} clinic service
                      </span>
                    </div>
                    <p className="text-sm text-[#475569] mt-3">{cfg.description}</p>

                    <ul className="mt-5 space-y-2 text-xs text-[#0F172A]">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                        <span>Digital Prescription &amp; Visit Summary</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                        <span>Card, Cash &amp; Bank Transfer Checkout</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                        <span>
                          {tier === 'Emergency'
                            ? 'Priority < 15 min triage intake'
                            : 'Online slot confirmation & reminders'}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6">
                    <Button
                      variant={isHighlighted ? 'primary' : 'outline'}
                      fullWidth
                      onClick={() => {
                        setSelectedTier(tier);
                        document.getElementById('doctors')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      Browse {tier} Doctors
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
            Patient Stories
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
            Trusted by Thousands of Local Families
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <Card key={t.author} className="flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-[#D97706] mb-3">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-[#D97706]" />
                  ))}
                </div>
                <p className="text-sm text-[#0F172A] leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
                <p className="text-sm font-bold text-[#0F172A]">{t.author}</p>
                <p className="text-xs text-[#475569]">{t.visit}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="border-t border-[#E2E8F0] bg-white py-14">
        <div className="mx-auto max-w-[880px] px-4 sm:px-6">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Help &amp; Information
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-bold text-[#0F172A]">{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#475569] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#475569] leading-relaxed border-t border-[#E2E8F0] pt-3 bg-white">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Patient CTA */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] px-6 py-10 sm:px-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Get Started Online
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Ready to Schedule Your Next Visit?
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Create your free patient account in 30 seconds to book doctors, track prescriptions,
              and manage clinic billing online.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/register">
              <Button
                size="lg"
                variant="primary"
                leftIcon={<CalendarCheck className="h-4 w-4" />}
              >
                Create Patient Account
              </Button>
            </Link>
            <Link to="/login">
              <Button
                size="lg"
                variant="outline"
                leftIcon={<CreditCard className="h-4 w-4" />}
              >
                Sign In to Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
