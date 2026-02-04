import React from 'react';
import { Task } from '@/types/task';
import { TaskIcon } from '@/components/IconSelector';
import { PriorityBadge, ConflictBadge } from '@/components/PriorityBadge';
import { formatDuration } from '@/lib/taskUtils';
import { Check, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTasks } from '@/contexts/TaskContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  compact?: boolean;
}

export function TaskCard({ task, onEdit, compact = false }: TaskCardProps) {
  const { toggleComplete, deleteTask } = useTasks();

  return (
    <div
      className={cn(
        'task-card group',
        task.hasConflict && !task.conflictAck && 'has-conflict',
        task.hasConflict && task.conflictAck && 'conflict-ack',
        task.completed && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Completion checkbox */}
        <button
          onClick={() => toggleComplete(task.id)}
          className={cn(
            'flex items-center justify-center w-5 h-5 rounded-full border-2 transition-all flex-shrink-0 mt-0.5',
            task.completed
              ? 'bg-primary border-primary text-primary-foreground'
              : 'border-border hover:border-primary'
          )}
        >
          {task.completed && <Check className="w-3 h-3" />}
        </button>

        {/* Task content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <TaskIcon icon={task.icon} className="text-muted-foreground flex-shrink-0" />
            <h3 className={cn(
              'font-medium truncate',
              task.completed && 'line-through text-muted-foreground'
            )}>
              {task.title}
            </h3>
          </div>

          {!compact && task.description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-x-2 gap-y-1 mt-2 flex-wrap">
            <span className="text-xs text-muted-foreground">
              {task.startTime} - {task.endTime}
            </span>
            <span className="text-xs text-muted-foreground">
              ({formatDuration(task.startTime, task.endTime)})
            </span>
            <PriorityBadge score={task.priorityScore} />
            {task.hasConflict && (
              <ConflictBadge acknowledged={task.conflictAck} />
            )}
          </div>

          {!compact && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {task.tags.map(tag => (
                <span
                  key={tag}
                  className="px-1.5 py-0.5 text-xs bg-muted rounded-md text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <button className="p-1 rounded hover:bg-muted opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity flex-shrink-0">
              <MoreVertical className="w-4 h-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(task)}>
              <Pencil className="w-4 h-4 mr-2" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => deleteTask(task.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
