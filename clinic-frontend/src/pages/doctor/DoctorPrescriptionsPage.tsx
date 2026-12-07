import { FileText, Pill, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PrescriptionModal } from '../../components/billing/PrescriptionModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { Prescription } from '../../types/clinic';
import { formatDate } from '../../utils/formatters';

export function DoctorPrescriptionsPage() {
  const { currentUser } = useAuth();
  const { doctors, prescriptions } = useClinic();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(null);

  const activeDoctor = useMemo(
    () =>
      doctors.find((d) => d.id === currentUser?.doctorId) ??
      doctors.find((d) => d.email.toLowerCase() === currentUser?.email.toLowerCase()) ??
      doctors[0],
    [doctors, currentUser],
  );

  const doctorPrescriptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prescriptions
      .filter((rx) => rx.doctorId === activeDoctor?.id)
      .filter(
        (rx) =>
          !q ||
          rx.patientName.toLowerCase().includes(q) ||
          rx.diagnosis.toLowerCase().includes(q) ||
          rx.medications.some((m) => m.name.toLowerCase().includes(q)),
      );
  }, [prescriptions, activeDoctor, searchQuery]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
            Clinical Records
          </p>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">
            Issued Digital Prescriptions ({doctorPrescriptions.length})
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Review or print electronic prescriptions issued during your consultations.
          </p>
        </div>

        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient, diagnosis, or medication..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
            />
          </div>
          <span className="text-xs font-semibold text-[#475569]">{activeDoctor?.name}</span>
        </Card>

        {doctorPrescriptions.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-6 w-6" />}
            title="No matching prescriptions"
            description="Complete a patient consultation using Consult & Bill to issue a new digital prescription."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {doctorPrescriptions.map((rx) => (
              <Card key={rx.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge tone="confirmed" dot>
                        {formatDate(rx.visitDate)}
                      </Badge>
                      <h3 className="text-base font-bold text-[#0F172A] mt-2">{rx.diagnosis}</h3>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Patient: <span className="font-semibold text-[#0F172A]">{rx.patientName}</span> • Appt #{rx.appointmentId}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {rx.medications.map((med, idx) => (
                      <Badge key={`${med.name}-${idx}`} tone="brand">
                        <Pill className="h-3 w-3" />
                        {med.name} {med.dosage}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                  <span className="text-xs font-mono text-[#475569]">Rx #{rx.id}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<FileText className="h-3.5 w-3.5" />}
                    onClick={() => setSelectedRx(rx)}
                  >
                    Open &amp; Print Rx
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <PrescriptionModal
        prescription={selectedRx}
        isOpen={selectedRx !== null}
        onClose={() => setSelectedRx(null)}
      />
    </DashboardLayout>
  );
}

