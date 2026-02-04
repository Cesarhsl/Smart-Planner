import React, { useState, useMemo } from 'react';
import { format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Plus, Sunrise, Sun, Sunset, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DateWidget } from '@/components/widgets/DateWidget';
import { WeatherWidget } from '@/components/widgets/WeatherWidget';
import { NewsWidget } from '@/components/widgets/NewsWidget';
import { TaskCard } from '@/components/TaskCard';
import { TaskModal } from '@/components/TaskModal';
import { useTasks } from '@/contexts/TaskContext';
import { Task } from '@/types/task';
import { parseTimeToMinutes, getTasksForDate } from '@/lib/taskUtils';
import { cn } from '@/lib/utils';

const TIME_PERIODS = [
  { label: 'Manhã', icon: Sunrise, start: 6, end: 12 },
  { label: 'Tarde', icon: Sun, start: 12, end: 18 },
  { label: 'Noite', icon: Sunset, start: 18, end: 0 },
  { label: 'Madrugada', icon: Moon, start: 0, end: 6 },
];

export default function TodayPage() {
  const { tasks } = useTasks();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  
  const todayTasks = useMemo(() => {
    return getTasksForDate(tasks, today);
  }, [tasks, today]);

  const tasksByPeriod = useMemo(() => {
    return TIME_PERIODS.map(period => {
      const periodTasks = todayTasks.filter(task => {
        const startMins = parseTimeToMinutes(task.startTime);
        const startHour = Math.floor(startMins / 60);
        
        if (period.start < period.end) {
          return startHour >= period.start && startHour < period.end;
        } else {
          // Handle overnight period (madrugada)
          return startHour >= period.start || startHour < period.end;
        }
      });
      
      return { ...period, tasks: periodTasks };
    });
  }, [todayTasks]);

  const completedCount = todayTasks.filter(t => t.completed).length;
  const totalCount = todayTasks.length;

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingTask(undefined);
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Hoje</h1>
          <p className="text-muted-foreground mt-0.5">
            {totalCount === 0 
              ? 'Nenhuma tarefa agendada' 
              : `${completedCount} de ${totalCount} tarefas concluídas`
            }
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="gap-2 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Nova Tarefa
        </Button>
      </div>

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <DateWidget />
        <WeatherWidget />
        <NewsWidget />
      </div>

      {/* Timeline */}
      <div className="space-y-6">
        {tasksByPeriod.map(period => {
          const Icon = period.icon;
          const hasTasks = period.tasks.length > 0;
          
          return (
            <div key={period.label}>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Icon className="w-5 h-5 text-muted-foreground" />
                <h2 className="font-medium">{period.label}</h2>
                <span className="text-sm text-muted-foreground">
                  ({period.start}h - {period.end}h)
                </span>
                {hasTasks && (
                  <span className="sm:ml-auto text-sm text-muted-foreground">
                    {period.tasks.length} tarefa{period.tasks.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              
              {hasTasks ? (
                <div className="space-y-2 pl-7">
                  {period.tasks.map(task => (
                    <TaskCard key={task.id} task={task} onEdit={handleEdit} />
                  ))}
                </div>
              ) : (
                <div className="pl-7">
                  <p className="text-sm text-muted-foreground italic">
                    Nenhuma tarefa neste período
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {totalCount === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Sun className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-lg mb-2">Seu dia está livre!</h3>
          <p className="text-muted-foreground mb-4">
            Comece adicionando uma tarefa para hoje.
          </p>
          <Button onClick={() => setModalOpen(true)} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Tarefa
          </Button>
        </div>
      )}

      <TaskModal
        open={modalOpen}
        onClose={handleCloseModal}
        task={editingTask}
        defaultDate={today}
      />
    </div>
  );
}
