import React from 'react';
import { Cloud, CloudRain, Sun, CloudSun, RefreshCw, AlertCircle, Droplets, Thermometer } from 'lucide-react';
import { useWeather } from '@/hooks/useWeather';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const weatherIcons: Record<string, React.ReactNode> = {
  'sun': <Sun className="w-10 h-10 text-amber-500" />,
  'cloud': <Cloud className="w-10 h-10 text-slate-400" />,
  'cloud-sun': <CloudSun className="w-10 h-10 text-amber-400" />,
  'cloud-rain': <CloudRain className="w-10 h-10 text-blue-400" />,
};

export function WeatherWidget() {
  const { weather, isLoading, error, refetch } = useWeather();

  if (isLoading) {
    return (
      <div className="widget-card">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="w-10 h-10 rounded-full" />
        </div>
        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="widget-card">
        <div className="flex items-center gap-2 text-muted-foreground">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm">Erro ao carregar clima</span>
          <Button variant="ghost" size="sm" onClick={refetch} className="ml-auto">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="widget-card group">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm text-muted-foreground mb-1">{weather.location}</p>
            <Button 
              variant="ghost" 
              size="icon"
              className="h-6 w-6 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              onClick={refetch}
            >
              <RefreshCw className="w-3 h-3" />
            </Button>
          </div>
          <div className="flex items-baseline gap-1 flex-wrap">
            <span className="text-4xl font-light">{weather.temperature}</span>
            <span className="text-xl text-muted-foreground">°C</span>
          </div>
          <p className="text-sm mt-1">{weather.condition}</p>
          {weather.feelsLike && weather.feelsLike !== weather.temperature && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Sensação: {weather.feelsLike}°C
            </p>
          )}
        </div>
        {weatherIcons[weather.icon] || weatherIcons['cloud-sun']}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 pt-3 border-t border-border">
        <div className="flex items-center gap-1.5 text-sm">
          <Thermometer className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">
            {weather.low}° / {weather.high}°
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-sm">
          <Droplets className="w-4 h-4 text-blue-400" />
          <span className="text-muted-foreground">{weather.chanceOfRain}%</span>
        </div>
        {weather.humidity && (
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-xs text-muted-foreground">Umidade: {weather.humidity}%</span>
          </div>
        )}
      </div>

      {weather.source && (
        <p className="mt-2 text-[10px] text-muted-foreground">
          Fonte: {weather.source === 'openai' ? 'ChatGPT' : 'Simulada'}
        </p>
      )}

      {weather.forecast && weather.forecast.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/60">
          <p className="text-xs text-muted-foreground mb-2">Proximos 2 dias</p>
          <div className="grid grid-cols-2 gap-2">
            {weather.forecast.slice(0, 2).map(day => (
              <div key={day.date} className="rounded-md bg-muted/40 px-2 py-2 text-xs">
                <p className="font-medium">{day.label}</p>
                <p className="text-muted-foreground line-clamp-1">{day.condition}</p>
                <p className="text-muted-foreground">{day.low}Â° / {day.high}Â°</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
