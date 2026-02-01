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

export function FarmSelector() {
  const { t } = useI18n();
  const { farms, selectedFarm, setSelectedFarmId } = useAppContext();

  if (!selectedFarm) return null;

  return (
    <Select value={selectedFarm.id} onValueChange={setSelectedFarmId}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder={t('dashboard.farm_selector_placeholder')} />
      </SelectTrigger>
      <SelectContent>
        {farms.map((farm) => (
          <SelectItem key={farm.id} value={farm.id}>
            {farm.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
