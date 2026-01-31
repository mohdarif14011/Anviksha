'use client';

import { useState } from 'react';
import { useAppContext } from '@/context/app-context';
import { type DailyWeather } from '@/ai/flows/get-weather-flow';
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
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/lib/i18n';

export function WeatherCard() {
  const { t } = useI18n();
  const { weather, isLoading, error: contextError } = useAppContext();
  const [dialogDay, setDialogDay] = useState<DailyWeather | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDayClick = (day: DailyWeather) => {
    setDialogDay(day);
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <Card className="bg-secondary/50 border-0 shadow-none">
        <CardContent className="p-2">
          <div className="flex justify-between gap-1">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1 rounded-lg p-1">
                <Skeleton className="h-4 w-6" />
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-4 w-8" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const error = contextError;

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
    <Card className="bg-secondary/50 border-0 shadow-none">
      <CardContent className="p-2 space-y-2">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <div className="flex w-full justify-between gap-1">
            {weather.forecast.map((day) => (
              <DialogTrigger key={day.day} asChild>
                <button
                  onClick={() => handleDayClick(day)}
                  className={cn(
                    'flex flex-col items-center rounded-lg p-1 text-center transition-colors flex-1 min-w-0',
                    'hover:bg-primary/10'
                  )}
                >
                  <span className="text-xs font-bold">{day.day}</span>
                  <WeatherIcon condition={day.condition} className="h-5 w-5 my-1" />
                  <div className="text-xs">
                    <span>{day.totalPrecipitation}</span><span className="opacity-60">mm</span>
                  </div>
                </button>
              </DialogTrigger>
            ))}
          </div>
          {dialogDay && (
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {t('weather.hourly_forecast_for')} {dialogDay.day}
                </DialogTitle>
                <DialogDescription>
                  {t('weather.precipitation_throughout_day')}
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-4 gap-4 text-center">
                {dialogDay.hourly.map((hour) => (
                  <div key={hour.time} className="flex flex-col items-center p-2 rounded-lg bg-secondary">
                    <span className="text-sm font-medium">{hour.time}</span>
                    <span className="text-lg font-bold">{hour.precipitation}mm</span>
                    <span className="text-xs text-muted-foreground">{t('weather.precip')}</span>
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
