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

  // The data fetching function is now stable (no dependencies)
  // and only handles fetching and setting data/errors.
  const fetchAppData = useCallback(async () => {
    setError(null);
    try {
      const weatherData = await getWeather({ location: 'Weilburg, Germany' });
      setWeather(weatherData);
    } catch (e) {
      console.error(e);
      setError('Failed to fetch app data.');
    }
  }, []);

  // This effect now only runs once on mount, handling the initial fetch
  // and setting up the background refresh interval.
  useEffect(() => {
    // We wrap the initial fetch in a function to handle the loading state.
    const initialFetch = async () => {
      await fetchAppData();
      setIsLoading(false);
    };
    
    initialFetch();

    const TWO_HOURS = 2 * 60 * 60 * 1000;
    const interval = setInterval(() => {
      fetchAppData(); // Subsequent background fetches don't affect the loading state.
    }, TWO_HOURS);

    return () => clearInterval(interval);
  }, [fetchAppData]);

  // A separate function for manual refetches that DOES show a loading spinner.
  const handleRefetch = useCallback(() => {
    setIsLoading(true);
    fetchAppData().finally(() => setIsLoading(false));
  }, [fetchAppData]);

  const value = {
    weather,
    sensorData: mockSensorData,
    isLoading,
    error,
    refetch: handleRefetch,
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
