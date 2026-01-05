'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Bot, List, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

const navItems = [
  { href: '/', labelKey: 'bottom_nav.home', icon: Home },
  { href: '/ai-tasks', labelKey: 'bottom_nav.ai_tasks', icon: Bot },
  { href: '/devices', labelKey: 'bottom_nav.devices', icon: List },
  { href: '/settings', labelKey: 'bottom_nav.settings', icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-card/95 backdrop-blur-sm border rounded-full shadow-lg z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link href={item.href} key={item.href} className="flex flex-col items-center justify-center text-center w-1/4">
              <item.icon
                className={cn(
                  'h-6 w-6 transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )}
              />
              <span
                className={cn(
                  'text-xs mt-1 transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {t(item.labelKey)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
