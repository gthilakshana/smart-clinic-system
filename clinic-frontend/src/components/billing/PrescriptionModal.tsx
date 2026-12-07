import { Calendar, FileText, Pill, Printer } from 'lucide-react';
import { BrandLogo } from '../../assets/clinicLogo';
import type { Prescription } from '../../types/clinic';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface PrescriptionModalProps {
  prescription: Prescription | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PrescriptionModal({
  prescription,
  isOpen,
  onClose,
}: PrescriptionModalProps) {
  if (!prescription) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Digital Prescription & Visit Summary"
      subtitle={`Prescription ID #${prescription.id} • Appointment #${prescription.appointmentId}`}
      maxWidth="2xl"
      footer={
        <>
          <Button
            variant="outline"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={() => window.print()}
          >
            Print Summary
          </Button>
          <Button variant="primary" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Letterhead header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="space-y-1.5">
            <BrandLogo className="h-8" />
            <p className="text-xs text-[#475569]">
              {prescription.doctorName} • {prescription.specialization}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <Badge tone="confirmed" dot>
              Verified Digital Rx
            </Badge>
            <p className="text-xs text-[#475569] mt-1">
              Visit Date: <span className="font-semibold text-[#0F172A]">{formatDate(prescription.visitDate)}</span>
            </p>
          </div>
        </div>

        {/* Patient & Diagnosis */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#E2E8F0] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              Patient
            </p>
            <p className="text-base font-bold text-[#0F172A] mt-1">{prescription.patientName}</p>
            <p className="text-xs text-[#475569] mt-2 font-medium">Presented Symptoms</p>
            <p className="text-sm text-[#0F172A] mt-0.5">{prescription.symptoms || '—'}</p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              Clinical Diagnosis
            </p>
            <p className="text-base font-bold text-[#0F4C81] mt-1">{prescription.diagnosis}</p>
            {prescription.followUpDate && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] bg-[#ECFDF5] px-2.5 py-1 rounded-full">
                <Calendar className="h-3.5 w-3.5" />
                Follow-up recommended: {formatDate(prescription.followUpDate)}
              </p>
            )}
          </div>
        </div>

        {/* Medications */}
        <div className="rounded-xl border border-[#E2E8F0] overflow-hidden">
          <div className="flex items-center gap-2 bg-[#F8FAFC] px-4 py-2.5 border-b border-[#E2E8F0]">
            <Pill className="h-4 w-4 text-[#0F4C81]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Prescribed Medications ({prescription.medications.length})
            </span>
          </div>
          {prescription.medications.length === 0 ? (
            <p className="p-4 text-sm text-[#475569]">No medications prescribed for this visit.</p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {prescription.medications.map((med, idx) => (
                <div
                  key={`${med.name}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#0F172A]">
                      {med.name}{' '}
                      <span className="font-semibold text-[#0F4C81]">({med.dosage})</span>
                    </p>
                    <p className="text-xs text-[#475569] mt-0.5">{med.frequency}</p>
                  </div>
                  <Badge tone="brand">{med.duration}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clinical Notes */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
            <FileText className="h-3.5 w-3.5 text-[#0F4C81]" />
            <span>Doctor&apos;s Care Instructions</span>
          </div>
          <p className="text-sm text-[#0F172A] leading-relaxed">
            {prescription.clinicalNotes || 'Rest and follow standard care guidance.'}
          </p>
        </div>
      </div>
    </Modal>
  );
}

