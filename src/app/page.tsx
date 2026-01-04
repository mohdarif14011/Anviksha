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
    <div className="bg-background min-h-screen">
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
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 border-t pt-2">
              <ProgressCard title="Urea" value={mockSensorData.urea} />
              <ProgressCard title="DAP" value={mockSensorData.dap} />
              <ProgressCard title="MOP" value={mockSensorData.mop} />
            </div>
          </CardContent>
        </Card>
        <HealthAnalysis />
        <DeviceManagement />
      </div>
    </div>
  );
}
