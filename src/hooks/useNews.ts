import { useState, useEffect, useCallback } from 'react';
import { NewsItem, DEFAULT_NEWS_SOURCES } from '@/types/task';
import { fetchMultipleFeeds } from '@/lib/rssParser';
import { useTasks } from '@/contexts/TaskContext';

const NEWS_CACHE_KEY = 'news-cache';
const NEWS_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

interface CachedNews {
  items: NewsItem[];
  timestamp: number;
}

function getCachedNews(): NewsItem[] | null {
  try {
    const cached = localStorage.getItem(NEWS_CACHE_KEY);
    if (!cached) return null;

    const parsed: CachedNews = JSON.parse(cached);
    const isExpired = Date.now() - parsed.timestamp > NEWS_CACHE_DURATION;

    if (!isExpired) {
      return parsed.items;
    }
    return null;
  } catch {
    return null;
  }
}

function setCachedNews(items: NewsItem[]): void {
  const cache: CachedNews = {
    items,
    timestamp: Date.now(),
  };
  localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(cache));
}

interface UseNewsReturn {
  news: NewsItem[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useNews(): UseNewsReturn {
  const { settings } = useTasks();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sources = settings.newsSources || DEFAULT_NEWS_SOURCES;

  const fetchData = useCallback(async (skipCache = false) => {
    // Check cache first
    if (!skipCache) {
      const cached = getCachedNews();
      if (cached && cached.length > 0) {
        setNews(cached);
        setIsLoading(false);
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      const items = await fetchMultipleFeeds(sources);
      setNews(items);
      setCachedNews(items);
    } catch (err) {
      setError('Erro ao carregar notícias');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [sources]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(async () => {
    localStorage.removeItem(NEWS_CACHE_KEY);
    await fetchData(true);
  }, [fetchData]);

  return { news, isLoading, error, refetch };
}
