import React from 'react';
import { CheckCircle2, XCircle, Clock, Loader2, Circle } from 'lucide-react';
import { EXECUTION_STATUS } from '../../utils/constants';

const CONFIG = {
  [EXECUTION_STATUS.IDLE]:    { label: 'Idle',     cls: 'text-muted',        Icon: Circle,        dot: 'bg-muted' },
  [EXECUTION_STATUS.RUNNING]: { label: 'Running',  cls: 'text-accent-light', Icon: Loader2,       dot: 'bg-accent animate-pulse', spin: true },
  [EXECUTION_STATUS.SUCCESS]: { label: 'Success',  cls: 'text-success',      Icon: CheckCircle2,  dot: 'bg-success' },
  [EXECUTION_STATUS.ERROR]:   { label: 'Error',    cls: 'text-error',        Icon: XCircle,       dot: 'bg-error' },
  [EXECUTION_STATUS.TIMEOUT]: { label: 'Timeout',  cls: 'text-warning',      Icon: Clock,         dot: 'bg-warning' },
};

export default function StatusBadge({ status, showLabel = true }) {
  const cfg = CONFIG[status] || CONFIG[EXECUTION_STATUS.IDLE];
  const { label, cls, Icon, dot, spin } = cfg;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {showLabel && label}
    </span>
  );
}
