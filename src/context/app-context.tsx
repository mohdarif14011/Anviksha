'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useMemo,
} from 'react';
import { getWeather, type GetWeatherOutput } from '@/ai/flows/get-weather-flow';
import type { Farm, SensorData } from '@/lib/types';
import {
  useFirestore,
  useCollection,
  useMemoFirebase,
  useUser,
  initiateAnonymousSignIn,
  useAuth,
} from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

interface AppContextType {
  weather: GetWeatherOutput | null;
  sensorData: SensorData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  farms: Farm[];
  selectedFarm: Farm | null;
  setSelectedFarmId: (id: string | null) => void;
  updateFarmLocation: (farmId: string, location: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();
  const [weather, setWeather] = useState<GetWeatherOutput | null>(null);
  const [isWeatherLoading, setWeatherLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFarmId, setSelectedFarmId] = useState<string | null>(null);

  useEffect(() => {
    if (!user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const farmsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'farms'), where('userId', '==', user.uid));
  }, [firestore, user]);

  const { data: farms, isLoading: isFarmsLoading } = useCollection<Farm>(farmsQuery);

  const selectedFarm = useMemo(() => {
    if (!farms) {
      return null;
    }
    return farms.find(farm => farm.id === selectedFarmId) || farms[0] || null;
  }, [farms, selectedFarmId]);

  // Stabilize the 'farms' dependency to prevent infinite loops.
  const farmsJson = useMemo(() => JSON.stringify(farms), [farms]);

  useEffect(() => {
    const currentFarms: Farm[] | null = JSON.parse(farmsJson);

    if (!selectedFarmId && currentFarms && currentFarms.length > 0) {
      setSelectedFarmId(currentFarms[0].id);
    } else if (currentFarms && selectedFarmId && !currentFarms.find(f => f.id === selectedFarmId)) {
      // If the selected farm is no longer in the list (e.g. deleted), select the first one.
      setSelectedFarmId(currentFarms[0]?.id || null);
    }
  }, [farmsJson, selectedFarmId]);


  const fetchAppData = useCallback(async (location: string) => {
    setWeatherLoading(true);
    setError(null);
    try {
      const weatherData = await getWeather({ location });
      setWeather(weatherData);
    } catch (e) {
      console.error(e);
      setError('Failed to fetch app data.');
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedFarm?.location) {
      fetchAppData(selectedFarm.location);
    }
  }, [selectedFarm, fetchAppData]);

  const handleRefetch = useCallback(() => {
    if (selectedFarm) {
      fetchAppData(selectedFarm.location);
    }
  }, [fetchAppData, selectedFarm]);

  const updateFarmLocation = (farmId: string, location: string) => {
    // This will be handled by Firestore listeners now
  };

  const isLoading = isUserLoading || isFarmsLoading || isWeatherLoading;

  const value = {
    weather,
    sensorData: selectedFarm?.sensorData || null,
    isLoading,
    error,
    refetch: handleRefetch,
    farms: farms || [],
    selectedFarm,
    setSelectedFarmId,
    updateFarmLocation,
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
