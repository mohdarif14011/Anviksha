import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { HealthAnalysis } from '@/components/dashboard/health-analysis';
import { DeviceManagement } from '@/components/dashboard/device-management';
import { mockSensorData } from '@/lib/mock-data';
import { Thermometer, Waves, Beaker, Zap, FlaskConical } from 'lucide-react';
import { WeatherCard } from '@/components/dashboard/weather-card';
import { FarmSelector } from '@/components/dashboard/farm-selector';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { ProgressCard } from '@/components/dashboard/progress-card';

export default function Home() {
  return (
    <div className="bg-gray-100 dark:bg-gray-900">
      <div className="container mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
        <DashboardHeader />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <WeatherCard />
            <Card>
              <CardHeader>
                <FarmSelector />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                    className="sm:col-span-2 lg:col-span-1"
                  />
                </div>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t pt-4">
                  <ProgressCard title="Urea" value={mockSensorData.urea} />
                  <ProgressCard title="DAP" value={mockSensorData.dap} />
                  <ProgressCard title="MOP" value={mockSensorData.mop} />
                </div>
              </CardContent>
            </Card>
            <HealthAnalysis />
          </div>
          <div className="lg:col-span-1">
            <DeviceManagement />
          </div>
        </div>
      </div>
    </div>
  );
}
