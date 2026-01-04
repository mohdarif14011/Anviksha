import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { HealthAnalysis } from '@/components/dashboard/health-analysis';
import { DeviceManagement } from '@/components/dashboard/device-management';
import { mockSensorData } from '@/lib/mock-data';
import { Thermometer, Waves, Beaker, Zap, FlaskConical } from 'lucide-react';
import { WeatherCard } from '@/components/dashboard/weather-card';
import { FarmSelector } from '@/components/dashboard/farm-selector';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { ProgressCard } from '@/components/dashboard/progress-card';

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="relative h-[812px] w-[375px] overflow-hidden rounded-[40px] bg-background shadow-2xl">
        <div className="no-scrollbar h-full w-full overflow-y-auto">
          <div className="p-4">
            <DashboardHeader />
            <WeatherCard />
            <Card className="mt-4">
              <CardHeader className="flex flex-row items-center justify-end">
                <FarmSelector />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <SensorCard
                    title="Temperature"
                    icon={<Thermometer className="h-6 w-6" />}
                    value={mockSensorData.temperature}
                    unit="°C"
                  />
                  <SensorCard
                    title="Soil Moisture"
                    icon={<Waves className="h-6 w-6" />}
                    value={mockSensorData.soilMoisture}
                    unit="%"
                  />
                  <SensorCard
                    title="Soil pH"
                    icon={<Beaker className="h-6 w-6" />}
                    value={mockSensorData.phLevel}
                    unit="pH"
                  />
                  <SensorCard
                    title="NPK"
                    icon={<FlaskConical className="h-6 w-6" />}
                    value={mockSensorData.npk}
                    unit=""
                  />
                  <SensorCard
                    title="Conductivity"
                    icon={<Zap className="h-6 w-6" />}
                    value={mockSensorData.electricalConductivity}
                    unit="mS/cm"
                    className="col-span-2"
                  />
                </div>
                <div className="mt-4 space-y-3 border-t pt-4">
                  <ProgressCard title="Urea" value={mockSensorData.urea} />
                  <ProgressCard title="DAP" value={mockSensorData.dap} />
                  <ProgressCard title="MOP" value={mockSensorData.mop} />
                </div>
              </CardContent>
            </Card>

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
