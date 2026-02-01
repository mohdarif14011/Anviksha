'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useMemo,
  useRef,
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
  selectedFarmId: string | null;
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
  const isInitialFarmSelectionDone = useRef(false);

  useEffect(() => {
    if (!user && !isUserLoading && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const farmsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'farms'), where('userId', '==', user.uid));
  }, [firestore, user]);

  const { data: farms, isLoading: isFarmsLoading } = useCollection<Farm>(farmsQuery);

  useEffect(() => {
    // This effect manages the selected farm ID based on the available farms.
    if (isFarmsLoading || !farms) {
      return; // Wait until farms are loaded.
    }

    const selectedFarmExists = selectedFarmId && farms.some(f => f.id === selectedFarmId);

    // Case 1: Initial load. No farm selected yet, but farms are available.
    // Select the first farm in the list.
    if (!isInitialFarmSelectionDone.current && farms.length > 0) {
      setSelectedFarmId(farms[0].id);
      isInitialFarmSelectionDone.current = true;
    }
    // Case 2: A farm was selected, but it no longer exists in the list (e.g., deleted).
    // Select the new first farm, or null if the list is now empty.
    else if (selectedFarmId && !selectedFarmExists) {
      setSelectedFarmId(farms[0]?.id || null);
    }
  }, [farms, isFarmsLoading, selectedFarmId]);

  const selectedFarm = useMemo(() => {
    if (!farms || !selectedFarmId) {
      return null;
    }
    return farms.find(farm => farm.id === selectedFarmId) || null;
  }, [farms, selectedFarmId]);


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
    selectedFarmId,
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
