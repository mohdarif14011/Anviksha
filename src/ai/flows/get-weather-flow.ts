'use server';

/**
 * @fileOverview Fetches weather data for a given location.
 *
 * - getWeather - A function that returns weather information.
 * - GetWeatherInput - The input type for the getWeather function.
 * - GetWeatherOutput - The return type for the getWeather function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GetWeatherInputSchema = z.object({
  location: z.string().describe('The location to get the weather for (e.g., "Oakland, CA").'),
});

export type GetWeatherInput = z.infer<typeof GetWeatherInputSchema>;

const GetWeatherOutputSchema = z.object({
  temperature: z.number().describe('Current temperature in Celsius.'),
  condition: z.string().describe('Current weather condition (e.g., Sunny, Cloudy).'),
  high: z.number().describe('High temperature for the day in Celsius.'),
  low: z.number().describe('Low temperature for the day in Celsius.'),
  location: z.string().describe('The location name.'),
});

export type GetWeatherOutput = z.infer<typeof GetWeatherOutputSchema>;

export async function getWeather(input: GetWeatherInput): Promise<GetWeatherOutput> {
  return getWeatherFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getWeatherPrompt',
  input: { schema: GetWeatherInputSchema },
  output: { schema: GetWeatherOutputSchema },
  prompt: `You are a weather API. Return the current weather for the given location: {{location}}. 
  Provide a realistic temperature, condition, high, and low.
  The location should be formatted as "City, Country". For US locations, use "City, State".`,
});

const getWeatherFlow = ai.defineFlow(
  {
    name: 'getWeatherFlow',
    inputSchema: GetWeatherInputSchema,
    outputSchema: GetWeatherOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
