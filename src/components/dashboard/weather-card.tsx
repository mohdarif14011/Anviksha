'use client';

import { useEffect, useState } from 'react';
import { getWeather, type GetWeatherOutput, type DailyWeather } from '@/ai/flows/get-weather-flow';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { WeatherIcon } from '@/components/icons/weather-icon';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';

export function WeatherCard() {
  const [weather, setWeather] = useState<GetWeatherOutput | null>(null);
  const [selectedDay, setSelectedDay] = useState<DailyWeather | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const fetchWeather = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getWeather({ location: 'Weilburg, Germany' });
        setWeather(result);
        if (result.forecast.length > 0) {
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

  const handleDayClick = (day: DailyWeather) => {
    setSelectedDay(day);
    setIsDialogOpen(true);
  };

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

  return (
    <Card className="bg-secondary/50">
      <CardContent className="p-4 space-y-4">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <div className="flex overflow-x-auto pb-2 no-scrollbar">
            <div className="flex flex-nowrap gap-2">
              {weather.forecast.map((day) => (
                <DialogTrigger key={day.day} asChild>
                  <button
                    onClick={() => handleDayClick(day)}
                    className={cn(
                      'flex flex-col items-center rounded-lg p-3 text-center transition-colors flex-shrink-0 w-20',
                      selectedDay && day.day === selectedDay.day ? 'bg-primary/20' : 'hover:bg-primary/10'
                    )}
                  >
                    <span className="text-sm font-bold">{day.day}</span>
                    <WeatherIcon condition={day.condition} className="h-8 w-8 my-1" />
                    <div className="text-sm">
                      <span>{day.highTemp}°</span>
                      <span className="text-muted-foreground ml-1">{day.lowTemp}°</span>
                    </div>
                  </button>
                </DialogTrigger>
              ))}
            </div>
          </div>
          {selectedDay && (
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  Hourly Forecast for {selectedDay.day}
                </DialogTitle>
                <DialogDescription>
                  Precipitation chances throughout the day.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-4 gap-4 text-center">
                {selectedDay.hourly.map((hour) => (
                  <div key={hour.time} className="flex flex-col items-center p-2 rounded-lg bg-secondary">
                    <span className="text-sm font-medium">{hour.time}</span>
                    <span className="text-lg font-bold">{hour.precipitation}%</span>
                    <span className="text-xs text-muted-foreground">Precip.</span>
                  </div>
                ))}
              </div>
            </DialogContent>
          )}
        </Dialog>
      </CardContent>
    </Card>
  );
}
