import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Task, TaskFormData, AppSettings } from '@/types/task';
import { calculatePriorityScore, findConflictingTasks, generateId } from '@/lib/taskUtils';

interface TaskContextType {
  tasks: Task[];
  settings: AppSettings;
  addTask: (data: TaskFormData) => { task: Task; conflicts: Task[] };
  updateTask: (id: string, data: Partial<TaskFormData>) => { task: Task; conflicts: Task[] };
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  acknowledgeConflict: (id: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  getTaskById: (id: string) => Task | undefined;
}

const TaskContext = createContext<TaskContextType | null>(null);

const STORAGE_KEY = 'smart-priority-planner-tasks';
const SETTINGS_KEY = 'smart-priority-planner-settings';

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? JSON.parse(stored) : {};
  });

  // Persist tasks to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  // Persist settings to localStorage
  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const addTask = useCallback((data: TaskFormData): { task: Task; conflicts: Task[] } => {
    const now = new Date().toISOString();
    const priorityScore = calculatePriorityScore(
      data.impact,
      data.urgency,
      data.date,
      data.startTime,
      data.endTime
    );

    const newTask: Task = {
      ...data,
      id: generateId(),
      priorityScore,
      hasConflict: false,
      conflictAck: false,
      conflictingTaskIds: [],
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    // Find conflicts
    const conflicts = findConflictingTasks(newTask, tasks);
    newTask.hasConflict = conflicts.length > 0;
    newTask.conflictingTaskIds = conflicts.map(t => t.id);

    // Update existing tasks that now have a conflict with this new task
    setTasks(prev => {
      const updated = prev.map(task => {
        if (conflicts.some(c => c.id === task.id)) {
          return {
            ...task,
            hasConflict: true,
            conflictingTaskIds: [...new Set([...task.conflictingTaskIds, newTask.id])],
            updatedAt: now,
          };
        }
        return task;
      });
      return [...updated, newTask];
    });

    return { task: newTask, conflicts };
  }, [tasks]);

  const updateTask = useCallback((id: string, data: Partial<TaskFormData>): { task: Task; conflicts: Task[] } => {
    const now = new Date().toISOString();
    let updatedTask: Task | null = null;
    let conflicts: Task[] = [];

    setTasks(prev => {
      const taskIndex = prev.findIndex(t => t.id === id);
      if (taskIndex === -1) return prev;

      const existingTask = prev[taskIndex];
      const mergedData = { ...existingTask, ...data };

      const priorityScore = calculatePriorityScore(
        mergedData.impact,
        mergedData.urgency,
        mergedData.date,
        mergedData.startTime,
        mergedData.endTime
      );

      const otherTasks = prev.filter(t => t.id !== id);
      conflicts = findConflictingTasks(
        { id, date: mergedData.date, startTime: mergedData.startTime, endTime: mergedData.endTime },
        otherTasks
      );

      updatedTask = {
        ...mergedData,
        priorityScore,
        hasConflict: conflicts.length > 0,
        conflictAck: conflicts.length > 0 ? existingTask.conflictAck : false,
        conflictingTaskIds: conflicts.map(t => t.id),
        updatedAt: now,
      };

      // Update all tasks - recalculate conflicts for affected tasks
      const updated = otherTasks.map(task => {
        const isConflicting = conflicts.some(c => c.id === task.id);
        const wasConflicting = task.conflictingTaskIds.includes(id);

        if (isConflicting && !wasConflicting) {
          return {
            ...task,
            hasConflict: true,
            conflictingTaskIds: [...task.conflictingTaskIds, id],
            updatedAt: now,
          };
        } else if (!isConflicting && wasConflicting) {
          const newConflictIds = task.conflictingTaskIds.filter(cId => cId !== id);
          return {
            ...task,
            hasConflict: newConflictIds.length > 0,
            conflictingTaskIds: newConflictIds,
            conflictAck: newConflictIds.length > 0 ? task.conflictAck : false,
            updatedAt: now,
          };
        }
        return task;
      });

      return [...updated, updatedTask!];
    });

    return { task: updatedTask!, conflicts };
  }, []);

  const deleteTask = useCallback((id: string) => {
    const now = new Date().toISOString();
    setTasks(prev => {
      const taskToDelete = prev.find(t => t.id === id);
      if (!taskToDelete) return prev;

      return prev
        .filter(t => t.id !== id)
        .map(task => {
          if (task.conflictingTaskIds.includes(id)) {
            const newConflictIds = task.conflictingTaskIds.filter(cId => cId !== id);
            return {
              ...task,
              hasConflict: newConflictIds.length > 0,
              conflictingTaskIds: newConflictIds,
              conflictAck: newConflictIds.length > 0 ? task.conflictAck : false,
              updatedAt: now,
            };
          }
          return task;
        });
    });
  }, []);

  const toggleComplete = useCallback((id: string) => {
    const now = new Date().toISOString();
    setTasks(prev =>
      prev.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: now }
          : task
      )
    );
  }, []);

  const acknowledgeConflict = useCallback((id: string) => {
    const now = new Date().toISOString();
    setTasks(prev =>
      prev.map(task =>
        task.id === id
          ? { ...task, conflictAck: true, updatedAt: now }
          : task
      )
    );
  }, []);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const getTaskById = useCallback((id: string): Task | undefined => {
    return tasks.find(t => t.id === id);
  }, [tasks]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        settings,
        addTask,
        updateTask,
        deleteTask,
        toggleComplete,
        acknowledgeConflict,
        updateSettings,
        getTaskById,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
