'use client';

import { useState } from 'react';
import { DeviceSelector } from '@/components/dashboard/device-selector';
import { useAppContext } from '@/context/app-context';
import { MapPin } from 'lucide-react';
import { EditLocationForm } from './edit-location-form';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

export function DashboardHeader() {
  const { selectedDevice } = useAppContext();
  const firestore = useFirestore();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleSaveLocation = (newLocation: string) => {
    if (selectedDevice) {
      const deviceRef = doc(firestore, 'devices', selectedDevice.id);
      updateDocumentNonBlocking(deviceRef, { location: newLocation });
    }
  };
  
  if (!selectedDevice) {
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
          <span>{selectedDevice.location}</span>
        </button>
        <DeviceSelector />
      </header>
      <EditLocationForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveLocation}
        initialLocation={selectedDevice?.location || ''}
      />
    </>
  );
}
