import { Calendar, FileText, Pill, Stethoscope, UserRound } from 'lucide-react';
import type { Appointment, Prescription } from '../../types/clinic';
import { formatDate } from '../../utils/formatters';
import { AppointmentStatusBadge } from '../appointments/StatusBadge';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface PatientHistoryModalProps {
  patientName: string;
  patientPhone?: string;
  appointments: Appointment[];
  prescriptions: Prescription[];
  isOpen: boolean;
  onClose: () => void;
}

export function PatientHistoryModal({
  patientName,
  patientPhone,
  appointments,
  prescriptions,
  isOpen,
  onClose,
}: PatientHistoryModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Patient Clinical History (EHR Summary)"
      subtitle={`${patientName}${patientPhone ? ` • ${patientPhone}` : ''}`}
      maxWidth="2xl"
      footer={
        <Button variant="primary" onClick={onClose}>
          Close History
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex items-center gap-3">
            <UserRound className="h-5 w-5 text-[#0F4C81]" />
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#475569]">Patient</p>
              <p className="text-sm font-bold text-[#0F172A]">{patientName}</p>
            </div>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex items-center gap-3">
            <Calendar className="h-5 w-5 text-[#0F4C81]" />
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#475569]">Recorded Visits</p>
              <p className="text-sm font-bold text-[#0F172A]">{appointments.length} visit(s)</p>
            </div>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex items-center gap-3">
            <FileText className="h-5 w-5 text-[#059669]" />
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#475569]">Prescriptions</p>
              <p className="text-sm font-bold text-[#0F172A]">{prescriptions.length} Rx on file</p>
            </div>
          </div>
        </div>

        {/* Past Diagnoses & Medications */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Prior Diagnoses &amp; Active Medications
          </h3>

          {prescriptions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] p-4 text-xs text-[#475569]">
              No prior digital prescriptions recorded for this patient yet.
            </div>
          ) : (
            <div className="space-y-3">
              {prescriptions.map((rx) => (
                <div
                  key={rx.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#0F4C81]">{rx.diagnosis}</p>
                      <p className="text-xs text-[#475569]">
                        {rx.doctorName} ({rx.specialization}) • {formatDate(rx.visitDate)}
                      </p>
                    </div>
                    <Badge tone="confirmed">Rx #{rx.id}</Badge>
                  </div>

                  {rx.symptoms && (
                    <p className="text-xs text-[#0F172A] bg-[#F8FAFC] rounded-lg px-3 py-2 border border-[#E2E8F0]">
                      <span className="font-semibold text-[#475569]">Symptoms / Vitals: </span>
                      {rx.symptoms}
                    </p>
                  )}

                  {rx.medications.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {rx.medications.map((med, idx) => (
                        <Badge key={`${med.name}-${idx}`} tone="brand">
                          <Pill className="h-3 w-3" />
                          {med.name} {med.dosage} ({med.frequency})
                        </Badge>
                      ))}
                    </div>
                  )}

                  {rx.clinicalNotes && (
                    <p className="text-xs text-[#475569] leading-relaxed">
                      <span className="font-semibold text-[#0F172A]">Care Notes: </span>
                      {rx.clinicalNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Appointment Timeline */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Clinic Visit Timeline
          </h3>
          <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[#0F172A] flex items-center gap-1.5">
                    <Stethoscope className="h-3.5 w-3.5 text-[#0F4C81]" />
                    <span>
                      {apt.doctorName} • {apt.specialization}
                    </span>
                  </p>
                  <p className="text-[#475569]">{apt.reason}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#475569] font-medium">
                    {formatDate(apt.date)} • {apt.timeSlot}
                  </span>
                  <AppointmentStatusBadge status={apt.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

