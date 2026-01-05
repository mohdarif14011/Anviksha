'use client';

import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MapPin } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const farms = [
  { id: 'farm-a', name: 'Verdant Valley' },
  { id: 'farm-b', name: 'Greenleaf Gardens' },
  { id: 'farm-c', name: 'Sunset Orchards' },
];

export function FarmSelector() {
  const [selectedFarm, setSelectedFarm] = useState(farms[0].id);
  const { t } = useI18n();

  return (
    <Select value={selectedFarm} onValueChange={setSelectedFarm}>
      <SelectTrigger className="w-full">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <SelectValue placeholder={t('dashboard.farm_selector_placeholder')} />
        </div>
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
