import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-plant-health.ts';
import '@/ai/flows/get-weather-flow.ts';
import '@/ai/flows/get-irrigation-recommendation-flow.ts';
import '@/ai/flows/get-fertilizer-recommendation-flow.ts';
