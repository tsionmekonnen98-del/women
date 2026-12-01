'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LifeBuoy, FileLock2, Clock, FolderHeart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TABS = [
  { href: '/', key: 'nav.home', icon: Home },
  { href: '/get-help', key: 'nav.getHelp', icon: LifeBuoy },
  { href: '/report', key: 'nav.report', icon: FileLock2 },
  { href: '/checkin', key: 'nav.checkin', icon: Clock },
  { href: '/my-plan', key: 'nav.myPlan', icon: FolderHeart },
] as const;

/**
 * Section 13.1: Bottom nav, maximum 5 tabs:
 * Home | Get Help | Report | Check-in | My Plan
 */
export function BottomNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-warm-200 bg-white/95 backdrop-blur-sm"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === '/'
              ? pathname === '/'
              : pathname?.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`touch-target flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium ${
                active
                  ? 'text-plum-700 font-bold bg-plum-50/70'
                  : 'text-warm-700 hover:bg-warm-50'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate max-w-full">{t(tab.key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
