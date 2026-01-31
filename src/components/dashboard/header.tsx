'use client';

import { FarmSelector } from '@/components/dashboard/farm-selector';
import { useAppContext } from '@/context/app-context';
import { MapPin } from 'lucide-react';

export function DashboardHeader() {
  const { selectedFarm } = useAppContext();

  return (
    <header className="flex items-center justify-between h-10 px-2">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <MapPin className="h-4 w-4" />
        <span>{selectedFarm.location}</span>
      </div>
      <FarmSelector />
    </header>
  );
}
