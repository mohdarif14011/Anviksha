'use client';

import { MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

export function DashboardHeader() {
  const { t } = useI18n();

  const handleLocationClick = () => {
    // In a real app, this would open a location search/modal or use geolocation
    alert('Set your location');
  };

  return (
    <header className="flex items-center justify-start">
      <Button
        variant="ghost"
        className="text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        onClick={handleLocationClick}
      >
        <MapPin className="mr-2 h-4 w-4" />
        <span>{t('dashboard.location')}</span>
      </Button>
    </header>
  );
}
