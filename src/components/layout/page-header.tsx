'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Globe, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface PageHeaderProps {
  title: string;
}

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'ml', name: 'മലയാളം' },
  { code: 'ur', name: 'اردو' },
];

export function PageHeader({ title }: PageHeaderProps) {
  const router = useRouter();
  const { language, setLanguage, t } = useI18n();

  const handleLanguageChange = (langCode: string) => {
    setLanguage(langCode);
  };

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
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
          >
            <Globe className="h-5 w-5" />
            <span className="sr-only">{t('common.change_language')}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {languages.map((lang) => (
            <DropdownMenuItem key={lang.code} onSelect={() => handleLanguageChange(lang.code)}>
               <Check className={cn("mr-2 h-4 w-4", language === lang.code ? "opacity-100" : "opacity-0")} />
              <span>{lang.name}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
