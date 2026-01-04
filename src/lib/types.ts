export type SensorData = {
  temperature: number;
  humidity: number;
  soilMoisture: number;
  phLevel: number;
  wind: number;
};

export type Device = {
  id: string;
  name: string;
  type: 'Sensor' | 'Camera';
  status: 'Online' | 'Offline';
  location: string;
  imageUrl?: string;
};
