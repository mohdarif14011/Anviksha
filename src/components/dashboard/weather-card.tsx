'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { getWeather, type GetWeatherOutput } from '@/ai/flows/get-weather-flow';
import { Loader2, Sun, Cloudy, CloudRain, CloudSnow, MapPin } from 'lucide-react';
import { format } from 'date-fns';

export function WeatherCard() {
  const [weather, setWeather] = useState<GetWeatherOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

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

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentTime ? format(currentTime, 'E, d MMM yyyy') : '';
  const formattedTime = currentTime ? format(currentTime, 'h:mm a') : '';

  const getWeatherIcon = (condition: string) => {
    const lowerCaseCondition = condition.toLowerCase();
    if (lowerCaseCondition.includes('sun') || lowerCaseCondition.includes('clear')) {
      return <Sun className="h-10 w-10 text-yellow-500" />;
    }
    if (lowerCaseCondition.includes('cloud')) {
      return <Cloudy className="h-10 w-10 text-gray-500" />;
    }
    if (lowerCaseCondition.includes('rain')) {
      return <CloudRain className="h-10 w-10 text-blue-500" />;
    }
    if (lowerCaseCondition.includes('snow')) {
      return <CloudSnow className="h-10 w-10 text-blue-200" />;
    }
    return <Sun className="h-10 w-10 text-yellow-500" />;
  };

  return (
    <Card className="mt-4">
      <CardContent className="p-4">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">Loading weather...</p>
          </div>
        ) : error ? (
          <p className="text-center text-destructive">{error}</p>
        ) : weather ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{weather.location}</span>
                    </div>
                    {currentTime && (
                      <div className="text-right text-sm text-muted-foreground">
                          <div>{formattedDate}</div>
                          <div>{formattedTime}</div>
                      </div>
                    )}
                </div>
            </div>
            <div className="flex items-center space-x-4">
              {getWeatherIcon(weather.condition)}
              <div>
                <p className="font-semibold">{weather.condition}</p>
                <p className="text-sm text-muted-foreground">
                  H:{weather.high}°C L:{weather.low}°C
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end">
              <p className="text-5xl font-bold">{weather.temperature}°C</p>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
