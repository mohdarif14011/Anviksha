import type { SensorData, CropRequirements } from '@/lib/types';

/**
 * Calculates the required amounts of Urea, DAP, and MOP fertilizers.
 * @param soilData - The current nutrient levels in the soil.
 * @param cropRequirements - The target nutrient levels for the crop.
 * @returns An object with the required amounts of urea, dap, and mop in kg/ha.
 */
export function calculateFertilizers(
  soilData: Pick<SensorData, 'nitrogen_actual' | 'phosphorus_actual' | 'potassium_actual'>,
  cropRequirements: CropRequirements
) {
  // 1. Nutrient deficit
  const N_def = Math.max(0, cropRequirements.nitrogen_target - soilData.nitrogen_actual);
  const P_def = Math.max(0, cropRequirements.phosphorus_target - soilData.phosphorus_actual);
  const K_def = Math.max(0, cropRequirements.potassium_target - soilData.potassium_actual);

  // 2. Fertilizer nutrient content & conversions from rules:
  // - DAP supplies 0.20 kg P per kg of DAP
  // - DAP supplies 0.18 kg N per kg of DAP
  // - MOP supplies 0.50 kg K per kg of MOP
  // - Urea supplies 0.46 kg N per kg of Urea

  // 4. Calculation order
  // a) DAP_kg
  const DAP_kg = P_def / 0.20;

  // b) Nitrogen from DAP
  const Nitrogen_from_DAP = DAP_kg * 0.18;

  // c) Remaining Nitrogen
  const Remaining_Nitrogen = Math.max(0, N_def - Nitrogen_from_DAP);

  // d) Urea_kg
  const Urea_kg = Remaining_Nitrogen / 0.46;

  // e) MOP_kg
  const MOP_kg = K_def / 0.50;

  return {
    urea: parseFloat(Urea_kg.toFixed(2)),
    dap: parseFloat(DAP_kg.toFixed(2)),
    mop: parseFloat(MOP_kg.toFixed(2)),
  };
}
