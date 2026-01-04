'use client';

import { useEffect, useState } from 'react';
import {
  getWeather,
  type GetWeatherOutput,
  type DailyWeather,
} from '@/ai/flows/get-weather-flow';
import { Loader2, Sun, CloudRain, Droplets, MapPin, Thermometer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function WeatherCard() {
  const [weather, setWeather] = useState<GetWeatherOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getWeather({ location: 'Weilburg, Germany' });
        setWeather(result);
      } catch (e) {
        setError('Failed to fetch weather data.');
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchWeather();
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex h-[120px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !weather) {
    return (
      <Card>
        <CardContent className="p-4">
          <p className="text-center text-destructive">{error || 'No weather data available.'}</p>
        </CardContent>
      </Card>
    );
  }

  const todayDay = format(new Date(), 'E');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Forecast</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex overflow-x-auto pb-2 no-scrollbar">
          <div className="flex flex-nowrap gap-2">
            {weather.forecast.map((day) => (
              <div
                key={day.day}
                className={cn(
                  'flex flex-col items-center rounded-lg p-2 text-center transition-colors flex-shrink-0 w-20',
                  day.day === todayDay ? 'bg-primary/10' : 'bg-secondary'
                )}
              >
                <span className="text-xs font-bold">{day.day}</span>
                <div className="mt-2 space-y-1 text-[10px]">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Droplets className="h-3 w-3" />
                    <span>{day.precipitation}%</span>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Sun className="h-3 w-3" />
                    <span>{day.sunlight}h</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
