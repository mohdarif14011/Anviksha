'use client';

import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { Thermometer, Waves, Beaker, FlaskConical, Plus } from 'lucide-react';
import { WeatherCard } from '@/components/dashboard/weather-card';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { useAppContext } from '@/context/app-context';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

export default function Home() {
  const { sensorData, isLoading, devices, selectedDevice } = useAppContext();
  const { t } = useI18n();

  // If we are performing initial load of user or devices
  if (isLoading && devices.length === 0) {
    return (
      <div className="bg-background min-h-screen">
        <div className="p-2 space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-[76px] w-full" />
          <Card>
            <CardContent className="p-2">
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // If loaded and no devices exist
  if (!isLoading && devices.length === 0) {
    return (
      <div className="bg-background min-h-screen flex items-center justify-center p-6 text-center">
        <div className="space-y-4 max-w-sm">
          <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold">{t('devices.no_devices')}</h2>
          <p className="text-muted-foreground">
            {t('devices.no_devices_add_one')}
          </p>
          <Button asChild className="w-full">
            <Link href="/devices">
              <Plus className="mr-2 h-4 w-4" />
              {t('devices.add_new_device')}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <div className="p-2 space-y-2">
        <DashboardHeader />
        <WeatherCard />
        
        <Card>
          <CardContent className="p-2">
            {!sensorData && selectedDevice ? (
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
              </div>
            ) : sensorData ? (
              <div className="grid grid-cols-2 gap-2">
                <SensorCard
                  title={t('dashboard.temperature')}
                  icon={<Thermometer className="h-6 w-6" />}
                  value={sensorData.temperature}
                  unit="°C"
                />
                <SensorCard
                  title={t('dashboard.soil_moisture')}
                  icon={<Waves className="h-6 w-6" />}
                  value={sensorData.soilMoisture}
                  unit="%"
                />
                <SensorCard
                  title={t('dashboard.soil_ph')}
                  icon={<Beaker className="h-6 w-6" />}
                  value={sensorData.phLevel}
                  unit="pH"
                />
                <SensorCard
                  title={t('dashboard.npk')}
                  icon={<FlaskConical className="h-6 w-6" />}
                  value={`${sensorData.nitrogen_actual}-${sensorData.phosphorus_actual}-${sensorData.potassium_actual}`}
                  unit="kg/ha"
                />
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
