import { Activity, AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { AuditLog } from '../../types/clinic';
import { formatDateTime } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Card, CardHeader } from '../common/Card';

interface ActivityFeedProps {
  logs: AuditLog[];
  limit?: number;
}

const SEVERITY_ICON = {
  info: { icon: Info, classes: 'bg-[#EFF6FF] text-[#0F4C81]' },
  success: { icon: CheckCircle2, classes: 'bg-[#ECFDF5] text-[#059669]' },
  warning: { icon: AlertTriangle, classes: 'bg-[#FFFBEB] text-[#D97706]' },
  danger: { icon: XCircle, classes: 'bg-[#FEF2F2] text-[#DC2626]' },
};

export function ActivityFeed({ logs, limit = 10 }: ActivityFeedProps) {
  const visibleLogs = logs.slice(0, limit);

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E8F0]">
        <CardHeader
          title="System Activity & Audit Log"
          subtitle="Real-time feed of bookings, status updates, doctor onboarding & payments"
          action={
            <Badge tone="brand">
              <Activity className="h-3 w-3" />
              <span>{logs.length} Events</span>
            </Badge>
          }
        />
      </div>

      <div className="divide-y divide-[#E2E8F0] max-h-[460px] overflow-y-auto">
        {visibleLogs.map((log) => {
          const config = SEVERITY_ICON[log.severity];
          const Icon = config.icon;
          return (
            <div key={log.id} className="flex items-start gap-3.5 px-5 py-3.5 hover:bg-[#F8FAFC]">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${config.classes}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0F172A]">{log.title}</p>
                  <span className="text-[11px] font-medium text-[#475569]">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                  {log.description}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#0F172A]">
                    {log.actorName}
                  </span>
                  <Badge tone="neutral" className="text-[10px] px-2 py-0">
                    {log.actorRole}
                  </Badge>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

