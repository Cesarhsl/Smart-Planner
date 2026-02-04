import React from 'react';
import { cn } from '@/lib/utils';
import { getPriorityLevel, getPriorityLabel } from '@/lib/taskUtils';

interface PriorityBadgeProps {
  score: number;
  showLabel?: boolean;
  className?: string;
}

export function PriorityBadge({ score, showLabel = true, className }: PriorityBadgeProps) {
  const level = getPriorityLevel(score);
  const label = getPriorityLabel(level);
  
  return (
    <span className={cn('priority-badge', `priority-${level}`, className)}>
      {showLabel ? label : score}
    </span>
  );
}

interface ConflictBadgeProps {
  acknowledged?: boolean;
  className?: string;
}

export function ConflictBadge({ acknowledged, className }: ConflictBadgeProps) {
  return (
    <span className={cn('conflict-badge', acknowledged && 'conflict-ack', className)}>
      {acknowledged ? 'Conflito reconhecido' : 'Conflito de horário'}
    </span>
  );
}
