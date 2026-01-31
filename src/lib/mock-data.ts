import type { Farm, Device, CropRequirements } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const mockFarms: Farm[] = [
  {
    id: 'farm-a',
    name: 'Verdant Valley',
    location: 'Weilburg, Germany',
    sensorData: {
      temperature: 22,
      soilMoisture: 45,
      phLevel: 6.8,
      npk: '10-10-10',
      nitrogen_actual: 20,
      phosphorus_actual: 15,
      potassium_actual: 30,
      electricalConductivity: 1.2,
      soilTemperature: 25,
    },
  },
  {
    id: 'farm-b',
    name: 'Greenleaf Gardens',
    location: 'Munich, Germany',
    sensorData: {
      temperature: 19,
      soilMoisture: 55,
      phLevel: 6.5,
      npk: '12-8-14',
      nitrogen_actual: 25,
      phosphorus_actual: 12,
      potassium_actual: 35,
      electricalConductivity: 1.5,
      soilTemperature: 22,
    },
  },
  {
    id: 'farm-c',
    name: 'Sunset Orchards',
    location: 'Hamburg, Germany',
    sensorData: {
      temperature: 24,
      soilMoisture: 40,
      phLevel: 7.0,
      npk: '8-12-12',
      nitrogen_actual: 18,
      phosphorus_actual: 20,
      potassium_actual: 28,
      electricalConductivity: 1.1,
      soilTemperature: 26,
    },
  },
];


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
