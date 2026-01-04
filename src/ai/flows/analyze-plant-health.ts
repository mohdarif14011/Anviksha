'use server';

/**
 * @fileOverview Analyzes plant health based on sensor data and provides feedback.
 *
 * - analyzePlantHealth - A function that analyzes plant health and suggests actions.
 * - AnalyzePlantHealthInput - The input type for the analyzePlantHealth function.
 * - AnalyzePlantHealthOutput - The return type for the analyzePlantHealth function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePlantHealthInputSchema = z.object({
  temperature: z.number().describe('Temperature in Celsius.'),
  soilMoisture: z.number().describe('Soil moisture level (0-100).'),
  phLevel: z.number().describe('pH level of the soil.'),
  npk: z.string().describe('NPK (Nitrogen-Phosphorus-Potassium) levels.'),
  electricalConductivity: z.number().describe('Electrical conductivity in mS/cm.'),
});

export type AnalyzePlantHealthInput = z.infer<typeof AnalyzePlantHealthInputSchema>;

const AnalyzePlantHealthOutputSchema = z.object({
  overallHealth: z.string().describe('Overall health status of the plant (e.g., Healthy, Needs Attention, Critical).'),
  suggestedActions: z.string().describe('Suggested actions to improve plant health.'),
});

export type AnalyzePlantHealthOutput = z.infer<typeof AnalyzePlantHealthOutputSchema>;

export async function analyzePlantHealth(input: AnalyzePlantHealthInput): Promise<AnalyzePlantHealthOutput> {
  return analyzePlantHealthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePlantHealthPrompt',
  input: {schema: AnalyzePlantHealthInputSchema},
  output: {schema: AnalyzePlantHealthOutputSchema},
  prompt: `You are an expert plant health advisor. Analyze the following sensor data and provide an overall health status and suggested actions to resolve problems.

Sensor Data:
Temperature: {{temperature}}°C
Soil Moisture: {{soilMoisture}}%
pH Level: {{phLevel}}
NPK: {{npk}}
Electrical Conductivity: {{electricalConductivity}} mS/cm

Respond in the following format:
Overall Health: [Overall health status]
Suggested Actions: [List of suggested actions]`,
});

const analyzePlantHealthFlow = ai.defineFlow(
  {
    name: 'analyzePlantHealthFlow',
    inputSchema: AnalyzePlantHealthInputSchema,
    outputSchema: AnalyzePlantHealthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
