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
  const [selectedDay, setSelectedDay] = useState<DailyWeather | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getWeather({ location: 'Weilburg, Germany' });
        setWeather(result);
        if (result.forecast && result.forecast.length > 0) {
          setSelectedDay(result.forecast[0]);
        }
      } catch (e) {
        setError('Failed to fetch weather data.');
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchWeather();
  }, []);

  const todayDate = new Date().getDate();

  return (
    <Card className="mt-4 bg-background">
      <CardContent className="p-4">
        {isLoading ? (
          <div className="flex h-[150px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">Loading weather...</p>
          </div>
        ) : error ? (
          <p className="text-center text-destructive">{error}</p>
        ) : weather && selectedDay ? (
          <div className="flex flex-col">
            <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center space-x-1.5">
                <MapPin className="h-4 w-4" />
                <span>{weather.location}</span>
              </div>
               <div className="flex items-center space-x-1.5">
                <Thermometer className="h-4 w-4" />
                <span>{selectedDay.temperature}°C - {selectedDay.condition}</span>
              </div>
            </div>

            <div className="no-scrollbar mb-4 flex w-full space-x-2 overflow-x-auto">
              {weather.forecast.map((day) => (
                <div
                  key={day.date}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    'flex cursor-pointer flex-col items-center rounded-lg border-2 p-2 text-center transition-colors',
                    selectedDay.date === day.date
                      ? 'border-primary bg-primary/10'
                      : 'border-transparent hover:bg-secondary'
                  )}
                >
                  <span className="text-sm font-medium text-muted-foreground">{day.day}</span>
                  <span
                    className={cn(
                      'mt-1 text-lg font-bold',
                       selectedDay.date === day.date ? 'text-primary' : ''
                    )}
                  >
                    {day.date}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 rounded-lg bg-secondary p-3">
                <Droplets className="h-6 w-6 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Precipitation</p>
                  <p className="text-xl font-bold">{selectedDay.precipitation}%</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 rounded-lg bg-secondary p-3">
                <Sun className="h-6 w-6 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Sunlight</p>
                  <p className="text-xl font-bold">{selectedDay.sunlight} hrs</p>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
