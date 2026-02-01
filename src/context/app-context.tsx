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
    if (!user?.uid) return null;
    return query(collection(firestore, 'farms'), where('userId', '==', user.uid));
  }, [firestore, user?.uid]);

  const { data: farmsData, isLoading: isFarmsLoading } = useCollection<Farm>(farmsQuery);
  const farms = useMemo(() => farmsData || [], [farmsData]);

  // Create a stable JSON string representation of the farms array.
  const farmsJson = useMemo(() => JSON.stringify(farms), [farms]);

  useEffect(() => {
    // Parse the stable string back into an array for use within the effect.
    const currentFarms: Farm[] = JSON.parse(farmsJson);

    if (isFarmsLoading) {
      return;
    }

    const selectedFarmExists = selectedFarmId && currentFarms.some(f => f.id === selectedFarmId);

    // This logic now runs ONLY when the actual content of the farms changes.
    if (!isInitialFarmSelectionDone.current && currentFarms.length > 0) {
      setSelectedFarmId(currentFarms[0].id);
      isInitialFarmSelectionDone.current = true;
    } else if (selectedFarmId && !selectedFarmExists) {
      setSelectedFarmId(currentFarms[0]?.id || null);
    }
  }, [farmsJson, isFarmsLoading, selectedFarmId]); // Dependency is now stable.


  const selectedFarm = useMemo(() => {
    if (!selectedFarmId || farms.length === 0) {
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
  }, [selectedFarm?.location, fetchAppData]);

  const handleRefetch = useCallback(() => {
    if (selectedFarm) {
      fetchAppData(selectedFarm.location);
    }
  }, [fetchAppData, selectedFarm]);

  const updateFarmLocation = (farmId: string, location: string) => {
    // This will be handled by Firestore listeners now
  };

  const isLoading = isUserLoading || isFarmsLoading || (!!selectedFarmId && isWeatherLoading);

  const value = {
    weather,
    sensorData: selectedFarm?.sensorData || null,
    isLoading,
    error,
    refetch: handleRefetch,
    farms: farms,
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
