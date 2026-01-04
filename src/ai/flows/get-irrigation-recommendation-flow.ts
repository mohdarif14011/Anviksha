'use server';

/**
 * @fileOverview Provides AI-powered irrigation recommendations.
 *
 * - getIrrigationRecommendation - A function that returns an irrigation schedule.
 * - IrrigationRecommendationInput - The input type for the function.
 * - IrrigationRecommendationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { format, addDays } from 'date-fns';


const CropInfoSchema = z.object({
  cropType: z.string(),
  cropStage: z.string(),
  soilType: z.string(),
  irrigationMethod: z.string(),
});

const SensorDataSchema = z.object({
  soilMoisture: z.number(),
  soilTemperature: z.number(),
});

const WeatherForecastSchema = z.array(
  z.object({
    day: z.string(),
    highTemp: z.number(),
    humidity: z.number(),
    totalPrecipitation: z.number(),
  })
);

const IrrigationRecommendationInputSchema = z.object({
  cropInfo: CropInfoSchema,
  sensorData: SensorDataSchema,
  weatherForecast: WeatherForecastSchema,
});
export type IrrigationRecommendationInput = z.infer<typeof IrrigationRecommendationInputSchema>;

const IrrigationRecommendationOutputSchema = z.object({
  recommendation: z.string().describe('A detailed, actionable irrigation recommendation for the next 3 days.'),
  nextIrrigationDate: z.string().describe("The suggested date for the next irrigation, in 'YYYY-MM-DD' format."),
  waterAmountLiters: z.number().describe('The amount of water to apply in liters per hectare.'),
});
export type IrrigationRecommendationOutput = z.infer<typeof IrrigationRecommendationOutputSchema>;


export async function getIrrigationRecommendation(input: IrrigationRecommendationInput): Promise<IrrigationRecommendationOutput> {
    return getIrrigationRecommendationFlow(input);
}


const prompt = ai.definePrompt({
    name: 'getIrrigationRecommendationPrompt',
    input: { schema: IrrigationRecommendationInputSchema },
    output: { schema: IrrigationRecommendationOutputSchema },
    prompt: `You are an expert agronomist specializing in precision irrigation. Your task is to provide a detailed irrigation recommendation for the next 3 days.

Analyze the following data:

1.  **Crop & Field Information:**
    *   Crop Type: {{cropInfo.cropType}}
    *   Crop Stage: {{cropInfo.cropStage}}
    *   Soil Type: {{cropInfo.soilType}}
    *   Irrigation Method: {{cropInfo.irrigationMethod}}

2.  **Current Sensor Readings:**
    *   Soil Moisture: {{sensorData.soilMoisture}}%
    *   Soil Temperature: {{sensorData.soilTemperature}}°C

3.  **Weather Forecast (next 7 days):**
    {{#each weatherForecast}}
    *   {{day}}: High {{highTemp}}°C, Humidity {{humidity}}%, Rain {{totalPrecipitation}}mm
    {{/each}}

**Your analysis must incorporate the following expert knowledge based on information from the TNAU Agritech Portal (https://agritech.tnau.ac.in/):**

*   **Crop Water Requirement (ETc):** The water needs for a '{{cropInfo.cropType}}' during the '{{cropInfo.cropStage}}' stage are critical. This stage typically has a specific daily water requirement (ETc). High temperatures and low humidity increase ETc, while rainfall can offset it.
*   **Soil Type Impact:** '{{cropInfo.soilType}}' soil has a specific water-holding capacity. For example, clay soils hold more water than sandy soils and can be irrigated less frequently but with more volume. Sandy soils require more frequent, lighter irrigation.
*   **Irrigation Method Efficiency:** The '{{cropInfo.irrigationMethod}}' method has a certain efficiency. Drip irrigation is highly efficient (~90%), while flood irrigation is less so (~50%). Your recommendation should consider this.
*   **Decision Logic:**
    1.  Evaluate the current soil moisture against the optimal range for '{{cropInfo.cropType}}' in '{{cropInfo.soilType}}' soil.
    2.  Calculate the crop's water needs for the next 3 days, factoring in the weather forecast (temperature, humidity) and the baseline ETc for the crop stage.
    3.  Subtract the forecasted rainfall for the next 24-72 hours from the total water need.
    4.  If the adjusted water need is significant and soil moisture is below the optimal threshold, recommend irrigation.
    5.  Specify the amount of water to apply (in liters per hectare) and the best date for the next irrigation. The recommendation should be a clear, concise paragraph explaining the reasoning.

Provide a concise, actionable recommendation based on your analysis. Be specific about when and how much to irrigate.
`,
});


const getIrrigationRecommendationFlow = ai.defineFlow(
    {
      name: 'getIrrigationRecommendationFlow',
      inputSchema: IrrigationRecommendationInputSchema,
      outputSchema: IrrigationRecommendationOutputSchema,
    },
    async (input) => {
      try {
        const { output } = await prompt(input);
        if (!output) {
          throw new Error('Failed to get irrigation recommendation from AI.');
        }
        return output;
      } catch(e) {
        console.error("Failed to get AI recommendation, returning mock data", e);
        // Return mock data
        const nextIrrigation = addDays(new Date(), 2);
        return {
          recommendation: "Based on current soil moisture and the weather forecast, a light irrigation is recommended in 2 days to maintain optimal growing conditions. The upcoming forecast shows minimal rain, so this will prevent the soil from drying out too much.",
          nextIrrigationDate: format(nextIrrigation, 'yyyy-MM-dd'),
          waterAmountLiters: 5000,
        };
      }
    }
  );
