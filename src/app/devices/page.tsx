'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { useI18n } from '@/lib/i18n';
import { AddDeviceSheet } from '@/components/devices/add-device-sheet';
import { Plus } from 'lucide-react';
import type { Device } from '@/lib/types';
import { DeviceList } from '@/components/devices/device-list';
import {
  useFirestore,
  addDocumentNonBlocking,
  useCollection,
  useUser,
  useMemoFirebase,
} from '@/firebase';
import { useAppContext } from '@/context/app-context';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function DevicesPage() {
  const { t } = useI18n();
  const { user } = useUser();
  const firestore = useFirestore();
  const { selectedFarmId } = useAppContext();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const devicesQuery = useMemoFirebase(() => {
    if (!user?.uid || !selectedFarmId) return null;
    return query(
      collection(firestore, 'devices'),
      where('userId', '==', user.uid),
      where('farmId', '==', selectedFarmId)
    );
  }, [firestore, user?.uid, selectedFarmId]);

  const { data: devices, isLoading } = useCollection<Device>(devicesQuery);

  const handleAddDevice = (deviceDetails: { deviceName: string; location: string }) => {
    if (!user || !selectedFarmId) return;

    const newDevice: Omit<Device, 'id'> = {
      name: deviceDetails.deviceName,
      location: deviceDetails.location,
      type: 'Sensor', // Defaulting to sensor for now
      status: 'Online',
      farmId: selectedFarmId,
      userId: user.uid,
    };
    addDocumentNonBlocking(collection(firestore, 'devices'), newDevice);
  };

  return (
    <>
      <PageHeader title={t('header.devices')} />
      <div className="p-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('devices.device_management')}</CardTitle>
            <Button onClick={() => setIsSheetOpen(true)} disabled={!selectedFarmId}>
              <Plus className="mr-2 h-4 w-4" />
              {t('devices.add_new_device')}
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div className="space-y-3">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </div>
            ) : devices ? (
              <DeviceList devices={devices} />
            ) : (
              <p className="text-center text-muted-foreground py-8">{t('devices.no_devices')}</p>
            )}
          </CardContent>
        </Card>
      </div>
      <AddDeviceSheet isOpen={isSheetOpen} onOpenChange={setIsSheetOpen} onDeviceAdd={handleAddDevice} />
    </>
  );
}
