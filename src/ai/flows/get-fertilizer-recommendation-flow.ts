'use server';

/**
 * @fileOverview Provides an AI-powered fertilizer recommendation plan.
 *
 * - getFertilizerRecommendation - A function that returns a fertilizer plan.
 * - FertilizerRecommendationInput - The input type for the function.
 * - FertilizerRecommendationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { calculateFertilizers } from '@/lib/calculations';
import type { CropRequirements } from '@/lib/types';

// In a real app, this would come from a database based on the crop type.
const mockCropRequirements: CropRequirements = {
  nitrogen_target: 120, // kg/ha
  phosphorus_target: 60, // kg/ha
  potassium_target: 90, // kg/ha
};

const FertilizerRecommendationInputSchema = z.object({
  cropType: z.string(),
  cropStage: z.string(),
  soilType: z.string(),
  sensorData: z.object({
    nitrogen_actual: z.number(),
    phosphorus_actual: z.number(),
    potassium_actual: z.number(),
  }),
});
export type FertilizerRecommendationInput = z.infer<typeof FertilizerRecommendationInputSchema>;

const FertilizerRecommendationOutputSchema = z.object({
  recommendation: z.string().describe('A detailed, actionable fertilizer recommendation, formatted with a summary and bullet points.'),
  urea: z.number().describe('Required Urea in kg/ha.'),
  dap: z.number().describe('Required DAP in kg/ha.'),
  mop: z.number().describe('Required MOP in kg/ha.'),
});
export type FertilizerRecommendationOutput = z.infer<typeof FertilizerRecommendationOutputSchema>;

export async function getFertilizerRecommendation(input: FertilizerRecommendationInput): Promise<FertilizerRecommendationOutput> {
    return getFertilizerRecommendationFlow(input);
}

const prompt = ai.definePrompt({
    name: 'getFertilizerRecommendationPrompt',
    input: { schema: z.object({
        cropType: z.string(),
        cropStage: z.string(),
        soilType: z.string(),
        urea: z.number(),
        dap: z.number(),
        mop: z.number(),
    }) },
    output: { schema: z.object({
        recommendation: z.string().describe('A detailed, actionable fertilizer recommendation, formatted with a summary and bullet points.'),
    }) },
    prompt: `You are an expert agronomist. Your task is to provide a clear and simple fertilizer application plan for a farmer.

**Crop Information:**
*   Crop: {{cropType}}
*   Stage: {{cropStage}}
*   Soil: {{soilType}}

**Calculated Fertilizer Needs (in kg per hectare):**
*   Urea: {{urea}} kg/ha
*   DAP (Di-Ammonium Phosphate): {{dap}} kg/ha
*   MOP (Muriate of Potash): {{mop}} kg/ha

Based on these calculations, provide a user-friendly recommendation.
1.  Start with a brief summary of the plan.
2.  Use bullet points to list the key actions.
3.  Keep the language simple and direct for a farmer to understand. Explain briefly *why* these fertilizers are needed (e.g., "Urea provides nitrogen for healthy leaf growth.").
`,
});

const getFertilizerRecommendationFlow = ai.defineFlow(
  {
    name: 'getFertilizerRecommendationFlow',
    inputSchema: FertilizerRecommendationInputSchema,
    outputSchema: FertilizerRecommendationOutputSchema,
  },
  async (input) => {
    const fertilizerAmounts = calculateFertilizers(
      input.sensorData,
      mockCropRequirements
    );

    try {
      const promptInput = {
        cropType: input.cropType,
        cropStage: input.cropStage,
        soilType: input.soilType,
        ...fertilizerAmounts,
      };

      const { output } = await prompt(promptInput);

      if (!output) {
        throw new Error('Failed to get fertilizer recommendation from AI.');
      }

      return {
        ...output,
        ...fertilizerAmounts,
      };
    } catch (e) {
      console.error(
        'Failed to get AI fertilizer recommendation, returning mock data',
        e
      );
      // Return a mock recommendation but with the real calculated amounts
      return {
        recommendation: `Based on your soil's current nutrient levels, a targeted application of fertilizers is recommended to meet your crop's needs.\n* Apply Urea to supply necessary nitrogen for foliage.\n* Use DAP for phosphorus to boost root and flower development.\n* Add MOP to provide potassium for overall plant vigor.`,
        ...fertilizerAmounts,
      };
    }
  }
);
