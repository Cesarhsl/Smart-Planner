export interface Task {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  icon: string;
  tags: string[];
  urgency: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  priorityScore: number;
  hasConflict: boolean;
  conflictAck: boolean;
  conflictingTaskIds: string[];
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  // Notification fields
  notificationEnabled?: boolean;
  notificationMinutesBefore?: number;
  notificationSent?: boolean;
}

export type TaskFormData = Omit<Task, 'id' | 'priorityScore' | 'hasConflict' | 'conflictAck' | 'conflictingTaskIds' | 'createdAt' | 'updatedAt' | 'completed' | 'notificationSent'>;

export interface TimeSlot {
  hour: number;
  minute: number;
  tasks: Task[];
}

export interface DaySchedule {
  date: string;
  tasks: Task[];
  slots: TimeSlot[];
}

export type PriorityLevel = 'critical' | 'high' | 'medium' | 'low' | 'minimal';

export interface WeatherData {
  temperature: number;
  condition: string;
  icon: string;
  high: number;
  low: number;
  chanceOfRain: number;
  location: string;
  humidity?: number;
  feelsLike?: number;
  forecast?: WeatherForecastDay[];
  source?: 'openai' | 'mock';
}

export interface WeatherForecastDay {
  date: string; // YYYY-MM-DD
  label: string;
  condition: string;
  high: number;
  low: number;
  chanceOfRain: number;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export type AssistantAction = 
  | 'organize-day'
  | 'resolve-conflicts'
  | 'break-into-subtasks'
  | 'suggest-priority';

export interface NotificationSettings {
  enabled: boolean;
  defaultMinutesBefore: number;
  permission: 'default' | 'granted' | 'denied';
}

export interface AppSettings {
  chatGptApiKey?: string;
  weatherLocation?: string;
  newsPreferences?: string[];
  newsSources?: NewsSource[];
  notifications?: NotificationSettings;
}

// Default news sources
export const DEFAULT_NEWS_SOURCES: NewsSource[] = [
  { id: 'g1', name: 'G1', url: 'https://g1.globo.com/rss/g1/', enabled: true },
  { id: 'folha', name: 'Folha de S.Paulo', url: 'https://feeds.folha.uol.com.br/emcimadahora/rss091.xml', enabled: true },
  { id: 'bbc', name: 'BBC Brasil', url: 'https://feeds.bbci.co.uk/portuguese/rss.xml', enabled: false },
  { id: 'uol', name: 'UOL Notícias', url: 'https://rss.uol.com.br/feed/noticias.xml', enabled: false },
];
