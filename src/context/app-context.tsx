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
import type { Device, SensorData } from '@/lib/types';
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
  devices: Device[];
  selectedDevice: Device | null;
  selectedDeviceId: string | null;
  setSelectedDeviceId: (id: string | null) => void;
  updateDeviceLocation: (deviceId: string, location: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();
  const [weather, setWeather] = useState<GetWeatherOutput | null>(null);
  const [isWeatherLoading, setWeatherLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

  // Effect for anonymous sign-in
  useEffect(() => {
    if (!user && !isUserLoading && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  // Memoized Firestore query for devices
  const devicesQuery = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return query(collection(firestore, 'devices'), where('userId', '==', user.uid));
  }, [firestore, user?.uid]);

  // Fetch devices data
  const { data: devices, isLoading: isDevicesLoading } = useCollection<Device>(devicesQuery);

  useEffect(() => {
    if (isDevicesLoading) {
      return;
    }
    
    const deviceList = devices || [];

    const currentSelectionIsValid = deviceList.some(d => d.id === selectedDeviceId);

    if (!currentSelectionIsValid) {
      if (deviceList.length > 0) {
        setSelectedDeviceId(deviceList[0].id);
      } else if (selectedDeviceId !== null) {
        setSelectedDeviceId(null);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDevicesLoading, JSON.stringify(devices), selectedDeviceId]);

  const selectedDevice = useMemo(() => {
    if (!selectedDeviceId || !devices) {
      return null;
    }
    return devices.find(device => device.id === selectedDeviceId) || null;
  }, [devices, selectedDeviceId]);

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
    if (selectedDevice?.location) {
      fetchAppData(selectedDevice.location);
    } else {
        setWeather(null);
        setWeatherLoading(false);
    }
  }, [selectedDevice?.location, fetchAppData]);

  const handleRefetch = useCallback(() => {
    if (selectedDevice) {
      fetchAppData(selectedDevice.location);
    }
  }, [fetchAppData, selectedDevice]);

  const updateDeviceLocation = (deviceId: string, location: string) => {
    // This will be handled by Firestore listeners now
  };

  const isLoading = isUserLoading || isDevicesLoading || (!!selectedDeviceId && isWeatherLoading);
  
  const deviceList = devices || [];

  const value = {
    weather,
    sensorData: selectedDevice?.sensorData || null,
    isLoading,
    error,
    refetch: handleRefetch,
    devices: deviceList,
    selectedDevice,
    selectedDeviceId,
    setSelectedDeviceId,
    updateDeviceLocation,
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
