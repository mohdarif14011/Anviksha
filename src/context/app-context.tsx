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
  const { data: farms, isLoading: isFarmsLoading } = useCollection<Farm>(farmsQuery);

  // This is the crucial part that was causing the infinite loop.
  // It now only runs when the loading state changes or the list of farms is updated from Firestore.
  useEffect(() => {
    // Wait until farms are loaded
    if (isFarmsLoading) {
      return;
    }
    
    const farmList = farms || [];

    // Check if the currently selected farm is still in the list
    const currentSelectionIsValid = farmList.some(f => f.id === selectedFarmId);

    // If there is no selection or the selection is no longer valid...
    if (!currentSelectionIsValid) {
      if (farmList.length > 0) {
        // ...and we have farms, select the first one.
        setSelectedFarmId(farmList[0].id);
      } else if (selectedFarmId !== null) {
        // ...and we have NO farms, clear the selection.
        setSelectedFarmId(null);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFarmsLoading, JSON.stringify(farms), selectedFarmId]);

  // Derive the selected farm object
  const selectedFarm = useMemo(() => {
    if (!selectedFarmId || !farms) {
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
    } else {
        setWeather(null);
        setWeatherLoading(false);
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
  
  const farmList = farms || [];

  const value = {
    weather,
    sensorData: selectedFarm?.sensorData || null,
    isLoading,
    error,
    refetch: handleRefetch,
    farms: farmList,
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
