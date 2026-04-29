import { ReactNode } from 'react';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
  hideNav?: boolean;
}

export function AppLayout({ children, title, hideNav }: AppLayoutProps) {
  return (
    <div className="h-[100dvh] h-[100svh] bg-background flex flex-col overflow-hidden touch-manipulation">
      <AppHeader title={title} />
      <main
        className={
          hideNav
            ? "flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain"
            : "flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))]"
        }
      >
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
