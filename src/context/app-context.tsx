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

  // Effect for anonymous sign-in
  useEffect(() => {
    if (!user && !isUserLoading && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  // Memoized Firestore query for farms
  const farmsQuery = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return query(collection(firestore, 'farms'), where('userId', '==', user.uid));
  }, [firestore, user?.uid]);

  // Fetch farms data
  const { data: farmsData, isLoading: isFarmsLoading } = useCollection<Farm>(farmsQuery);

  // Memoized list of farms. Always an array.
  const farms = useMemo(() => farmsData || [], [farmsData]);

  // Create a stable JSON string representation of the farms array to use as a dependency.
  const farmsJson = useMemo(() => JSON.stringify(farms), [farms]);

  // Effect to manage the selected farm ID
  useEffect(() => {
    const currentFarms: Farm[] = JSON.parse(farmsJson);

    if (isFarmsLoading) {
      return;
    }

    const currentSelectionIsValid = currentFarms.some(f => f.id === selectedFarmId);
    
    // If we have farms, but the selection is not valid (or not set), pick the first farm.
    if (currentFarms.length > 0 && !currentSelectionIsValid) {
        setSelectedFarmId(currentFarms[0].id);
    } 
    // If we have no farms, ensure selection is cleared.
    else if (currentFarms.length === 0 && selectedFarmId) {
        setSelectedFarmId(null);
    }
  }, [farmsJson, isFarmsLoading, selectedFarmId]);

  // Derive the selected farm object
  const selectedFarm = useMemo(() => {
    if (!selectedFarmId || farms.length === 0) {
      return null;
    }
    return farms.find(farm => farm.id === selectedFarmId) || null;
  }, [farms, selectedFarmId]);


  // Fetch weather data for the selected farm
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
