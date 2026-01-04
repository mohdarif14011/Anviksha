export type SensorData = {
  temperature: number;
  soilMoisture: number;
  phLevel: number;
  npk: string;
  electricalConductivity: number;
};

export type Device = {
  id: string;
  name: string;
  type: 'Sensor' | 'Camera';
  status: 'Online' | 'Offline';
  location: string;
  imageUrl?: string;
};
