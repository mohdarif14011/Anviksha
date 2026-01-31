import type { SensorData, Device, CropRequirements } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const mockSensorData: SensorData = {
  temperature: 22,
  soilMoisture: 45,
  phLevel: 6.8,
  npk: '10-10-10', // Original NPK string
  nitrogen_actual: 20, // kg/ha
  phosphorus_actual: 15, // kg/ha
  potassium_actual: 30, // kg/ha
  zinc_actual: 5, // in kg/ha
  electricalConductivity: 1.2,
  urea: 75, // Original mock percentage
  dap: 60, // Original mock percentage
  mop: 85, // Original mock percentage
  soilTemperature: 25, // in Celsius
};

export const mockCropRequirements: CropRequirements = {
  nitrogen_target: 120, // kg/ha
  phosphorus_target: 60, // kg/ha
  potassium_target: 90, // kg/ha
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
