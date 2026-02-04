import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconSelector, TaskIcon } from '@/components/IconSelector';
import { useTasks } from '@/contexts/TaskContext';
import { Task, TaskFormData } from '@/types/task';
import { isValidTimeRange, formatDuration } from '@/lib/taskUtils';
import { AlertTriangle, Clock, X, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  task?: Task;
  defaultDate?: string;
}

const initialFormData: TaskFormData = {
  title: '',
  description: '',
  date: format(new Date(), 'yyyy-MM-dd'),
  startTime: '09:00',
  endTime: '10:00',
  icon: 'briefcase',
  tags: [],
  urgency: 3,
  impact: 3,
  notificationEnabled: false,
  notificationMinutesBefore: 10,
};

export function TaskModal({ open, onClose, task, defaultDate }: TaskModalProps) {
  const { addTask, updateTask, getTaskById, acknowledgeConflict, settings } = useTasks();
  const [formData, setFormData] = useState<TaskFormData>(initialFormData);
  const [conflicts, setConflicts] = useState<Task[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [showConflictWarning, setShowConflictWarning] = useState(false);
  const [conflictAcknowledged, setConflictAcknowledged] = useState(false);

  const isEditing = !!task;
  const notificationsEnabled = settings.notifications?.enabled;

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        date: task.date,
        startTime: task.startTime,
        endTime: task.endTime,
        icon: task.icon,
        tags: task.tags,
        urgency: task.urgency,
        impact: task.impact,
        notificationEnabled: task.notificationEnabled,
        notificationMinutesBefore: task.notificationMinutesBefore || settings.notifications?.defaultMinutesBefore || 10,
      });
      setConflictAcknowledged(task.conflictAck);
      if (task.hasConflict) {
        const conflictingTasks = task.conflictingTaskIds
          .map(id => getTaskById(id))
          .filter((t): t is Task => !!t);
        setConflicts(conflictingTasks);
        setShowConflictWarning(!task.conflictAck);
      }
    } else {
      setFormData({
        ...initialFormData,
        date: defaultDate || format(new Date(), 'yyyy-MM-dd'),
        notificationEnabled: notificationsEnabled,
        notificationMinutesBefore: settings.notifications?.defaultMinutesBefore || 10,
      });
      setConflicts([]);
      setShowConflictWarning(false);
      setConflictAcknowledged(false);
    }
  }, [task, defaultDate, open, getTaskById, settings, notificationsEnabled]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('O título é obrigatório');
      return;
    }

    if (!isValidTimeRange(formData.startTime, formData.endTime)) {
      toast.error('O horário de início deve ser anterior ao horário de fim');
      return;
    }

    if (isEditing && task) {
      const result = updateTask(task.id, formData);
      setConflicts(result.conflicts);
      
      if (result.conflicts.length > 0) {
        setShowConflictWarning(true);
        if (conflictAcknowledged) {
          acknowledgeConflict(task.id);
          toast.success('Tarefa atualizada!');
          onClose();
        }
      } else {
        toast.success('Tarefa atualizada!');
        onClose();
      }
    } else {
      const result = addTask(formData);
      setConflicts(result.conflicts);
      
      if (result.conflicts.length > 0) {
        setShowConflictWarning(true);
        if (conflictAcknowledged) {
          acknowledgeConflict(result.task.id);
          toast.success('Tarefa criada!');
          onClose();
        }
      } else {
        toast.success('Tarefa criada!');
        onClose();
      }
    }
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, tagInput.trim()],
        }));
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag),
    }));
  };

  const handleClose = () => {
    setFormData(initialFormData);
    setConflicts([]);
    setShowConflictWarning(false);
    setConflictAcknowledged(false);
    setTagInput('');
    onClose();
  };

  const duration = isValidTimeRange(formData.startTime, formData.endTime)
    ? formatDuration(formData.startTime, formData.endTime)
    : null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TaskIcon icon={formData.icon} className="w-5 h-5" />
            {isEditing ? 'Editar Tarefa' : 'Nova Tarefa'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Ex: Reunião com cliente"
              className="mt-1.5"
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Detalhes adicionais..."
              className="mt-1.5 min-h-[80px]"
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="date">Data</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="startTime">Início</Label>
              <Input
                id="startTime"
                type="time"
                value={formData.startTime}
                onChange={e => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="endTime">Fim</Label>
              <Input
                id="endTime"
                type="time"
                value={formData.endTime}
                onChange={e => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                className="mt-1.5"
              />
            </div>
          </div>

          {duration && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              Duração: {duration}
            </div>
          )}

          {/* Urgency and Impact */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Urgência: {formData.urgency}</Label>
              <input
                type="range"
                min={1}
                max={5}
                value={formData.urgency}
                onChange={e => setFormData(prev => ({ ...prev, urgency: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 }))}
                className="w-full mt-2 accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Baixa</span>
                <span>Alta</span>
              </div>
            </div>
            <div>
              <Label>Impacto: {formData.impact}</Label>
              <input
                type="range"
                min={1}
                max={5}
                value={formData.impact}
                onChange={e => setFormData(prev => ({ ...prev, impact: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 }))}
                className="w-full mt-2 accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Baixo</span>
                <span>Alto</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="Pressione Enter para adicionar"
              className="mt-1.5"
            />
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {formData.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Icon Selector */}
          <div>
            <Label>Ícone</Label>
            <div className="mt-1.5 p-3 bg-muted/50 rounded-lg max-h-48 overflow-y-auto">
              <IconSelector
                value={formData.icon}
                onChange={icon => setFormData(prev => ({ ...prev, icon }))}
              />
            </div>
          </div>

          {/* Notification Toggle */}
          {notificationsEnabled && (
            <div className="p-4 bg-muted/30 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                  <Label htmlFor="notification-toggle" className="cursor-pointer">
                    Lembrete
                  </Label>
                </div>
                <Switch
                  id="notification-toggle"
                  checked={formData.notificationEnabled}
                  onCheckedChange={checked => setFormData(prev => ({ ...prev, notificationEnabled: checked }))}
                />
              </div>
              
              {formData.notificationEnabled && (
                <div>
                  <Label htmlFor="notification-time" className="text-sm">Avisar com antecedência</Label>
                  <Select
                    value={formData.notificationMinutesBefore?.toString() || '10'}
                    onValueChange={value => setFormData(prev => ({ 
                      ...prev, 
                      notificationMinutesBefore: parseInt(value) 
                    }))}
                  >
                    <SelectTrigger className="w-full mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 minutos antes</SelectItem>
                      <SelectItem value="10">10 minutos antes</SelectItem>
                      <SelectItem value="15">15 minutos antes</SelectItem>
                      <SelectItem value="30">30 minutos antes</SelectItem>
                      <SelectItem value="60">1 hora antes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

          {/* Conflict Warning */}
          {showConflictWarning && conflicts.length > 0 && (
            <div className="p-4 bg-conflict-muted rounded-lg border border-conflict/30">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-conflict flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-conflict">Conflito de Horário Detectado</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Esta tarefa conflita com:
                  </p>
                  <ul className="mt-2 space-y-1">
                    {conflicts.map(c => (
                      <li key={c.id} className="text-sm flex items-center gap-2">
                        <TaskIcon icon={c.icon} className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{c.title}</span>
                        <span className="text-muted-foreground">
                          ({c.startTime} - {c.endTime})
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-2 mt-3">
                    <Checkbox
                      id="conflict-ack"
                      checked={conflictAcknowledged}
                      onCheckedChange={checked => setConflictAcknowledged(!!checked)}
                    />
                    <Label htmlFor="conflict-ack" className="text-sm cursor-pointer">
                      Estou ciente do conflito
                    </Label>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button 
              type="submit"
              disabled={showConflictWarning && conflicts.length > 0 && !conflictAcknowledged}
            >
              {isEditing ? 'Salvar' : 'Criar Tarefa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
