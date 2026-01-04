import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { HealthAnalysis } from '@/components/dashboard/health-analysis';
import { DeviceManagement } from '@/components/dashboard/device-management';
import { mockSensorData } from '@/lib/mock-data';
import { Thermometer, Waves, Beaker, Zap, FlaskConical } from 'lucide-react';
import { WeatherCard } from '@/components/dashboard/weather-card';

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="relative h-[812px] w-[375px] overflow-hidden rounded-[40px] bg-background shadow-2xl">
        <div className="no-scrollbar h-full w-full overflow-y-auto">
          <div className="p-4">
            <DashboardHeader />
            <WeatherCard />
            <div className="mt-4 grid grid-cols-2 gap-4">
              <SensorCard
                title="Temperature"
                icon={<Thermometer className="h-6 w-6" />}
                value={mockSensorData.temperature}
                unit="°C"
                description="Ambient air temperature"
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
                title="NPK"
                icon={<FlaskConical className="h-6 w-6" />}
                value={mockSensorData.npk}
                unit=""
                description="N-P-K nutrient levels"
              />
              <SensorCard
                title="Conductivity"
                icon={<Zap className="h-6 w-6" />}
                value={mockSensorData.electricalConductivity}
                unit="mS/cm"
                description="Electrical conductivity"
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
