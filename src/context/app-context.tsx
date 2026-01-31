'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { getWeather, type GetWeatherOutput } from '@/ai/flows/get-weather-flow';
import { mockFarms } from '@/lib/mock-data';
import type { Farm, SensorData } from '@/lib/types';


interface AppContextType {
  weather: GetWeatherOutput | null;
  sensorData: SensorData;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  farms: Farm[];
  selectedFarm: Farm;
  setSelectedFarmId: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [weather, setWeather] = useState<GetWeatherOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFarmId, setSelectedFarmId] = useState<string>(mockFarms[0].id);

  const selectedFarm = mockFarms.find(farm => farm.id === selectedFarmId) || mockFarms[0];

  const fetchAppData = useCallback(async (location: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const weatherData = await getWeather({ location });
      setWeather(weatherData);
    } catch (e) {
      console.error(e);
      setError('Failed to fetch app data.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchAppData(selectedFarm.location);
  }, [selectedFarm, fetchAppData]);


  const handleRefetch = useCallback(() => {
    fetchAppData(selectedFarm.location);
  }, [fetchAppData, selectedFarm]);

  const value = {
    weather,
    sensorData: selectedFarm.sensorData,
    isLoading,
    error,
    refetch: handleRefetch,
    farms: mockFarms,
    selectedFarm,
    setSelectedFarmId,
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
