import { useState, useEffect, useCallback } from 'react';
import { WeatherData } from '@/types/task';
import { fetchWeather, clearWeatherCache } from '@/lib/weatherApi';
import { useTasks } from '@/contexts/TaskContext';

interface UseWeatherReturn {
  weather: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useWeather(): UseWeatherReturn {
  const { settings } = useTasks();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const location = settings.weatherLocation || 'São Paulo, SP';
  const envOpenAiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  const chatGptApiKey = settings.chatGptApiKey || envOpenAiKey;

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchWeather(location, chatGptApiKey);
      setWeather(data);
    } catch (err) {
      setError('Erro ao carregar clima');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [location, chatGptApiKey]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(async () => {
    clearWeatherCache();
    await fetchData();
  }, [fetchData]);

  return { weather, isLoading, error, refetch };
}
