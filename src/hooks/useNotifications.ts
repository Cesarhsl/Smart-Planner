import { useState, useEffect, useCallback, useRef } from 'react';
import { Task } from '@/types/task';
import { useTasks } from '@/contexts/TaskContext';
import { parseTimeToMinutes } from '@/lib/taskUtils';
import { format, isToday, parseISO } from 'date-fns';

const NOTIFICATION_CHECK_INTERVAL = 10 * 60 * 1000; // 10 minutes
const NOTIFIED_KEY = 'notified-tasks';

function getNotifiedTasks(): Set<string> {
  try {
    const stored = localStorage.getItem(NOTIFIED_KEY);
    if (!stored) return new Set();
    const data = JSON.parse(stored);
    // Clean up old entries (older than 24 hours)
    const now = Date.now();
    const filtered = Object.entries(data)
      .filter(([_, timestamp]) => now - (timestamp as number) < 24 * 60 * 60 * 1000)
      .map(([id]) => id);
    return new Set(filtered);
  } catch {
    return new Set();
  }
}

function markTaskNotified(taskId: string): void {
  try {
    const stored = localStorage.getItem(NOTIFIED_KEY);
    const data = stored ? JSON.parse(stored) : {};
    data[taskId] = Date.now();
    localStorage.setItem(NOTIFIED_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving notification state:', e);
  }
}

interface UseNotificationsReturn {
  permission: NotificationPermission;
  isSupported: boolean;
  requestPermission: () => Promise<NotificationPermission>;
  sendNotification: (title: string, options?: NotificationOptions) => void;
}

export function useNotifications(): UseNotificationsReturn {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setIsSupported(true);
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
    if (!isSupported) return 'denied';

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return 'denied';
    }
  }, [isSupported]);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!isSupported || permission !== 'granted') return;

    try {
      new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options,
      });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }, [isSupported, permission]);

  return { permission, isSupported, requestPermission, sendNotification };
}

// Scheduler hook that checks for upcoming tasks
export function useNotificationScheduler(): void {
  const { tasks, settings, updateTask } = useTasks();
  const { permission, sendNotification } = useNotifications();
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const checkUpcomingTasks = useCallback(() => {
    if (permission !== 'granted') return;
    if (!settings.notifications?.enabled) return;

    const now = new Date();
    const todayStr = format(now, 'yyyy-MM-dd');
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const notifiedTasks = getNotifiedTasks();

    // Filter today's tasks with notifications enabled
    const todayTasks = tasks.filter(task => 
      task.date === todayStr &&
      task.notificationEnabled &&
      !task.completed &&
      !notifiedTasks.has(task.id)
    );

    todayTasks.forEach(task => {
      const taskStartMinutes = parseTimeToMinutes(task.startTime);
      const notifyBefore = task.notificationMinutesBefore || settings.notifications?.defaultMinutesBefore || 10;
      const notifyAtMinutes = taskStartMinutes - notifyBefore;

      // Check if it's time to notify (within the check interval window)
      if (currentMinutes >= notifyAtMinutes && currentMinutes < taskStartMinutes) {
        sendNotification(`🔔 ${task.title}`, {
          body: `Começa em ${notifyBefore} minutos (${task.startTime})`,
          tag: task.id,
          requireInteraction: true,
        });

        // Mark as notified
        markTaskNotified(task.id);
        
        // Update task state
        updateTask(task.id, { notificationSent: true } as any);
      }
    });
  }, [tasks, settings, permission, sendNotification, updateTask]);

  useEffect(() => {
    // Initial check
    checkUpcomingTasks();

    // Set up interval (every 10 minutes)
    checkIntervalRef.current = setInterval(checkUpcomingTasks, NOTIFICATION_CHECK_INTERVAL);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [checkUpcomingTasks]);
}
