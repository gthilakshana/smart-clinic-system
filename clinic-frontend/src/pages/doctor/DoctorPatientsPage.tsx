import { History, Search, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Table, type TableColumn } from '../../components/common/Table';
import { PatientHistoryModal } from '../../components/dashboard/PatientHistoryModal';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { formatDate } from '../../utils/formatters';

interface DoctorPatientSummary {
  patientId: string;
  patientName: string;
  patientPhone: string;
  totalVisits: number;
  lastVisitDate: string;
  latestDiagnosis: string;
}

export function DoctorPatientsPage() {
  const { currentUser } = useAuth();
  const { doctors, appointments, prescriptions } = useClinic();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<DoctorPatientSummary | null>(null);

  const activeDoctor = useMemo(
    () =>
      doctors.find((d) => d.id === currentUser?.doctorId) ??
      doctors.find((d) => d.email.toLowerCase() === currentUser?.email.toLowerCase()) ??
      doctors[0],
    [doctors, currentUser],
  );

  const patientSummaries = useMemo(() => {
    const docAppointments = appointments.filter((a) => a.doctorId === activeDoctor?.id);
    const map = new Map<string, DoctorPatientSummary>();

    for (const apt of docAppointments) {
      const existing = map.get(apt.patientId);
      const patientRx = prescriptions.find(
        (rx) => rx.patientId === apt.patientId && rx.doctorId === activeDoctor?.id,
      );
      if (!existing) {
        map.set(apt.patientId, {
          patientId: apt.patientId,
          patientName: apt.patientName,
          patientPhone: apt.patientPhone,
          totalVisits: 1,
          lastVisitDate: apt.date,
          latestDiagnosis: patientRx?.diagnosis ?? 'Pending clinical assessment',
        });
      } else {
        existing.totalVisits += 1;
        if (apt.date > existing.lastVisitDate) {
          existing.lastVisitDate = apt.date;
        }
      }
    }

    const q = searchQuery.trim().toLowerCase();
    return Array.from(map.values()).filter(
      (p) =>
        !q ||
        p.patientName.toLowerCase().includes(q) ||
        p.latestDiagnosis.toLowerCase().includes(q) ||
        p.patientPhone.toLowerCase().includes(q),
    );
  }, [appointments, prescriptions, activeDoctor, searchQuery]);

  const columns: TableColumn<DoctorPatientSummary>[] = [
    {
      key: 'name',
      header: 'Patient',
      render: (row) => (
        <div>
          <p className="font-bold text-[#0F172A]">{row.patientName}</p>
          <p className="text-xs text-[#475569]">{row.patientPhone}</p>
        </div>
      ),
    },
    {
      key: 'visits',
      header: 'Visits With You',
      render: (row) => <Badge tone="brand">{row.totalVisits} visit(s)</Badge>,
    },
    {
      key: 'lastVisit',
      header: 'Latest Visit',
      render: (row) => <span className="text-xs font-medium text-[#0F172A]">{formatDate(row.lastVisitDate)}</span>,
    },
    {
      key: 'diagnosis',
      header: 'Latest Recorded Diagnosis',
      render: (row) => <span className="text-xs font-semibold text-[#475569]">{row.latestDiagnosis}</span>,
    },
    {
      key: 'action',
      header: 'Clinical History',
      align: 'right',
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          leftIcon={<History className="h-3.5 w-3.5" />}
          onClick={() => setSelectedPatient(row)}
        >
          View EHR History
        </Button>
      ),
    },
  ];

  const modalAppointments = useMemo(
    () =>
      selectedPatient
        ? appointments.filter((a) => a.patientId === selectedPatient.patientId)
        : [],
    [appointments, selectedPatient],
  );

  const modalPrescriptions = useMemo(
    () =>
      selectedPatient
        ? prescriptions.filter((rx) => rx.patientId === selectedPatient.patientId)
        : [],
    [prescriptions, selectedPatient],
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Physician Panel
            </p>
            <h1 className="text-2xl font-extrabold text-[#0F172A]">
              My Assigned Patients ({patientSummaries.length})
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Review clinical timelines, past diagnoses, and prescribed medications per patient.
            </p>
          </div>
        </div>

        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient name, phone, or diagnosis..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
            />
          </div>
          <span className="text-xs font-semibold text-[#475569]">
            Attending: {activeDoctor?.name}
          </span>
        </Card>

        <Table
          columns={columns}
          data={patientSummaries}
          rowKey={(row) => row.patientId}
          emptyState={
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No matching patients"
              description="Try clearing your search query to view all assigned patients."
            />
          }
        />
      </div>

      <PatientHistoryModal
        patientName={selectedPatient?.patientName ?? ''}
        patientPhone={selectedPatient?.patientPhone}
        appointments={modalAppointments}
        prescriptions={modalPrescriptions}
        isOpen={selectedPatient !== null}
        onClose={() => setSelectedPatient(null)}
      />
    </DashboardLayout>
  );
}

