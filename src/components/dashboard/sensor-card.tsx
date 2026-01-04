import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SensorCardProps {
  icon: ReactNode;
  title: string;
  value: string | number;
  unit: string;
  className?: string;
}

export function SensorCard({ icon, title, value, unit, className }: SensorCardProps) {
  return (
    <div className={cn('rounded-lg border bg-card p-4 text-card-foreground transition-all hover:-translate-y-1 hover:shadow-lg', className)}>
      <div className="flex flex-row items-center justify-between space-y-0 pb-2">
        <h3 className="text-sm font-medium">{title}</h3>
        <div className="text-primary">{icon}</div>
      </div>
      <div>
        <div className="text-2xl font-bold">
          {value} <span className="text-base font-medium text-muted-foreground">{unit}</span>
        </div>
      </div>
    </div>
  );
}
