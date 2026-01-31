'use client';

import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { mockCropRequirements } from '@/lib/mock-data';
import { Thermometer, Waves, Beaker, FlaskConical, TestTube2 } from 'lucide-react';
import { WeatherCard } from '@/components/dashboard/weather-card';
import { FarmSelector } from '@/components/dashboard/farm-selector';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { calculateFertilizers } from '@/lib/calculations';
import { PageHeader } from '@/components/layout/page-header';
import { useI18n } from '@/lib/i18n';
import { useAppContext } from '@/context/app-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { sensorData, isLoading } = useAppContext();
  const { t } = useI18n();

  if (isLoading) {
    return (
      <div className="bg-background min-h-screen">
        <PageHeader title={t('header.dashboard')} />
        <div className="p-2 space-y-2">
          <DashboardHeader />
          <Skeleton className="h-[76px] w-full" />
          <Card>
            <CardHeader className="p-2">
              <Skeleton className="h-10 w-full" />
            </CardHeader>
            <CardContent className="p-2 pt-0">
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
                <Skeleton className="h-[92px] w-full" />
              </div>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 border-t pt-2">
                <Skeleton className="h-[78px] w-full" />
                <Skeleton className="h-[78px] w-full" />
                <Skeleton className="h-[78px] w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const fertilizerAmounts = calculateFertilizers(sensorData, mockCropRequirements);

  return (
    <div className="bg-background min-h-screen">
      <PageHeader title={t('header.dashboard')} />
      <div className="p-2 space-y-2">
        <DashboardHeader />
        <WeatherCard />
        <Card>
          <CardHeader className="p-2">
            <FarmSelector />
          </CardHeader>
          <CardContent className="p-2 pt-0">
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
              <SensorCard
                title={t('dashboard.zinc')}
                icon={<TestTube2 className="h-6 w-6" />}
                value={sensorData.zinc_actual}
                unit="kg/ha"
              />
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t pt-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">{t('dashboard.urea')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{fertilizerAmounts.urea} kg/ha</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">{t('dashboard.dap')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{fertilizerAmounts.dap} kg/ha</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">{t('dashboard.mop')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{fertilizerAmounts.mop} kg/ha</div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
