'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { getWeather, type GetWeatherOutput } from '@/ai/flows/get-weather-flow';
import { mockSensorData, type SensorData } from '@/lib/mock-data';

interface AppContextType {
  weather: GetWeatherOutput | null;
  sensorData: SensorData;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [weather, setWeather] = useState<GetWeatherOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppData = useCallback(async () => {
    // Set loading to true only on initial fetch
    if (!weather) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const weatherData = await getWeather({ location: 'Weilburg, Germany' });
      setWeather(weatherData);
    } catch (e) {
      console.error(e);
      setError('Failed to fetch app data.');
    } finally {
      setIsLoading(false);
    }
  }, [weather]);

  useEffect(() => {
    fetchAppData();

    const TWO_HOURS = 2 * 60 * 60 * 1000;
    const interval = setInterval(() => {
      fetchAppData();
    }, TWO_HOURS);

    return () => clearInterval(interval);
  }, [fetchAppData]);

  const value = {
    weather,
    sensorData: mockSensorData,
    isLoading,
    error,
    refetch: fetchAppData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
