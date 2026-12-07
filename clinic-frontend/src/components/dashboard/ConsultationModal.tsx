import { Activity, Calculator, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { Appointment, ConsultationFeeTier, MedicationItem } from '../../types/clinic';
import { calculateConsultationFee, FEE_TIER_CONFIG } from '../../utils/feeCalculator';
import { formatCurrency } from '../../utils/formatters';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface ConsultationPayload {
  appointmentId: string;
  diagnosis: string;
  symptoms: string;
  medications: MedicationItem[];
  clinicalNotes: string;
  followUpDate?: string;
  feeTier: ConsultationFeeTier;
  labFee: number;
}

interface ConsultationModalProps {
  appointment: Appointment | null;
  isOpen: boolean;
  onClose: () => void;
  onComplete: (payload: ConsultationPayload) => void;
}

const TIERS: ConsultationFeeTier[] = ['Standard', 'Specialist', 'Emergency'];

function ConsultationForm({
  appointment,
  onClose,
  onComplete,
}: {
  appointment: Appointment;
  onClose: () => void;
  onComplete: (payload: ConsultationPayload) => void;
}) {
  const [diagnosis, setDiagnosis] = useState('');
  const [bloodPressure, setBloodPressure] = useState('120/80 mmHg');
  const [heartRate, setHeartRate] = useState('74 bpm');
  const [temperature, setTemperature] = useState('98.4 °F');
  const [symptoms, setSymptoms] = useState(appointment.reason);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [feeTier, setFeeTier] = useState<ConsultationFeeTier>(appointment.feeTier);
  const [labFee, setLabFee] = useState<string>('0');
  const [medications, setMedications] = useState<MedicationItem[]>([
    { name: '', dosage: '10 mg', frequency: 'Once daily', duration: '14 days' },
  ]);
  const [error, setError] = useState('');

  const parsedLabFee = Math.max(0, Number.parseFloat(labFee) || 0);
  const feeBreakdown = calculateConsultationFee(feeTier, parsedLabFee);

  const handleMedicationChange = (
    index: number,
    field: keyof MedicationItem,
    value: string,
  ) => {
    setMedications((prev) =>
      prev.map((med, i) => (i === index ? { ...med, [field]: value } : med)),
    );
  };

  const addMedicationRow = () => {
    setMedications((prev) => [
      ...prev,
      { name: '', dosage: '', frequency: 'Twice daily', duration: '7 days' },
    ]);
  };

  const removeMedicationRow = (index: number) => {
    setMedications((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!diagnosis.trim()) {
      setError('Please enter a clinical diagnosis before completing the consultation.');
      return;
    }

    const vitalsSummary = [
      bloodPressure.trim() ? `BP ${bloodPressure.trim()}` : '',
      heartRate.trim() ? `HR ${heartRate.trim()}` : '',
      temperature.trim() ? `Temp ${temperature.trim()}` : '',
    ]
      .filter(Boolean)
      .join(', ');

    const combinedSymptoms = vitalsSummary
      ? `${symptoms.trim()} (${vitalsSummary})`
      : symptoms.trim();

    onComplete({
      appointmentId: appointment.id,
      diagnosis,
      symptoms: combinedSymptoms,
      medications,
      clinicalNotes,
      followUpDate: followUpDate || undefined,
      feeTier,
      labFee: parsedLabFee,
    });
    onClose();
  };

  return (
    <form id="consultation-form" onSubmit={handleSubmit} className="space-y-5">
      {/* Structured Clinical Vitals Strip */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
          <Activity className="h-3.5 w-3.5" />
          <span>Patient Vitals Intake</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="vital-bp" className="block text-[11px] font-semibold text-[#475569] mb-1">
              Blood Pressure
            </label>
            <input
              id="vital-bp"
              type="text"
              value={bloodPressure}
              onChange={(e) => setBloodPressure(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs text-[#0F172A]"
            />
          </div>
          <div>
            <label htmlFor="vital-hr" className="block text-[11px] font-semibold text-[#475569] mb-1">
              Heart Rate
            </label>
            <input
              id="vital-hr"
              type="text"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs text-[#0F172A]"
            />
          </div>
          <div>
            <label htmlFor="vital-temp" className="block text-[11px] font-semibold text-[#475569] mb-1">
              Temperature
            </label>
            <input
              id="vital-temp"
              type="text"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs text-[#0F172A]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="consult-diagnosis"
            className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
          >
            Primary Diagnosis *
          </label>
          <input
            id="consult-diagnosis"
            type="text"
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            placeholder="e.g., Acute Bronchitis, Controlled Hypertension"
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="consult-followup"
            className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
          >
            Follow-Up Date (Optional)
          </label>
          <input
            id="consult-followup"
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="consult-symptoms"
          className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
        >
          Clinical Symptoms &amp; Notes
        </label>
        <input
          id="consult-symptoms"
          type="text"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="Patient-reported symptoms & physical findings..."
          className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
        />
      </div>

      {/* Prescription Medications */}
      <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3 bg-[#F8FAFC]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Prescription Medications
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addMedicationRow}
          >
            Add Medicine
          </Button>
        </div>

        <div className="space-y-2.5">
          {medications.map((med, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-lg border border-[#E2E8F0]"
            >
              <input
                type="text"
                placeholder="Medication name"
                value={med.name}
                onChange={(e) => handleMedicationChange(idx, 'name', e.target.value)}
                className="sm:col-span-4 rounded-md border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#0F172A]"
              />
              <input
                type="text"
                placeholder="Dosage (e.g. 500 mg)"
                value={med.dosage}
                onChange={(e) => handleMedicationChange(idx, 'dosage', e.target.value)}
                className="sm:col-span-2 rounded-md border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#0F172A]"
              />
              <input
                type="text"
                placeholder="Frequency"
                value={med.frequency}
                onChange={(e) => handleMedicationChange(idx, 'frequency', e.target.value)}
                className="sm:col-span-3 rounded-md border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#0F172A]"
              />
              <input
                type="text"
                placeholder="Duration"
                value={med.duration}
                onChange={(e) => handleMedicationChange(idx, 'duration', e.target.value)}
                className="sm:col-span-2 rounded-md border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#0F172A]"
              />
              <button
                type="button"
                onClick={() => removeMedicationRow(idx)}
                className="sm:col-span-1 flex items-center justify-center rounded-md p-1.5 text-[#475569] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                aria-label="Remove medication row"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="consult-notes"
          className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
        >
          Prescription &amp; Care Notes
        </label>
        <textarea
          id="consult-notes"
          rows={2}
          value={clinicalNotes}
          onChange={(e) => setClinicalNotes(e.target.value)}
          placeholder="Rest instructions, diet recommendations, or warning signs..."
          className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F4C81] focus:outline-none"
        />
      </div>

      {/* Consultation Fee Calculator */}
      <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
          <Calculator className="h-4 w-4" />
          <span>Consultation Fee Calculator</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {TIERS.map((tier) => {
            const active = feeTier === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setFeeTier(tier)}
                className={[
                  'rounded-lg border p-2.5 text-left transition-all',
                  active
                    ? 'border-[#0F4C81] bg-white ring-2 ring-[#0F4C81]/20'
                    : 'border-[#E2E8F0] bg-white/70 hover:bg-white',
                ].join(' ')}
              >
                <p className="text-xs font-bold text-[#0F172A]">{tier} Tier</p>
                <p className="text-sm font-extrabold text-[#0F4C81]">
                  {formatCurrency(FEE_TIER_CONFIG[tier].baseFee)}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end pt-1">
          <div>
            <label
              htmlFor="consult-lab-fee"
              className="block text-xs font-semibold text-[#475569] mb-1"
            >
              Additional Lab / Diagnostic Fee ($)
            </label>
            <input
              id="consult-lab-fee"
              type="number"
              min={0}
              step="5"
              value={labFee}
              onChange={(e) => setLabFee(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]"
            />
          </div>

          <div className="rounded-lg bg-white border border-[#E2E8F0] px-3.5 py-2.5 text-xs space-y-1">
            <div className="flex justify-between text-[#475569]">
              <span>Base ({feeTier}) + Facility (${feeBreakdown.serviceCharge})</span>
              <span>
                {formatCurrency(feeBreakdown.consultationFee + feeBreakdown.serviceCharge)}
              </span>
            </div>
            <div className="flex justify-between font-extrabold text-sm text-[#0F172A] border-t border-[#E2E8F0] pt-1">
              <span>Calculated Invoice Total</span>
              <span className="text-[#0F4C81]">{formatCurrency(feeBreakdown.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E2E8F0]">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="success"
          leftIcon={<CheckCircle2 className="h-4 w-4" />}
        >
          Complete Visit &amp; Issue Invoice ({formatCurrency(feeBreakdown.totalAmount)})
        </Button>
      </div>
    </form>
  );
}

export function ConsultationModal({
  appointment,
  isOpen,
  onClose,
  onComplete,
}: ConsultationModalProps) {
  if (!appointment) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Consultation, Vitals & Fee Calculator"
      subtitle={`${appointment.patientName} • Appointment #${appointment.id} (${appointment.date} at ${appointment.timeSlot})`}
      maxWidth="2xl"
    >
      <ConsultationForm
        key={appointment.id}
        appointment={appointment}
        onClose={onClose}
        onComplete={onComplete}
      />
    </Modal>
  );
}
