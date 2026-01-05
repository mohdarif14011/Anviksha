'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { useI18n } from '@/lib/i18n';

export default function DevicesPage() {
  const { t } = useI18n();

  return (
    <>
      <PageHeader title={t('header.devices')} />
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle>{t('devices.device_management')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{t('devices.description')}</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
