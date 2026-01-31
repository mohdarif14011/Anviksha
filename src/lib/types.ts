export type SensorData = {
  temperature: number;
  soilMoisture: number;
  phLevel: number;
  npk: string; // This might be deprecated if we use individual nutrient values
  nitrogen_actual: number; // in kg/ha
  phosphorus_actual: number; // in kg/ha
  potassium_actual: number; // in kg/ha
  zinc_actual: number; // in kg/ha
  electricalConductivity: number;
  urea: number; // Mock percentage value, may be deprecated
  dap: number; // Mock percentage value, may be deprecated
  mop: number; // Mock percentage value, may be deprecated
  soilTemperature: number;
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
  imageUrl?: string;
};

export type CropInfo = {
  cropType: string;
  cropStage: string;
  fieldSize: string;
  soilType: string;
  irrigationMethod: string;
  waterSource: string;
};
