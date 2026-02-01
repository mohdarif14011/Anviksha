'use client';

import { useState } from 'react';
import { FarmSelector } from '@/components/dashboard/farm-selector';
import { useAppContext } from '@/context/app-context';
import { MapPin } from 'lucide-react';
import { EditLocationForm } from './edit-location-form';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

export function DashboardHeader() {
  const { selectedFarm } = useAppContext();
  const firestore = useFirestore();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleSaveLocation = (newLocation: string) => {
    if (selectedFarm) {
      const farmRef = doc(firestore, 'farms', selectedFarm.id);
      updateDocumentNonBlocking(farmRef, { location: newLocation });
    }
  };
  
  if (!selectedFarm) {
    return (
       <header className="flex items-center justify-between h-10 px-2">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span></span>
        </div>
      </header>
    )
  }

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
