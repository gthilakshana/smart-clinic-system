import { UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AddDoctorInput } from '../../context/ClinicContext';
import type { ConsultationFeeTier } from '../../types/clinic';
import { FEE_TIER_CONFIG } from '../../utils/feeCalculator';
import { formatCurrency } from '../../utils/formatters';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface AddDoctorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDoctor: (input: AddDoctorInput) => void;
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIERS: ConsultationFeeTier[] = ['Standard', 'Specialist', 'Emergency'];

export function AddDoctorModal({ isOpen, onClose, onAddDoctor }: AddDoctorModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [feeTier, setFeeTier] = useState<ConsultationFeeTier>('Specialist');
  const [scheduleDays, setScheduleDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const [roomNumber, setRoomNumber] = useState('');
  const [error, setError] = useState('');

  const toggleDay = (day: string) => {
    setScheduleDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setSpecialization('');
    setFeeTier('Specialist');
    setScheduleDays(['Mon', 'Wed', 'Fri']);
    setRoomNumber('');
    setError('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !specialization.trim()) {
      setError('Please complete the doctor name, email, and specialization.');
      return;
    }
    if (scheduleDays.length === 0) {
      setError('Select at least one clinic schedule day.');
      return;
    }

    onAddDoctor({
      name,
      email,
      specialization,
      feeTier,
      scheduleDays,
      roomNumber: roomNumber || undefined,
    });
    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Doctor Profile"
      subtitle="Onboard a practitioner to the clinic roster and booking schedule"
      maxWidth="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-doctor-form"
            variant="primary"
            leftIcon={<UserPlus className="h-4 w-4" />}
          >
            Save Doctor Profile
          </Button>
        </>
      }
    >
      <form id="add-doctor-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="doc-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
            >
              Full Name *
            </label>
            <input
              id="doc-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Dr. Kavinda Silva"
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="doc-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
            >
              Work Email *
            </label>
            <input
              id="doc-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kavinda.silva@lankacare.lk"
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="doc-spec"
              className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
            >
              Specialization *
            </label>
            <input
              id="doc-spec"
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="e.g., Neurology, Orthopedics"
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="doc-room"
              className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
            >
              Consultation Suite (Optional)
            </label>
            <input
              id="doc-room"
              type="text"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="e.g., Suite 210"
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-2">
            Consultation Fee Tier *
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {TIERS.map((tier) => {
              const active = feeTier === tier;
              const info = FEE_TIER_CONFIG[tier];
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFeeTier(tier)}
                  className={[
                    'rounded-xl border p-3 text-left transition-all',
                    active
                      ? 'border-[#0F4C81] bg-[#EFF6FF] ring-2 ring-[#0F4C81]/15'
                      : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]',
                  ].join(' ')}
                >
                  <p className="text-xs font-bold text-[#0F172A]">{tier}</p>
                  <p className="text-sm font-extrabold text-[#0F4C81] mt-0.5">
                    {formatCurrency(info.baseFee)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-2">
            Schedule Days *
          </span>
          <div className="flex flex-wrap gap-2">
            {WEEK_DAYS.map((day) => {
              const selected = scheduleDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={[
                    'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                    selected
                      ? 'border-[#0F4C81] bg-[#0F4C81] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0F4C81]',
                  ].join(' ')}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
            {error}
          </div>
        )}
      </form>
    </Modal>
  );
}

