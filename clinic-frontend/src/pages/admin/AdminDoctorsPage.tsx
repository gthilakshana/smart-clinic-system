import { Stethoscope, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FeeTierBadge } from '../../components/appointments/StatusBadge';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DoctorAvatar } from '../../components/common/DoctorAvatar';
import { EmptyState } from '../../components/common/EmptyState';
import { Table, type TableColumn } from '../../components/common/Table';
import { AddDoctorModal } from '../../components/dashboard/AddDoctorModal';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic, type AddDoctorInput } from '../../context/ClinicContext';
import type { ConsultationFeeTier, Doctor } from '../../types/clinic';
import { formatCurrency } from '../../utils/formatters';

export function AdminDoctorsPage() {
  const { currentUser, registerDoctorUser } = useAuth();
  const { doctors, addDoctor, toggleDoctorAvailability } = useClinic();

  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'ALL' | ConsultationFeeTier>('ALL');
  const [isAddDoctorOpen, setIsAddDoctorOpen] = useState(false);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesTier = tierFilter === 'ALL' || doc.feeTier === tierFilter;
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.email.toLowerCase().includes(q);
      return matchesTier && matchesQuery;
    });
  }, [doctors, searchQuery, tierFilter]);

  const handleAddDoctor = (input: AddDoctorInput) => {
    const created = addDoctor(input, currentUser?.name ?? 'Clinic Admin');
    registerDoctorUser(created.name, created.email, created.id);
  };

  const columns: TableColumn<Doctor>[] = [
    {
      key: 'name',
      header: 'Physician',
      render: (doc) => (
        <div className="flex items-center gap-3">
          <DoctorAvatar name={doc.name} avatarUrl={doc.avatarUrl} size="sm" />
          <div>
            <p className="font-bold text-[#0F172A]">{doc.name}</p>
            <p className="text-xs text-[#475569]">{doc.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'specialization',
      header: 'Specialty & Suite',
      render: (doc) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{doc.specialization}</p>
          <p className="text-xs text-[#475569]">{doc.roomNumber}</p>
        </div>
      ),
    },
    {
      key: 'tier',
      header: 'Consultation Tier',
      render: (doc) => <FeeTierBadge tier={doc.feeTier} />,
    },
    {
      key: 'fee',
      header: 'Base Fee',
      render: (doc) => (
        <span className="font-extrabold text-[#0F172A]">{formatCurrency(doc.baseFee)}</span>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule Days',
      render: (doc) => (
        <div className="flex flex-wrap gap-1">
          {doc.scheduleDays.map((day) => (
            <Badge key={day} tone="neutral" className="text-[11px]">
              {day}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'duty',
      header: 'Duty Status',
      align: 'right',
      render: (doc) => (
        <Button
          size="sm"
          variant={doc.isAvailableToday ? 'outline' : 'secondary'}
          onClick={() => toggleDoctorAvailability(doc.id, currentUser?.name ?? 'Clinic Admin')}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              doc.isAvailableToday ? 'bg-[#059669]' : 'bg-[#94A3B8]'
            }`}
          />
          <span>{doc.isAvailableToday ? 'On Duty Today' : 'Off Duty'}</span>
        </Button>
      ),
    },
  ];

  return (
    <AdminLayout
      pageTitle="Doctors & Roster"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search physician name, specialty, or email..."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F172A]">
              Physician Roster &amp; Schedules ({doctors.length})
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Onboard specialists, manage consultation tiers, and toggle today&apos;s duty status.
            </p>
          </div>

          <Button
            variant="primary"
            leftIcon={<UserPlus className="h-4 w-4" />}
            onClick={() => setIsAddDoctorOpen(true)}
          >
            Add New Doctor
          </Button>
        </div>

        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'Standard', 'Specialist', 'Emergency'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  tierFilter === tier
                    ? 'bg-[#0F4C81] text-white'
                    : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]',
                ].join(' ')}
              >
                {tier === 'ALL' ? 'All Tiers' : `${tier} Tier`}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-[#475569]">
            Showing {filteredDoctors.length} of {doctors.length} physicians
          </span>
        </Card>

        <Table
          columns={columns}
          data={filteredDoctors}
          rowKey={(doc) => doc.id}
          emptyState={
            <EmptyState
              icon={<Stethoscope className="h-5 w-5" />}
              title="No doctors match your filter"
              description="Try resetting your search query or consultation tier filter."
            />
          }
        />
      </div>

      <AddDoctorModal
        isOpen={isAddDoctorOpen}
        onClose={() => setIsAddDoctorOpen(false)}
        onAddDoctor={handleAddDoctor}
      />
    </AdminLayout>
  );
}

