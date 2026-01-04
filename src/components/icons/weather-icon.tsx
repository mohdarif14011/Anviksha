import { Sun, Cloud, CloudSun, CloudRain, Wind, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';

type WeatherCondition = 'Sunny' | 'Cloudy' | 'Partly Cloudy' | 'Rainy' | 'Windy' | 'Snowy';

interface WeatherIconProps {
  condition: WeatherCondition;
  className?: string;
}

export function WeatherIcon({ condition, className }: WeatherIconProps) {
  switch (condition) {
    case 'Sunny':
      return <Sun className={cn('text-yellow-500', className)} />;
    case 'Cloudy':
      return <Cloud className={cn('text-gray-400', className)} />;
    case 'Partly Cloudy':
      return <CloudSun className={cn('text-gray-400', className)} />;
    case 'Rainy':
      return <CloudRain className={cn('text-blue-500', className)} />;
    case 'Windy':
      return <Wind className={cn('text-gray-500', className)} />;
    case 'Snowy':
      return <Snowflake className={cn('text-blue-300', className)} />;
    default:
      return <Sun className={cn('text-yellow-500', className)} />;
  }
}
