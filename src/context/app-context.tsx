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
  useDoc,
  useMemoFirebase,
  useUser,
  initiateAnonymousSignIn,
  useAuth,
} from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';

interface AppContextType {
  weather: GetWeatherOutput | null;
  sensorData: (SensorData & { id: string }) | null;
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
    // This effect ensures a device is always selected if available.
    if (isDevicesLoading) {
      return;
    }
    
    const deviceList = devices || [];
    const currentSelectionIsValid = deviceList.some(d => d.id === selectedDeviceId);

    if (selectedDeviceId === null && deviceList.length > 0) {
      // If no device is selected and there are devices, select the first one.
      setSelectedDeviceId(deviceList[0].id);
    } else if (selectedDeviceId !== null && !currentSelectionIsValid && deviceList.length > 0) {
      // If the selected device is no longer valid (e.g., deleted), select the first one.
      setSelectedDeviceId(deviceList[0].id);
    } else if (deviceList.length === 0 && selectedDeviceId !== null) {
      // If there are no devices, clear the selection.
      setSelectedDeviceId(null);
    }
  }, [isDevicesLoading, devices, selectedDeviceId]);

  const selectedDevice = useMemo(() => {
    if (!selectedDeviceId || !devices) {
      return null;
    }
    return devices.find(device => device.id === selectedDeviceId) || null;
  }, [devices, selectedDeviceId]);

  // Fetch sensor data for the selected device
  const sensorDocRef = useMemoFirebase(() => {
    if (!selectedDeviceId) return null;
    return doc(firestore, 'sensors', selectedDeviceId);
  }, [firestore, selectedDeviceId]);

  const { data: sensorData, isLoading: isSensorDataLoading } = useDoc<SensorData>(sensorDocRef);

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

  const isLoading = isUserLoading || isDevicesLoading || (!!selectedDeviceId && (isWeatherLoading || isSensorDataLoading));
  
  const deviceList = devices || [];

  const value = {
    weather,
    sensorData,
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
