'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { useI18n } from '@/lib/i18n';
import { AddDeviceSheet, type DeviceCreationData } from '@/components/devices/add-device-sheet';
import { Plus } from 'lucide-react';
import type { Device } from '@/lib/types';
import { DeviceList } from '@/components/devices/device-list';
import {
  useFirestore,
  addDocumentNonBlocking,
  setDocumentNonBlocking,
  useCollection,
  useUser,
  useMemoFirebase,
} from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { CropInfoForm } from '@/components/devices/crop-info-form';

export default function DevicesPage() {
  const { t } = useI18n();
  const { user } = useUser();
  const firestore = useFirestore();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);

  const devicesQuery = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return query(
      collection(firestore, 'devices'),
      where('userId', '==', user.uid)
    );
  }, [firestore, user?.uid]);

  const { data: devices, isLoading } = useCollection<Device>(devicesQuery);

  const handleAddDevice = (deviceDetails: DeviceCreationData) => {
    if (!user) return;

    const newDevice: Omit<Device, 'id'> = {
      name: deviceDetails.deviceName,
      location: deviceDetails.location,
      userId: user.uid,
      type: 'Sensor',
      status: 'Online',
      cropType: deviceDetails.cropType,
      cropStage: deviceDetails.cropStage,
      fieldSize: `${deviceDetails.fieldSizeValue} ${deviceDetails.fieldSizeUnit}`,
      soilType: deviceDetails.soilType,
      irrigationMethod: deviceDetails.irrigationMethod,
      waterSource: deviceDetails.waterSource,
    };
    
    const devicePromise = addDocumentNonBlocking(collection(firestore, 'devices'), newDevice);

    devicePromise.then(deviceRef => {
        if (deviceRef) {
            const deviceId = deviceRef.id;
    
            const initialSensorData = {
                temperature: 21,
                soilMoisture: 55,
                phLevel: 6.7,
                npk: '10-5-5',
                nitrogen_actual: 10,
                phosphorus_actual: 5,
                potassium_actual: 5,
                electricalConductivity: 1.1,
                soilTemperature: 23,
                userId: user.uid,
            };
            
            const sensorDocRef = doc(firestore, 'sensors', deviceId);
            setDocumentNonBlocking(sensorDocRef, initialSensorData, { merge: false });
        }
    });
  };

  const handleEditDevice = (device: Device) => {
    setEditingDevice(device);
  }

  return (
    <>
      <PageHeader title={t('header.devices')} />
      <div className="p-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('devices.device_management')}</CardTitle>
            <Button onClick={() => setIsSheetOpen(true)}>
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
              <DeviceList devices={devices} onEdit={handleEditDevice} />
            ) : (
              <p className="text-center text-muted-foreground py-8">{t('devices.no_devices')}</p>
            )}
          </CardContent>
        </Card>
      </div>
      <AddDeviceSheet isOpen={isSheetOpen} onOpenChange={setIsSheetOpen} onDeviceAdd={handleAddDevice} />
      {editingDevice && (
        <CropInfoForm
          isOpen={!!editingDevice}
          onOpenChange={() => setEditingDevice(null)}
          initialData={editingDevice}
        />
      )}
    </>
  );
}
