import { Progress } from '@/components/ui/progress';

interface ProgressCardProps {
  title: string;
  value: number;
  className?: string;
}

export function ProgressCard({ title, value, className }: ProgressCardProps) {
  return (
    <div className={className}>
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-medium">{title}</span>
        <span className="text-muted-foreground">{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}
