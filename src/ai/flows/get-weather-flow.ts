'use server';

/**
 * @fileOverview Fetches weather data for a given location.
 *
 * - getWeather - A function that returns weather information.
 * - GetWeatherInput - The input type for the getWeather function.
 * - GetWeatherOutput - The return type for the getWeather function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { format, addDays } from 'date-fns';

const GetWeatherInputSchema = z.object({
  location: z.string().describe('The location to get the weather for (e.g., "Oakland, CA").'),
});

export type GetWeatherInput = z.infer<typeof GetWeatherInputSchema>;

const DailyWeatherSchema = z.object({
  day: z.string().describe("3-letter day of the week (e.g., 'Mon')."),
  date: z.number().describe('Date of the month.'),
  precipitation: z.number().describe('Precipitation percentage (0-100).'),
  sunlight: z.number().describe('Hours of sunlight.'),
  temperature: z.number().describe('Average temperature in Celsius for the day.'),
  condition: z.string().describe('General weather condition (e.g., Sunny, Cloudy).'),
});

const GetWeatherOutputSchema = z.object({
  location: z.string().describe('The location name.'),
  forecast: z.array(DailyWeatherSchema).describe('A 7-day weather forecast.'),
});

export type DailyWeather = z.infer<typeof DailyWeatherSchema>;
export type GetWeatherOutput = z.infer<typeof GetWeatherOutputSchema>;

export async function getWeather(input: GetWeatherInput): Promise<GetWeatherOutput> {
  return getWeatherFlow(input);
}

const today = new Date();
const dates = Array.from({ length: 7 }, (_, i) => {
  const date = addDays(today, i);
  return {
    day: format(date, 'E'),
    date: date.getDate(),
  };
});

const prompt = ai.definePrompt({
  name: 'getWeatherPrompt',
  input: { schema: GetWeatherInputSchema },
  output: { schema: GetWeatherOutputSchema },
  prompt: `You are a weather API. Return a 7-day weather forecast for the given location: {{location}}.
  The forecast should start from today.
  Today is ${format(today, 'EEEE, MMMM d, yyyy')}.
  The daily data should include:
  - day: 3-letter day of the week (e.g., 'Mon')
  - date: The numeric date of the month.
  - precipitation: A realistic precipitation percentage (0-100).
  - sunlight: A realistic number of sunlight hours.
  - temperature: A realistic average temperature in Celsius.
  - condition: A brief weather condition (e.g., Sunny, Partly Cloudy).

  Use these exact days and dates for the 7-day forecast:
  ${dates.map((d) => `- ${d.day}, ${d.date}`).join('\n  ')}
  `,
});

const getWeatherFlow = ai.defineFlow(
  {
    name: 'getWeatherFlow',
    inputSchema: GetWeatherInputSchema,
    outputSchema: GetWeatherOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await prompt(input);
      if (!output) {
        throw new Error('No output from AI');
      }
      return output;
    } catch (error) {
      console.error('Failed to fetch real weather data, returning mock data.', error);
      const today = new Date();
      return {
        location: input.location,
        forecast: Array.from({ length: 7 }, (_, i) => {
          const date = addDays(today, i);
          return {
            day: format(date, 'E'),
            date: date.getDate(),
            precipitation: 10 + i * 5,
            sunlight: 8 - i * 0.5,
            temperature: 25 - i,
            condition: i % 2 === 0 ? 'Sunny' : 'Cloudy',
          };
        }),
      };
    }
  }
);
