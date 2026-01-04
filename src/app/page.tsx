import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { HealthAnalysis } from '@/components/dashboard/health-analysis';
import { DeviceManagement } from '@/components/dashboard/device-management';
import { mockSensorData } from '@/lib/mock-data';
import { Thermometer, Droplets, Waves, Beaker, Wind } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <DashboardHeader />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:col-span-1">
            <SensorCard
              title="Temperature"
              icon={<Thermometer className="h-6 w-6" />}
              value={mockSensorData.temperature}
              unit="°C"
              description="Ambient air temperature"
            />
            <SensorCard
              title="Humidity"
              icon={<Droplets className="h-6 w-6" />}
              value={mockSensorData.humidity}
              unit="%"
              description="Relative air humidity"
            />
            <SensorCard
              title="Soil Moisture"
              icon={<Waves className="h-6 w-6" />}
              value={mockSensorData.soilMoisture}
              unit="%"
              description="Moisture level at root zone"
            />
            <SensorCard
              title="Soil pH"
              icon={<Beaker className="h-6 w-6" />}
              value={mockSensorData.phLevel}
              unit="pH"
              description="Acidity/alkalinity of the soil"
            />
            <SensorCard
              title="Wind Speed"
              icon={<Wind className="h-6 w-6" />}
              value={mockSensorData.wind}
              unit="km/h"
              description="Affects transpiration"
              className="sm:col-span-2"
            />
          </div>

          <div className="space-y-6 xl:col-span-2">
            <HealthAnalysis />
            <DeviceManagement />
          </div>
        </div>
      </div>
    </main>
  );
}
