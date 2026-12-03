'use client';

import { useEffect } from 'react';
import { Sidebar, MobileNav } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { ensureSimulation } from '@/lib/store';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ensureSimulation();
  }, []);

  return (
    <div className="min-h-screen md:grid md:grid-cols-[232px_minmax(0,1fr)]">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-col">
        <Topbar />
        <MobileNav />
        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-5 px-4 py-5 md:px-6 md:py-6">{children}</main>
      </div>
    </div>
  );
}
