import { Task, PriorityLevel } from '@/types/task';
import { format, isToday, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Calculate priority score based on the formula:
 * (impact * 2) + urgency + bonus
 * 
 * Bonus rules:
 * +2 if task has defined time
 * +3 if task is for today
 * -2 if duration > 3 hours (optional)
 */
export function calculatePriorityScore(
  impact: number,
  urgency: number,
  date: string,
  startTime?: string,
  endTime?: string
): number {
  let score = (impact * 2) + urgency;
  
  // +2 if task has defined time
  if (startTime && endTime) {
    score += 2;
    
    // Calculate duration and apply penalty if > 3 hours
    const start = parseTimeToMinutes(startTime);
    const end = parseTimeToMinutes(endTime);
    const durationHours = (end - start) / 60;
    
    if (durationHours > 3) {
      score -= 2;
    }
  }
  
  // +3 if task is for today
  if (isToday(parseISO(date))) {
    score += 3;
  }
  
  return Math.max(1, score); // Minimum score of 1
}

/**
 * Parse time string (HH:MM) to minutes since midnight
 */
export function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Format minutes to time string (HH:MM)
 */
export function formatMinutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * Check if two time ranges overlap
 * Overlap condition: startA < endB AND startB < endA
 */
export function doTimesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const startAMins = parseTimeToMinutes(startA);
  const endAMins = parseTimeToMinutes(endA);
  const startBMins = parseTimeToMinutes(startB);
  const endBMins = parseTimeToMinutes(endB);
  
  return startAMins < endBMins && startBMins < endAMins;
}

/**
 * Find conflicting tasks for a given task
 */
export function findConflictingTasks(
  task: Pick<Task, 'id' | 'date' | 'startTime' | 'endTime'>,
  allTasks: Task[]
): Task[] {
  return allTasks.filter(existingTask => {
    // Don't compare with itself
    if (existingTask.id === task.id) return false;
    
    // Must be on same date
    if (existingTask.date !== task.date) return false;
    
    // Check time overlap
    return doTimesOverlap(
      task.startTime,
      task.endTime,
      existingTask.startTime,
      existingTask.endTime
    );
  });
}

/**
 * Get priority level based on score
 */
export function getPriorityLevel(score: number): PriorityLevel {
  if (score >= 15) return 'critical';
  if (score >= 12) return 'high';
  if (score >= 8) return 'medium';
  if (score >= 5) return 'low';
  return 'minimal';
}

/**
 * Get priority label in Portuguese
 */
export function getPriorityLabel(level: PriorityLevel): string {
  const labels: Record<PriorityLevel, string> = {
    critical: 'Crítica',
    high: 'Alta',
    medium: 'Média',
    low: 'Baixa',
    minimal: 'Mínima',
  };
  return labels[level];
}

/**
 * Format duration from start and end time
 */
export function formatDuration(startTime: string, endTime: string): string {
  const startMins = parseTimeToMinutes(startTime);
  const endMins = parseTimeToMinutes(endTime);
  const durationMins = endMins - startMins;
  
  const hours = Math.floor(durationMins / 60);
  const mins = durationMins % 60;
  
  if (hours === 0) return `${mins}min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}min`;
}

/**
 * Get tasks for a specific date
 */
export function getTasksForDate(tasks: Task[], date: string): Task[] {
  return tasks
    .filter(task => task.date === date)
    .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Format date to display format
 */
export function formatDateDisplay(date: string): string {
  const parsed = parseISO(date);
  return format(parsed, "d 'de' MMMM", { locale: ptBR });
}

/**
 * Get weekday name in Portuguese
 */
export function getWeekdayName(date: string): string {
  const parsed = parseISO(date);
  return format(parsed, 'EEEE', { locale: ptBR });
}

/**
 * Validate that start time is before end time
 */
export function isValidTimeRange(startTime: string, endTime: string): boolean {
  return parseTimeToMinutes(startTime) < parseTimeToMinutes(endTime);
}
