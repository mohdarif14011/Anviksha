import { DashboardHeader } from '@/components/dashboard/header';
import { SensorCard } from '@/components/dashboard/sensor-card';
import { mockSensorData, mockCropRequirements } from '@/lib/mock-data';
import { Thermometer, Waves, Beaker, FlaskConical } from 'lucide-react';
import { WeatherCard } from '@/components/dashboard/weather-card';
import { FarmSelector } from '@/components/dashboard/farm-selector';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { ProgressCard } from '@/components/dashboard/progress-card';
import { calculateFertilizers } from '@/lib/calculations';

export default function Home() {
  const fertilizerAmounts = calculateFertilizers(mockSensorData, mockCropRequirements);

  // Assuming progress card expects a percentage.
  // We'll have to define what the "max" is for the progress bar.
  // For now, let's use the calculated kg as the value and assume a max of 200kg for the sake of display.
  // This can be adjusted.
  const maxKg = 200;
  const ureaPercentage = (fertilizerAmounts.urea / maxKg) * 100;
  const dapPercentage = (fertilizerAmounts.dap / maxKg) * 100;
  const mopPercentage = (fertilizerAmounts.mop / maxKg) * 100;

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
                value={`${mockSensorData.nitrogen_actual}-${mockSensorData.phosphorus_actual}-${mockSensorData.potassium_actual}`}
                unit="kg/ha"
              />
            </div>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 border-t pt-2">
              <ProgressCard title="Urea" value={ureaPercentage} amount={fertilizerAmounts.urea} />
              <ProgressCard title="DAP" value={dapPercentage} amount={fertilizerAmounts.dap} />
              <ProgressCard title="MOP" value={mopPercentage} amount={fertilizerAmounts.mop} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
