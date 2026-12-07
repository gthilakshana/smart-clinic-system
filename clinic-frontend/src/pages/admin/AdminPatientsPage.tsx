import { Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { Table, type TableColumn } from '../../components/common/Table';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import type { User } from '../../types/clinic';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function AdminPatientsPage() {
  const { users } = useAuth();
  const { appointments, billings } = useClinic();
  const [searchQuery, setSearchQuery] = useState('');

  const patients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users
      .filter((u) => u.role === 'PATIENT')
      .filter(
        (u) =>
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.phone ?? '').toLowerCase().includes(q),
      );
  }, [users, searchQuery]);

  const columns: TableColumn<User>[] = [
    {
      key: 'name',
      header: 'Patient',
      render: (pat) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#0F4C81]">
            {pat.avatarInitials}
          </div>
          <div>
            <p className="font-bold text-[#0F172A]">{pat.name}</p>
            <p className="text-xs font-mono text-[#475569]">{pat.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (pat) => (
        <div>
          <p className="text-xs font-medium text-[#0F172A]">{pat.email}</p>
          <p className="text-xs text-[#475569]">{pat.phone ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'demographics',
      header: 'Age / Gender',
      render: (pat) => (
        <span className="text-xs font-medium text-[#0F172A]">
          {pat.age ? `${pat.age} yrs` : '—'} • {pat.gender ?? 'Not specified'}
        </span>
      ),
    },
    {
      key: 'visits',
      header: 'Total Visits',
      render: (pat) => {
        const count = appointments.filter((a) => a.patientId === pat.id).length;
        return <Badge tone="brand">{count} visit(s)</Badge>;
      },
    },
    {
      key: 'balance',
      header: 'Balance Due',
      align: 'right',
      render: (pat) => {
        const due = billings
          .filter((b) => b.patientId === pat.id && b.paymentStatus !== 'PAID')
          .reduce((sum, b) => sum + b.totalAmount, 0);
        return (
          <span className={`font-bold ${due > 0 ? 'text-[#D97706]' : 'text-[#059669]'}`}>
            {formatCurrency(due)}
          </span>
        );
      },
    },
    {
      key: 'joined',
      header: 'Registered',
      align: 'right',
      render: (pat) => <span className="text-xs text-[#475569]">{formatDate(pat.createdAt)}</span>,
    },
  ];

  return (
    <AdminLayout
      pageTitle="Patient Directory"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search patient name, email, or phone..."
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">
            Registered Patients ({patients.length})
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Directory of enrolled patients, visit counts, and outstanding billing balances.
          </p>
        </div>

        <Table
          columns={columns}
          data={patients}
          rowKey={(pat) => pat.id}
          emptyState={
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No matching patients"
              description="Try clearing your search filter to view all registered patients."
            />
          }
        />
      </div>
    </AdminLayout>
  );
}

