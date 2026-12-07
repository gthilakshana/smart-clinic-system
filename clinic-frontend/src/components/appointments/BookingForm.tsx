import { CalendarCheck, Clock, ShieldCheck, Stethoscope } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { Doctor } from '../../types/clinic';
import { calculateConsultationFee, FEE_TIER_CONFIG } from '../../utils/feeCalculator';
import { formatCurrency, formatDate, TODAY_ISO_DATE } from '../../utils/formatters';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { DoctorAvatar } from '../common/DoctorAvatar';
import { FeeTierBadge } from './StatusBadge';

interface BookingFormProps {
  doctors: Doctor[];
  initialDoctorId?: string;
  initialSlot?: string;
  patientName: string;
  patientPhone: string;
  onSubmitBooking: (payload: {
    doctorId: string;
    date: string;
    timeSlot: string;
    reason: string;
    notes: string;
  }) => void;
}

export function BookingForm({
  doctors,
  initialDoctorId,
  initialSlot,
  patientName,
  patientPhone,
  onSubmitBooking,
}: BookingFormProps) {
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    initialDoctorId && doctors.some((d) => d.id === initialDoctorId)
      ? initialDoctorId
      : doctors[0]?.id ?? '',
  );
  const [specializationFilter, setSpecializationFilter] = useState<string>('ALL');
  const [date, setDate] = useState<string>(TODAY_ISO_DATE);
  const initialDoctor = doctors.find((d) => d.id === selectedDoctorId);
  const [timeSlot, setTimeSlot] = useState<string>(
    initialSlot && initialDoctor?.availableSlots.includes(initialSlot)
      ? initialSlot
      : initialDoctor?.availableSlots[0] ?? '09:00 AM',
  );
  const [reason, setReason] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string>('');

  const specializations = ['ALL', ...Array.from(new Set(doctors.map((d) => d.specialization)))];

  const filteredDoctors =
    specializationFilter === 'ALL'
      ? doctors
      : doctors.filter((d) => d.specialization === specializationFilter);

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId) ?? doctors[0];

  const feeBreakdown = selectedDoctor
    ? calculateConsultationFee(selectedDoctor.feeTier, 0, selectedDoctor.baseFee)
    : calculateConsultationFee('Standard');

  const handleSelectDoctor = (doctor: Doctor) => {
    setSelectedDoctorId(doctor.id);
    if (!doctor.availableSlots.includes(timeSlot)) {
      setTimeSlot(doctor.availableSlots[0] ?? '09:00 AM');
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedDoctor) {
      setError('Please select a doctor.');
      return;
    }
    if (!date) {
      setError('Please choose an appointment date.');
      return;
    }
    if (!timeSlot) {
      setError('Please pick a time slot.');
      return;
    }
    if (!reason.trim()) {
      setError('Please provide a brief reason for your visit.');
      return;
    }
    setError('');
    onSubmitBooking({
      doctorId: selectedDoctor.id,
      date,
      timeSlot,
      reason,
      notes,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 cols: Step 1 Doctor + Step 2 Schedule + Step 3 Notes */}
      <div className="lg:col-span-7 space-y-6">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                Step 1 of 3
              </span>
              <h3 className="text-base font-bold text-[#0F172A]">Select Attending Doctor</h3>
            </div>

            <select
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
              aria-label="Filter doctors by specialization"
            >
              {specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec === 'ALL' ? 'All Specializations' : spec}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredDoctors.map((doctor) => {
              const isSelected = doctor.id === selectedDoctor?.id;
              return (
                <button
                  key={doctor.id}
                  type="button"
                  onClick={() => handleSelectDoctor(doctor)}
                  className={[
                    'text-left rounded-xl border p-4 transition-all',
                    isSelected
                      ? 'border-[#0F4C81] bg-[#EFF6FF]/60 ring-2 ring-[#0F4C81]/20'
                      : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <DoctorAvatar name={doctor.name} avatarUrl={doctor.avatarUrl} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F172A] truncate">{doctor.name}</p>
                        <p className="text-xs font-medium text-[#475569] mt-0.5 truncate">
                          {doctor.specialization}
                        </p>
                      </div>
                    </div>
                    <FeeTierBadge tier={doctor.feeTier} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#475569]">
                    <span>{doctor.scheduleDays.join(', ')}</span>
                    <span className="font-bold text-[#0F172A]">
                      {formatCurrency(doctor.baseFee)} base
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Step 2 of 3
            </span>
            <h3 className="text-base font-bold text-[#0F172A]">Choose Date &amp; Time Slot</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="booking-date"
                className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
              >
                Preferred Date
              </label>
              <input
                id="booking-date"
                type="date"
                min={TODAY_ISO_DATE}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                required
              />
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5">
                Available Clinic Days
              </span>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#475569]">
                {selectedDoctor?.scheduleDays.join(' • ') ?? 'Mon – Fri'}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-2">
              Available Time Slots
            </span>
            <div className="flex flex-wrap gap-2">
              {(selectedDoctor?.availableSlots ?? []).map((slot) => {
                const active = timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={[
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-all',
                      active
                        ? 'border-[#0F4C81] bg-[#0F4C81] text-white shadow-sm'
                        : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0F4C81]',
                    ].join(' ')}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>{slot}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        <Card>
          <div className="mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Step 3 of 3
            </span>
            <h3 className="text-base font-bold text-[#0F172A]">Visit Reason &amp; Clinical Notes</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="visit-reason"
                className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
              >
                Primary Reason for Visit *
              </label>
              <input
                id="visit-reason"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Persistent headaches, annual blood pressure check, ECG follow-up"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
              />
            </div>

            <div>
              <label
                htmlFor="visit-notes"
                className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
              >
                Additional Notes for Doctor (Optional)
              </label>
              <textarea
                id="visit-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Allergies, current medications, or symptoms timeline..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Right 5 cols: Sticky Fee & Summary Preview */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
        <Card padding="lg" className="border-[#CBD5E1]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                Appointment Summary
              </p>
              <h3 className="text-lg font-bold text-[#0F172A] mt-0.5">
                Fee Estimate &amp; Confirmation
              </h3>
            </div>
            <Stethoscope className="h-6 w-6 text-[#0F4C81]" />
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-[#475569]">Patient</dt>
              <dd className="font-semibold text-[#0F172A] text-right">
                {patientName}
                <span className="block text-xs font-normal text-[#475569]">{patientPhone}</span>
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#475569]">Doctor</dt>
              <dd className="font-semibold text-[#0F172A] text-right">
                {selectedDoctor?.name}
                <span className="block text-xs font-normal text-[#475569]">
                  {selectedDoctor?.specialization} • {selectedDoctor?.roomNumber}
                </span>
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#475569]">Schedule</dt>
              <dd className="font-semibold text-[#0F172A] text-right">
                {formatDate(date)} • {timeSlot}
              </dd>
            </div>
            <div className="flex justify-between gap-2 items-center">
              <dt className="text-[#475569]">Consultation Tier</dt>
              <dd>{selectedDoctor && <FeeTierBadge tier={selectedDoctor.feeTier} />}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Estimated Fee Breakdown
            </p>
            <div className="flex justify-between text-[#475569]">
              <span>{FEE_TIER_CONFIG[feeBreakdown.tier].label}</span>
              <span className="font-medium text-[#0F172A]">
                {formatCurrency(feeBreakdown.consultationFee)}
              </span>
            </div>
            <div className="flex justify-between text-[#475569]">
              <span>Clinic Service &amp; Digital Record Fee</span>
              <span className="font-medium text-[#0F172A]">
                {formatCurrency(feeBreakdown.serviceCharge)}
              </span>
            </div>
            <div className="border-t border-[#E2E8F0] pt-2.5 flex justify-between items-baseline">
              <span className="font-bold text-[#0F172A]">Total Estimated Fee</span>
              <span className="text-xl font-extrabold text-[#0F4C81]">
                {formatCurrency(feeBreakdown.totalAmount)}
              </span>
            </div>
            <p className="text-[11px] text-[#475569]">
              {FEE_TIER_CONFIG[feeBreakdown.tier].description}
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
              {error}
            </div>
          )}

          <div className="mt-5 space-y-3">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<CalendarCheck className="h-4 w-4" />}
            >
              Confirm Appointment Booking
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-[#475569]">
              <ShieldCheck className="h-4 w-4 text-[#059669]" />
              <span>Instant invoice generated • Pay online or at reception</span>
            </p>
          </div>
        </Card>
      </div>
    </form>
  );
}

