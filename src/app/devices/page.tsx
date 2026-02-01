'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { useI18n } from '@/lib/i18n';
import { AddDeviceSheet } from '@/components/devices/add-device-sheet';
import { Plus } from 'lucide-react';

export default function DevicesPage() {
  const { t } = useI18n();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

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
            <p className="text-center text-muted-foreground py-8">{t('devices.no_devices')}</p>
          </CardContent>
        </Card>
      </div>
      <AddDeviceSheet isOpen={isSheetOpen} onOpenChange={setIsSheetOpen} />
    </>
  );
}
