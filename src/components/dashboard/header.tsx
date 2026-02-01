'use client';

import { FarmSelector } from '@/components/dashboard/farm-selector';
import { useAppContext } from '@/context/app-context';
import { MapPin } from 'lucide-react';

export function DashboardHeader() {
  const { selectedFarm } = useAppContext();

  const handleLocationClick = () => {
    const query = encodeURIComponent(selectedFarm.location);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <header className="flex items-center justify-between h-10 px-2">
      <button
        onClick={handleLocationClick}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <MapPin className="h-4 w-4" />
        <span>{selectedFarm.location}</span>
      </button>
      <FarmSelector />
    </header>
  );
}
