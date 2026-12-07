import { Clock, MapPin, Search, Star, Stethoscope } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import medicalTeam from '../../assets/medical-team.jpg';
import { FeeTierBadge } from '../../components/appointments/StatusBadge';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DoctorAvatar } from '../../components/common/DoctorAvatar';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { ConsultationFeeTier } from '../../types/clinic';
import { formatCurrency } from '../../utils/formatters';

export function DoctorsDirectoryPage() {
  const { doctors } = useClinic();
  const { isAuthenticated, currentUser, loginAsDemoRole } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialTierParam = searchParams.get('tier');
  const initialTier: 'ALL' | ConsultationFeeTier =
    initialTierParam === 'Standard' ||
    initialTierParam === 'Specialist' ||
    initialTierParam === 'Emergency'
      ? initialTierParam
      : 'ALL';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<'ALL' | ConsultationFeeTier>(initialTier);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>(
    searchParams.get('specialty') ?? 'ALL',
  );
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);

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
      const matchesDuty = !onlyAvailableToday || doc.isAvailableToday;
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.qualification.toLowerCase().includes(q) ||
        doc.bio.toLowerCase().includes(q);
      return matchesTier && matchesSpec && matchesDuty && matchesQuery;
    });
  }, [doctors, searchQuery, selectedTier, selectedSpecialty, onlyAvailableToday]);

  const handleBook = (doctorId: string, slot?: string) => {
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

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B2545] text-white border-b border-[#163863]">
        <img
          src={medicalTeam}
          alt="LankaCare Clinic medical team"
          className="absolute inset-0 h-full w-full object-cover object-top opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071A33]/95 via-[#0B2545]/80 to-[#0B2545]/50" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C81] border border-white/20 px-3.5 py-1 text-xs font-bold text-white">
            <Stethoscope className="h-3.5 w-3.5 text-[#34D399]" />
            Board-Certified Medical Staff
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight max-w-2xl">
            Meet Our Physicians &amp; Specialists
          </h1>
          <p className="text-sm sm:text-base text-[#E2E8F0] max-w-2xl">
            Compare specialties, consultation fee tiers, and live schedule slots—then book your
            preferred appointment in seconds.
          </p>
        </div>
      </section>

      {/* Filter Toolbar + Directory */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Card padding="sm" className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 flex-1">
            <div className="relative w-full sm:flex-1 sm:min-w-[220px] sm:max-w-md">
              <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search doctor name, specialty, qualification..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                aria-label="Filter by specialty"
                className="flex-1 sm:flex-initial rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
              >
                {specialties.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec === 'ALL' ? 'All Specialties' : spec}
                  </option>
                ))}
              </select>

              <label className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={onlyAvailableToday}
                  onChange={(e) => setOnlyAvailableToday(e.target.checked)}
                  className="accent-[#0F4C81]"
                />
                <span>On Duty</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            {(['ALL', 'Standard', 'Specialist', 'Emergency'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setSelectedTier(tier)}
                className={[
                  'flex-1 sm:flex-initial rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                  selectedTier === tier
                    ? 'bg-[#0F4C81] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]',
                ].join(' ')}
              >
                {tier}
              </button>
            ))}
          </div>
        </Card>

        {filteredDoctors.length === 0 ? (
          <Card className="text-center py-12 space-y-3">
            <p className="text-base font-bold text-[#0F172A]">No physicians match your criteria</p>
            <p className="text-sm text-[#475569]">
              Try resetting your specialty, duty status, or fee tier filters.
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setSelectedTier('ALL');
                setSelectedSpecialty('ALL');
                setOnlyAvailableToday(false);
              }}
            >
              Reset All Filters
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
                        <h2 className="text-base font-bold text-[#0F172A] truncate">
                          {doctor.name}
                        </h2>
                        <p className="text-sm font-semibold text-[#0F4C81] truncate">
                          {doctor.specialization}
                        </p>
                      </div>
                    </div>
                    <FeeTierBadge tier={doctor.feeTier} />
                  </div>

                  <p className="text-xs text-[#475569] mt-1.5">{doctor.qualification}</p>
                  <p className="text-sm text-[#475569] mt-2.5 leading-relaxed">{doctor.bio}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs text-[#475569]">
                    <Badge tone={doctor.isAvailableToday ? 'confirmed' : 'neutral'} dot>
                      {doctor.isAvailableToday ? 'On Duty Today' : 'By Schedule'}
                    </Badge>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                      <Star className="h-3.5 w-3.5 text-[#D97706] fill-[#D97706]" />
                      {doctor.rating.toFixed(1)}
                    </span>
                    <span>• {doctor.experienceYears} yrs</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#0F4C81]" />
                      {doctor.roomNumber}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1.5 flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#0F4C81]" />
                      <span>
                        Open Slots ({doctor.scheduleDays.join(', ')})
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {doctor.availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => handleBook(doctor.id, slot)}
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
                    <span className="text-xs text-[#475569]">Base Fee: </span>
                    <span className="text-sm font-extrabold text-[#0F172A]">
                      {formatCurrency(doctor.baseFee)}
                    </span>
                  </div>

                  <Button size="sm" variant="primary" onClick={() => handleBook(doctor.id)}>
                    Book Visit
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}

