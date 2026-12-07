import { Activity } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Table, type TableColumn } from '../../components/common/Table';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useClinic } from '../../context/ClinicContext';
import type { AuditLog } from '../../types/clinic';
import { formatDateTime } from '../../utils/formatters';

type SeverityFilter = 'ALL' | AuditLog['severity'];

const SEVERITY_BADGE = {
  info: { tone: 'brand' as const, label: 'Info' },
  success: { tone: 'confirmed' as const, label: 'Success' },
  warning: { tone: 'pending' as const, label: 'Warning' },
  danger: { tone: 'cancelled' as const, label: 'Alert' },
};

export function AdminAuditLogsPage() {
  const { auditLogs } = useClinic();
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL');

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const matchesSeverity = severityFilter === 'ALL' || log.severity === severityFilter;
      const matchesQuery =
        !q ||
        log.title.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q);
      return matchesSeverity && matchesQuery;
    });
  }, [auditLogs, searchQuery, severityFilter]);

  const columns: TableColumn<AuditLog>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (log) => (
        <span className="text-xs font-mono text-[#475569] whitespace-nowrap">
          {formatDateTime(log.timestamp)}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (log) => {
        const cfg = SEVERITY_BADGE[log.severity];
        return (
          <Badge tone={cfg.tone} dot>
            {cfg.label}
          </Badge>
        );
      },
    },
    {
      key: 'event',
      header: 'Event & Details',
      render: (log) => (
        <div>
          <p className="text-sm font-bold text-[#0F172A]">{log.title}</p>
          <p className="text-xs text-[#475569] mt-0.5">{log.description}</p>
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      align: 'right',
      render: (log) => (
        <div className="text-right">
          <p className="text-xs font-bold text-[#0F172A]">{log.actorName}</p>
          <Badge tone="neutral" className="text-[10px] mt-0.5">
            {log.actorRole}
          </Badge>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      pageTitle="System Audit Logs"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search events, actors, or descriptions..."
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">
            System Audit &amp; Security Trail ({auditLogs.length})
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Immutable operational history of bookings, status transitions, roster changes, and
            payments.
          </p>
        </div>

        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'info', 'success', 'warning', 'danger'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition-colors',
                  severityFilter === sev
                    ? 'bg-[#0F4C81] text-white'
                    : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]',
                ].join(' ')}
              >
                {sev}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-[#475569]">
            {filteredLogs.length} log event(s)
          </span>
        </Card>

        <Table
          columns={columns}
          data={filteredLogs}
          rowKey={(log) => log.id}
          emptyState={
            <EmptyState
              icon={<Activity className="h-5 w-5" />}
              title="No audit events found"
              description="Try clearing your severity filter or search term."
            />
          }
        />
      </div>
    </AdminLayout>
  );
}

