import { WeatherData, WeatherForecastDay } from '@/types/task';

const CACHE_KEY = 'weather-cache';
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

interface CachedWeather {
  data: WeatherData;
  timestamp: number;
  location: string;
  provider: 'openweather' | 'openai' | 'mock';
}

// Weather condition mappings
const conditionMap: Record<string, { text: string; icon: string }> = {
  Clear: { text: 'Ceu limpo', icon: 'sun' },
  Clouds: { text: 'Nublado', icon: 'cloud' },
  Rain: { text: 'Chuva', icon: 'cloud-rain' },
  Drizzle: { text: 'Garoa', icon: 'cloud-rain' },
  Thunderstorm: { text: 'Tempestade', icon: 'cloud-rain' },
  Snow: { text: 'Neve', icon: 'cloud' },
  Mist: { text: 'Nevoa', icon: 'cloud' },
  Fog: { text: 'Neblina', icon: 'cloud' },
  Haze: { text: 'Nevoa seca', icon: 'cloud-sun' },
};

function getCachedWeather(location: string, provider: CachedWeather['provider']): WeatherData | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const parsed: CachedWeather = JSON.parse(cached);
    const isExpired = Date.now() - parsed.timestamp > CACHE_DURATION;
    const isSameLocation = parsed.location.toLowerCase() === location.toLowerCase();
    const isSameProvider = parsed.provider === provider;

    if (!isExpired && isSameLocation && isSameProvider) {
      return parsed.data;
    }
    return null;
  } catch {
    return null;
  }
}

function setCachedWeather(location: string, provider: CachedWeather['provider'], data: WeatherData): void {
  const cache: CachedWeather = {
    data,
    timestamp: Date.now(),
    location,
    provider,
  };
  localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
}

function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function getNextDateLabels(): { tomorrow: string; dayAfter: string } {
  const today = new Date();
  return {
    tomorrow: toDateString(addDays(today, 1)),
    dayAfter: toDateString(addDays(today, 2)),
  };
}

function labelForDate(dateStr: string): string {
  const { tomorrow, dayAfter } = getNextDateLabels();
  if (dateStr === tomorrow) return 'Amanhã';
  if (dateStr === dayAfter) return 'Depois de amanhã';
  return dateStr;
}

function conditionToIcon(condition: string): string {
  const text = condition.toLowerCase();
  if (text.includes('chuva') || text.includes('tempest') || text.includes('garoa')) return 'cloud-rain';
  if (text.includes('nublado') || text.includes('encoberto') || text.includes('neblina') || text.includes('nevoa')) return 'cloud';
  if (text.includes('sol') || text.includes('limpo')) return 'sun';
  if (text.includes('parcial') || text.includes('variavel')) return 'cloud-sun';
  return 'cloud-sun';
}

function mapForecastDays(days: WeatherForecastDay[]): WeatherForecastDay[] {
  return days.slice(0, 2).map(day => ({
    ...day,
    label: day.label || labelForDate(day.date),
  }));
}

function getOutputTextFromResponse(response: any): string | null {
  if (!response || !Array.isArray(response.output)) return null;
  for (const item of response.output) {
    if (item?.type !== 'message' || !Array.isArray(item.content)) continue;
    for (const content of item.content) {
      if (content?.type === 'output_text' && typeof content.text === 'string') {
        return content.text;
      }
      if (content?.type === 'output_json' && content.json) {
        return JSON.stringify(content.json);
      }
    }
  }
  return null;
}

const OPENAI_WEATHER_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    location: { type: 'string' },
    temperature: { type: 'number' },
    condition: { type: 'string' },
    high: { type: 'number' },
    low: { type: 'number' },
    chanceOfRain: { type: 'number' },
    humidity: { type: ['number', 'null'] },
    feelsLike: { type: ['number', 'null'] },
    forecast: {
      type: 'array',
      minItems: 2,
      maxItems: 2,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          date: { type: 'string' },
          condition: { type: 'string' },
          high: { type: 'number' },
          low: { type: 'number' },
          chanceOfRain: { type: 'number' },
        },
        required: ['date', 'condition', 'high', 'low', 'chanceOfRain'],
      },
    },
  },
  required: [
    'location',
    'temperature',
    'condition',
    'high',
    'low',
    'chanceOfRain',
    'humidity',
    'feelsLike',
    'forecast',
  ],
};

async function fetchWeatherFromOpenAI(location: string, apiKey: string): Promise<WeatherData> {
  const { tomorrow, dayAfter } = getNextDateLabels();
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_output_tokens: 400,
      text: {
        format: {
          type: 'json_schema',
          name: 'weather_summary',
          schema: OPENAI_WEATHER_SCHEMA,
          strict: true,
        },
      },
      input: [
        {
          role: 'system',
          content: [
            {
              type: 'input_text',
              text: 'Voce e um assistente de clima. Responda APENAS com JSON valido.',
            },
          ],
        },
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: `Local: ${location}. Forneca o clima atual e previsao resumida para os proximos 2 dias. Use graus Celsius e chance de chuva 0-100. Datas: ${tomorrow} e ${dayAfter}.`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const json = await response.json();
  const outputText = getOutputTextFromResponse(json);
  if (!outputText) {
    throw new Error('OpenAI response missing output text');
  }

  const parsed = JSON.parse(outputText);
  const forecast = Array.isArray(parsed.forecast) ? parsed.forecast : [];

  return {
    temperature: Math.round(parsed.temperature),
    condition: parsed.condition,
    icon: conditionToIcon(parsed.condition || ''),
    high: Math.round(parsed.high),
    low: Math.round(parsed.low),
    chanceOfRain: Math.round(parsed.chanceOfRain ?? 0),
    location: parsed.location || location,
    humidity: parsed.humidity ?? undefined,
    feelsLike: parsed.feelsLike ?? undefined,
    forecast: mapForecastDays(
      forecast.map((day: any) => ({
        date: day.date,
        label: labelForDate(day.date),
        condition: day.condition,
        high: Math.round(day.high),
        low: Math.round(day.low),
        chanceOfRain: Math.round(day.chanceOfRain ?? 0),
      }))
    ),
    source: 'openai',
  };
}

export async function fetchWeather(
  location: string,
  chatGptApiKey?: string
): Promise<WeatherData> {
  // Check cache first
  const provider: CachedWeather['provider'] = chatGptApiKey ? 'openai' : 'mock';
  const cached = getCachedWeather(location, provider);
  if (cached) {
    return cached;
  }

  try {
    if (chatGptApiKey) {
      const data = await fetchWeatherFromOpenAI(location, chatGptApiKey);
      setCachedWeather(location, 'openai', data);
      return data;
    }

    return {
      temperature: 24,
      condition: 'Indisponivel',
      icon: 'cloud-sun',
      high: 28,
      low: 18,
      chanceOfRain: 0,
      location: location,
      source: 'mock',
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    return {
      temperature: 24,
      condition: 'Indisponivel',
      icon: 'cloud-sun',
      high: 28,
      low: 18,
      chanceOfRain: 0,
      location: location,
      source: 'mock',
    };
  }
}

export function clearWeatherCache(): void {
  localStorage.removeItem(CACHE_KEY);
}
