'use client';

import { useState } from 'react';
import { FarmSelector } from '@/components/dashboard/farm-selector';
import { useAppContext } from '@/context/app-context';
import { MapPin } from 'lucide-react';
import { EditLocationForm } from './edit-location-form';

export function DashboardHeader() {
  const { selectedFarm, updateFarmLocation } = useAppContext();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleSaveLocation = (newLocation: string) => {
    if (selectedFarm) {
      updateFarmLocation(selectedFarm.id, newLocation);
    }
  };

  return (
    <>
      <header className="flex items-center justify-between h-10 px-2">
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <MapPin className="h-4 w-4" />
          <span>{selectedFarm.location}</span>
        </button>
        <FarmSelector />
      </header>
      <EditLocationForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveLocation}
        initialLocation={selectedFarm?.location || ''}
      />
    </>
  );
}
