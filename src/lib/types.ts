export type SensorData = {
  temperature: number;
  soilMoisture: number;
  phLevel: number;
  npk: string;
  nitrogen_actual: number; // in kg/ha
  phosphorus_actual: number; // in kg/ha
  potassium_actual: number; // in kg/ha
  electricalConductivity: number;
  soilTemperature: number;
};

export type Farm = {
  id: string;
  name: string;
  location: string;
  sensorData: SensorData;
  userId: string;
};

export type CropRequirements = {
  nitrogen_target: number; // in kg/ha
  phosphorus_target: number; // in kg/ha
  potassium_target: number; // in kg/ha
};

export type Device = {
  id: string;
  name: string;
  type: 'Sensor' | 'Camera';
  status: 'Online' | 'Offline';
  location: string;
  farmId: string;
  userId: string;
  imageUrl?: string;
};

export type CropInfo = {
  cropType: string;
  cropStage: string;
  fieldSize: string;
  soilType: string;
  irrigationMethod: string;
  waterSource: string;
  farmId: string;
  userId: string;
};
