import React, { useState, useMemo } from 'react';
import { format, addDays, startOfWeek, isToday, isSameDay, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskModal } from '@/components/TaskModal';
import { TaskIcon } from '@/components/IconSelector';
import { PriorityBadge } from '@/components/PriorityBadge';
import { useTasks } from '@/contexts/TaskContext';
import { Task } from '@/types/task';
import { parseTimeToMinutes, getTasksForDate } from '@/lib/taskUtils';
import { cn } from '@/lib/utils';

type ViewMode = 'day' | 'week';

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6); // 6:00 to 21:00

export default function CalendarPage() {
  const { tasks } = useTasks();
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [selectedDate, setSelectedDate] = useState<string | undefined>();

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const displayDays = viewMode === 'week' ? weekDays : [currentDate];

  const navigate = (direction: 'prev' | 'next') => {
    const days = viewMode === 'week' ? 7 : 1;
    setCurrentDate(prev => 
      direction === 'next' ? addDays(prev, days) : addDays(prev, -days)
    );
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleDayClick = (date: Date, hour?: number) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    setSelectedDate(dateStr);
    setModalOpen(true);
  };

  const handleTaskClick = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingTask(undefined);
    setSelectedDate(undefined);
  };

  const getTaskPosition = (task: Task) => {
    const startMins = parseTimeToMinutes(task.startTime);
    const endMins = parseTimeToMinutes(task.endTime);
    const startHour = 6;
    const top = ((startMins - startHour * 60) / 60) * 64; // 64px per hour
    const height = ((endMins - startMins) / 60) * 64;
    return { top: Math.max(0, top), height: Math.max(24, height) };
  };

  return (
    <div className="p-6 lg:p-8 h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <h1 className="text-2xl font-semibold">Calendário</h1>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={viewMode === 'day' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('day')}
            >
              Dia
            </Button>
            <Button
              variant={viewMode === 'week' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('week')}
            >
              Semana
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToToday}>
            Hoje
          </Button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => navigate('prev')}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="min-w-[140px] sm:min-w-[180px] text-center font-medium text-sm sm:text-base">
              {viewMode === 'week'
                ? `${format(weekDays[0], "d 'de' MMM", { locale: ptBR })} - ${format(weekDays[6], "d 'de' MMM", { locale: ptBR })}`
                : format(currentDate, "d 'de' MMMM, yyyy", { locale: ptBR })
              }
            </span>
            <Button variant="ghost" size="icon" onClick={() => navigate('next')}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <Button onClick={() => setModalOpen(true)} className="gap-2 w-full sm:w-auto sm:ml-2">
            <Plus className="w-4 h-4" />
            Nova Tarefa
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Day Headers */}
            <div className="flex border-b border-border">
              <div className="w-16 flex-shrink-0" /> {/* Time column */}
              {displayDays.map(day => {
                const dayStr = format(day, 'yyyy-MM-dd');
                const dayTasks = getTasksForDate(tasks, dayStr);
                const today = isToday(day);
                
                return (
                  <div
                    key={dayStr}
                    className={cn(
                      'flex-1 py-3 text-center border-l border-border first:border-l-0',
                      today && 'bg-primary/5'
                    )}
                  >
                    <p className="text-xs text-muted-foreground uppercase">
                      {format(day, 'EEE', { locale: ptBR })}
                    </p>
                    <p className={cn(
                      'text-lg font-medium mt-0.5',
                      today && 'text-primary'
                    )}>
                      {format(day, 'd')}
                    </p>
                    {dayTasks.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {dayTasks.length} tarefa{dayTasks.length > 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Time Grid */}
            <div className="flex overflow-y-auto" style={{ maxHeight: 'calc(100vh - 280px)' }}>
              {/* Time labels */}
              <div className="w-16 flex-shrink-0">
                {HOURS.map(hour => (
                  <div
                    key={hour}
                    className="h-16 text-xs text-muted-foreground text-right pr-2 relative"
                  >
                    <span className="absolute -top-2 right-2">
                      {hour.toString().padStart(2, '0')}:00
                    </span>
                  </div>
                ))}
              </div>

              {/* Day columns */}
              {displayDays.map(day => {
                const dayStr = format(day, 'yyyy-MM-dd');
                const dayTasks = getTasksForDate(tasks, dayStr);
                const today = isToday(day);

                return (
                  <div
                    key={dayStr}
                    className={cn(
                      'flex-1 relative border-l border-border',
                      today && 'bg-primary/5'
                    )}
                    onClick={() => handleDayClick(day)}
                  >
                    {/* Hour lines */}
                    {HOURS.map(hour => (
                      <div
                        key={hour}
                        className="h-16 border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                      />
                    ))}

                    {/* Tasks */}
                    {dayTasks.map(task => {
                      const { top, height } = getTaskPosition(task);
                      
                      return (
                        <div
                          key={task.id}
                          className={cn(
                            'absolute left-1 right-1 rounded-md px-2 py-1 cursor-pointer transition-all hover:shadow-md overflow-hidden',
                            task.completed 
                              ? 'bg-muted text-muted-foreground' 
                              : 'bg-primary/90 text-primary-foreground',
                            task.hasConflict && !task.conflictAck && 'border-2 border-conflict'
                          )}
                          style={{ top, height }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTaskClick(task);
                          }}
                        >
                          <div className="flex items-center gap-1">
                            <TaskIcon icon={task.icon} className="w-3 h-3 flex-shrink-0" />
                            <span className="text-xs font-medium truncate">
                              {task.title}
                            </span>
                          </div>
                          {height > 32 && (
                            <p className="text-[10px] opacity-80 mt-0.5">
                              {task.startTime} - {task.endTime}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <TaskModal
        open={modalOpen}
        onClose={handleCloseModal}
        task={editingTask}
        defaultDate={selectedDate || format(currentDate, 'yyyy-MM-dd')}
      />
    </div>
  );
}
