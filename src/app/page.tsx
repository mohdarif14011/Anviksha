'use client';

import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { mockSensorData, mockCropRequirements } from '@/lib/mock-data';
import { Thermometer, Waves, Beaker, FlaskConical } from 'lucide-react';
import { WeatherCard } from '@/components/dashboard/weather-card';
import { FarmSelector } from '@/components/dashboard/farm-selector';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { ProgressCard } from '@/components/dashboard/progress-card';
import { calculateFertilizers } from '@/lib/calculations';
import { PageHeader } from '@/components/layout/page-header';
import { useI18n } from '@/lib/i18n';

export default function Home() {
  const fertilizerAmounts = calculateFertilizers(mockSensorData, mockCropRequirements);
  const { t } = useI18n();

  const maxKg = 200;
  const ureaPercentage = (fertilizerAmounts.urea / maxKg) * 100;
  const dapPercentage = (fertilizerAmounts.dap / maxKg) * 100;
  const mopPercentage = (fertilizerAmounts.mop / maxKg) * 100;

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
                value={mockSensorData.temperature}
                unit="°C"
              />
              <SensorCard
                title={t('dashboard.soil_moisture')}
                icon={<Waves className="h-6 w-6" />}
                value={mockSensorData.soilMoisture}
                unit="%"
              />
              <SensorCard
                title={t('dashboard.soil_ph')}
                icon={<Beaker className="h-6 w-6" />}
                value={mockSensorData.phLevel}
                unit="pH"
              />
              <SensorCard
                title={t('dashboard.npk')}
                icon={<FlaskConical className="h-6 w-6" />}
                value={`${mockSensorData.nitrogen_actual}-${mockSensorData.phosphorus_actual}-${mockSensorData.potassium_actual}`}
                unit="kg/ha"
              />
            </div>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 border-t pt-2">
              <ProgressCard title={t('dashboard.urea')} value={ureaPercentage} amount={fertilizerAmounts.urea} />
              <ProgressCard title={t('dashboard.dap')} value={dapPercentage} amount={fertilizerAmounts.dap} />
              <ProgressCard title={t('dashboard.mop')} value={mopPercentage} amount={fertilizerAmounts.mop} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
