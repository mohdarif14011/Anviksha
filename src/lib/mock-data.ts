import type { SensorData, Device } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const mockSensorData: SensorData = {
  temperature: 22,
  soilMoisture: 45,
  phLevel: 6.8,
  npk: '10-10-10',
  electricalConductivity: 1.2,
  urea: 75,
  dap: 60,
  mop: 85,
};

const cameraImage = PlaceHolderImages.find(img => img.id === 'camera-1');

export const mockDevices: Device[] = [
  {
    id: 'sensor-1',
    name: 'Leaf Monitor A1',
    type: 'Sensor',
    status: 'Online',
    location: 'Zone A',
  },
  {
    id: 'sensor-2',
    name: 'Soil Probe B2',
    type: 'Sensor',
    status: 'Online',
    location: 'Zone B',
  },
  {
    id: 'camera-1',
    name: 'Garden Cam 1',
    type: 'Camera',
    status: 'Online',
    location: 'Zone A',
    imageUrl: cameraImage?.imageUrl,
  },
  {
    id: 'sensor-3',
    name: 'Air Quality Sensor',
    type: 'Sensor',
    status: 'Offline',
    location: 'Zone C',
  },
];
