import React, { useState, useMemo } from 'react';
import { format, parseISO, isAfter, isBefore, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Plus, Search, Filter, SortAsc, CheckCircle2, Circle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TaskCard } from '@/components/TaskCard';
import { TaskModal } from '@/components/TaskModal';
import { useTasks } from '@/contexts/TaskContext';
import { Task } from '@/types/task';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type SortBy = 'date' | 'priority' | 'title';
type FilterBy = 'all' | 'today' | 'upcoming' | 'completed' | 'conflicts';

export default function TasksPage() {
  const { tasks } = useTasks();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('date');
  const [filterBy, setFilterBy] = useState<FilterBy>('all');

  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    const today = format(new Date(), 'yyyy-MM-dd');

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(task =>
        task.title.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Apply category filter
    switch (filterBy) {
      case 'today':
        result = result.filter(task => task.date === today);
        break;
      case 'upcoming':
        result = result.filter(task => 
          isAfter(parseISO(task.date), new Date()) && !task.completed
        );
        break;
      case 'completed':
        result = result.filter(task => task.completed);
        break;
      case 'conflicts':
        result = result.filter(task => task.hasConflict && !task.conflictAck);
        break;
    }

    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          return b.priorityScore - a.priorityScore;
        case 'title':
          return a.title.localeCompare(b.title);
        case 'date':
        default:
          const dateCompare = a.date.localeCompare(b.date);
          if (dateCompare !== 0) return dateCompare;
          return a.startTime.localeCompare(b.startTime);
      }
    });

    return result;
  }, [tasks, searchQuery, sortBy, filterBy]);

  // Group tasks by date
  const groupedTasks = useMemo(() => {
    const groups: Record<string, Task[]> = {};
    
    filteredTasks.forEach(task => {
      if (!groups[task.date]) {
        groups[task.date] = [];
      }
      groups[task.date].push(task);
    });

    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredTasks]);

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingTask(undefined);
  };

  const stats = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return {
      total: tasks.length,
      today: tasks.filter(t => t.date === today).length,
      completed: tasks.filter(t => t.completed).length,
      conflicts: tasks.filter(t => t.hasConflict && !t.conflictAck).length,
    };
  }, [tasks]);

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Todas as Tarefas</h1>
          <p className="text-muted-foreground mt-0.5">
            {stats.total} tarefas no total • {stats.completed} concluídas
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="gap-2 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Nova Tarefa
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <button
          onClick={() => setFilterBy('all')}
          className={`widget-card text-left ${filterBy === 'all' ? 'ring-2 ring-primary' : ''}`}
        >
          <div className="flex items-center gap-2">
            <Circle className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Total</span>
          </div>
          <p className="text-2xl font-semibold mt-2">{stats.total}</p>
        </button>
        
        <button
          onClick={() => setFilterBy('today')}
          className={`widget-card text-left ${filterBy === 'today' ? 'ring-2 ring-primary' : ''}`}
        >
          <div className="flex items-center gap-2">
            <Circle className="w-5 h-5 text-primary" />
            <span className="text-sm text-muted-foreground">Hoje</span>
          </div>
          <p className="text-2xl font-semibold mt-2">{stats.today}</p>
        </button>
        
        <button
          onClick={() => setFilterBy('completed')}
          className={`widget-card text-left ${filterBy === 'completed' ? 'ring-2 ring-primary' : ''}`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-success" />
            <span className="text-sm text-muted-foreground">Concluídas</span>
          </div>
          <p className="text-2xl font-semibold mt-2">{stats.completed}</p>
        </button>
        
        <button
          onClick={() => setFilterBy('conflicts')}
          className={`widget-card text-left ${filterBy === 'conflicts' ? 'ring-2 ring-primary' : ''}`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-conflict" />
            <span className="text-sm text-muted-foreground">Conflitos</span>
          </div>
          <p className="text-2xl font-semibold mt-2">{stats.conflicts}</p>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar tarefas..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={filterBy} onValueChange={(v) => setFilterBy(v as FilterBy)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="today">Hoje</SelectItem>
            <SelectItem value="upcoming">Próximas</SelectItem>
            <SelectItem value="completed">Concluídas</SelectItem>
            <SelectItem value="conflicts">Com conflitos</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SortAsc className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Por data</SelectItem>
            <SelectItem value="priority">Por prioridade</SelectItem>
            <SelectItem value="title">Por título</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-lg mb-2">Nenhuma tarefa encontrada</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery 
              ? 'Tente buscar por outros termos'
              : 'Comece adicionando sua primeira tarefa'
            }
          </p>
          {!searchQuery && (
            <Button onClick={() => setModalOpen(true)} variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Tarefa
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {groupedTasks.map(([date, dateTasks]) => (
            <div key={date}>
              <h3 className="text-sm font-medium text-muted-foreground mb-3 sticky top-0 bg-background py-2">
                {isToday(parseISO(date))
                  ? 'Hoje'
                  : format(parseISO(date), "EEEE, d 'de' MMMM", { locale: ptBR })
                }
              </h3>
              <div className="space-y-2">
                {dateTasks.map(task => (
                  <TaskCard key={task.id} task={task} onEdit={handleEdit} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <TaskModal
        open={modalOpen}
        onClose={handleCloseModal}
        task={editingTask}
      />
    </div>
  );
}
