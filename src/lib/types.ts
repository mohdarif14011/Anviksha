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
  userId: string;
};

export type Device = {
  id: string;
  name: string;
  location: string;
  userId: string;
  type: 'Sensor' | 'Camera';
  status: 'Online' | 'Offline';
  imageUrl?: string;
  // AI Tasks related fields
  cropType?: string;
  cropStage?: string;
  fieldSize?: string;
  soilType?: string;
  irrigationMethod?: string;
  waterSource?: string;
  irrigationRecommendation?: string;
  nextIrrigationDate?: string;
  fertilizerRecommendation?: string;
  requiredUrea?: number;
  requiredDap?: number;
  requiredMop?: number;
};

export type CropRequirements = {
  nitrogen_target: number; // in kg/ha
  phosphorus_target: number; // in kg/ha
  potassium_target: number; // in kg/ha
};
