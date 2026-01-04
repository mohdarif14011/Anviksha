import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { HealthAnalysis } from '@/components/dashboard/health-analysis';
import { DeviceManagement } from '@/components/dashboard/device-management';
import { mockSensorData } from '@/lib/mock-data';
import { Thermometer, Droplets, Waves, Beaker, Wind } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="relative h-[812px] w-[375px] overflow-hidden rounded-[40px] border-4 border-black bg-background shadow-2xl">
        <div className="h-full w-full overflow-y-auto">
          <div className="p-4">
            <DashboardHeader />
            <div className="grid grid-cols-2 gap-4">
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
                className="col-span-2"
              />
            </div>

            <div className="mt-6 space-y-6">
              <HealthAnalysis />
              <DeviceManagement />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
