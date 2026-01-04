'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  getWeather,
  type GetWeatherOutput,
  type DailyWeather,
} from '@/ai/flows/get-weather-flow';
import { Loader2, Sun, CloudRain, Droplets, MapPin, Thermometer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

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
      <Card className="mt-4">
        <CardContent className="p-4">
          <div className="flex h-[150px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">Loading weather...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !weather) {
    return (
      <Card className="mt-4">
        <CardContent className="p-4">
          <p className="text-center text-destructive">{error || 'No weather data available.'}</p>
        </CardContent>
      </Card>
    );
  }

  const todayDay = format(new Date(), 'E');

  return (
    <Card className="mt-4 bg-background">
      <CardContent className="p-4">
        <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center space-x-1.5">
            <MapPin className="h-4 w-4" />
            <span>{weather.location}</span>
          </div>
          {weather.forecast.find(d => d.day === todayDay) && (
            <div className="flex items-center space-x-1.5">
              <Thermometer className="h-4 w-4" />
              <span>
                {weather.forecast.find(d => d.day === todayDay)?.temperature}°C -{' '}
                {weather.forecast.find(d => d.day === todayDay)?.condition}
              </span>
            </div>
          )}
        </div>

        <div className="no-scrollbar flex w-full space-x-2 overflow-x-auto">
          {weather.forecast.map((day) => (
            <div
              key={day.day}
              className={cn(
                'flex min-w-[80px] cursor-pointer flex-col items-center rounded-lg border-2 p-3 text-center transition-colors',
                day.day === todayDay ? 'border-primary bg-primary/10' : 'border-transparent bg-secondary'
              )}
            >
              <span className="text-sm font-bold">{day.day}</span>
              <div className="mt-2 space-y-2 text-xs">
                <div className="flex items-center gap-1.5 text-blue-500">
                  <Droplets className="h-4 w-4" />
                  <span>{day.precipitation}%</span>
                </div>
                <div className="flex items-center gap-1.5 text-yellow-500">
                  <Sun className="h-4 w-4" />
                  <span>{day.sunlight} hrs</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
