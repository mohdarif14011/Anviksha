'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PageHeaderProps {
  title: string;
}

export function PageHeader({ title }: PageHeaderProps) {
  const router = useRouter();

  const handleLanguageChange = () => {
    // In a real app, this would open a language selection modal or dropdown
    alert('Change language');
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
        <span className="sr-only">Back</span>
      </Button>
      <h1 className="flex-1 text-center text-lg font-medium truncate">{title}</h1>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleLanguageChange}
        className="h-8 w-8"
      >
        <Globe className="h-5 w-5" />
        <span className="sr-only">Change language</span>
      </Button>
    </header>
  );
}
