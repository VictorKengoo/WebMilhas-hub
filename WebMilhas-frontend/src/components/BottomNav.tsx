import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, MessageSquare, User, Briefcase, Package, ClipboardList, Wallet } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAppModeStore } from '@/stores/appModeStore';
import { cn } from '@/lib/utils';

export function BottomNav() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { mode } = useAppModeStore();
  const location = useLocation();

  // Buyer mode navigation
  const buyerNavItems = [
    { to: '/home', icon: Home, label: 'Início' },
    ...(isAuthenticated
      ? [
          { to: '/my-purchases', icon: ClipboardList, label: 'Pedidos' },
          { to: '/messages', icon: MessageSquare, label: t('nav.messages') },
          { to: '/profile', icon: User, label: t('nav.profile') },
        ]
      : []),
  ];

  // Seller mode navigation
  const sellerNavItems = [
    { to: '/seller-dashboard', icon: Briefcase, label: 'Oportunidades' },
    { to: '/wallet', icon: Wallet, label: 'Carteira' },
    { to: '/messages', icon: MessageSquare, label: t('nav.messages') },
    { to: '/profile', icon: User, label: t('nav.profile') },
  ];

  const navItems = mode === 'seller' ? sellerNavItems : buyerNavItems;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 w-full max-w-[430px] mx-auto bg-background/95 backdrop-blur-lg safe-area-bottom md:left-1/2 md:right-auto md:-translate-x-1/2">
      <div className="px-3 py-2">
        <div className="flex items-center justify-around h-16 px-2 bg-card rounded-2xl shadow-lg max-w-lg mx-auto" style={{ boxShadow: 'var(--shadow-lg)' }}>
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            const Icon = item.icon;
            
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 py-2 px-3 rounded-xl transition-all duration-200 min-w-[56px]',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <div
                  className={cn(
                    'p-2 rounded-xl transition-all duration-200',
                    isActive && 'bg-primary/10 shadow-sm'
                  )}
                  style={isActive ? { boxShadow: '0 2px 8px -2px hsl(199 89% 48% / 0.2)' } : {}}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className={cn(
                  'text-[10px] font-semibold leading-tight transition-colors',
                  isActive && 'text-primary'
                )}>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
