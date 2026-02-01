'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  actions?: ReactNode;
}

export function PageHeader({ title, actions }: PageHeaderProps) {
  const router = useRouter();
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur-sm">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => router.back()}
        className="h-8 w-8"
      >
        <ArrowLeft className="h-5 w-5" />
        <span className="sr-only">{t('common.back')}</span>
      </Button>
      <h1 className="flex-1 text-center text-lg font-medium truncate">{title}</h1>
      <div className="flex items-center justify-end h-8 w-auto min-w-[2rem]">
        {actions}
      </div>
    </header>
  );
}
