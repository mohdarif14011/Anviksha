'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useI18n } from '@/lib/i18n';
import { useAppContext } from '@/context/app-context';

export function DeviceSelector() {
  const { t } = useI18n();
  const { devices, selectedDevice, setSelectedDeviceId } = useAppContext();

  if (!selectedDevice) return null;

  return (
    <Select value={selectedDevice.id} onValueChange={setSelectedDeviceId}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder={t('dashboard.device_selector_placeholder')} />
      </SelectTrigger>
      <SelectContent>
        {devices.map((device) => (
          <SelectItem key={device.id} value={device.id}>
            {device.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
