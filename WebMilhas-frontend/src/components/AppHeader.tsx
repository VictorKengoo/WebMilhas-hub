import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Plane, Bell, HelpCircle, Settings, FileText, Shield, LogOut, X, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { UserMenu } from '@/components/UserMenu';
import { useAuthStore } from '@/stores/authStore';
import { useAppModeStore } from '@/stores/appModeStore';
import { useAuth } from '@/hooks/useAuth';
interface AppHeaderProps {
  title?: string;
  showBack?: boolean;
}
export function AppHeader({
  title
}: AppHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const {
    profile,
    signOut
  } = useAuthStore();
  const {
    mode
  } = useAppModeStore();
  const {
    isAuthenticated
  } = useAuth();
  const buyerMenuItems = [{
    icon: Bell,
    label: 'Notificações',
    path: '/notifications',
    badge: 3
  }, {
    icon: Heart,
    label: 'Favoritos',
    path: '/favorites'
  }, {
    icon: HelpCircle,
    label: 'Central de Ajuda',
    path: '/help'
  }, {
    icon: Settings,
    label: 'Configurações',
    path: '/settings'
  }];
  const sellerMenuItems = [{
    icon: Bell,
    label: 'Notificações',
    path: '/notifications',
    badge: 3
  }, {
    icon: FileText,
    label: 'Meus Anúncios',
    path: '/my-listings'
  }, {
    icon: Shield,
    label: 'Segurança',
    path: '/security'
  }, {
    icon: Settings,
    label: 'Configurações',
    path: '/settings'
  }];
  const menuItems = mode === 'seller' ? sellerMenuItems : buyerMenuItems;
  const handleSignOut = async () => {
    await signOut();
    setIsOpen(false);
  };
  return <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-lg safe-area-top">
      <div className="flex items-center justify-between h-14 px-4">
        {/* Logo */}
        <Link to={mode === 'seller' ? '/seller-dashboard' : '/home'} className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg" style={{
          boxShadow: '0 4px 16px -4px hsl(199 89% 48% / 0.4)'
        }}>
            <Plane className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">Web<span className="text-primary">Milhas</span></span>
        </Link>

        {/* Title (optional) */}
        {title}

        {/* Menu Button */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl hover:bg-secondary">
              <Menu size={22} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] p-0">
            <SheetHeader className="p-4 pb-0">
              <SheetTitle className="text-left">Menu</SheetTitle>
            </SheetHeader>

            {/* User Menu Section */}
            {isAuthenticated && <div className="p-4">
                <UserMenu />
              </div>}

            <Separator />

            {/* Menu Items */}
            <nav className="p-2">
              {menuItems.map(item => <Link key={item.path} to={item.path} onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-3 rounded-lg text-foreground hover:bg-secondary/70 transition-colors">
                  <item.icon size={20} className="text-muted-foreground" />
                  <span className="flex-1 font-medium">{item.label}</span>
                  {item.badge && <Badge className="bg-primary text-primary-foreground h-5 min-w-5 flex items-center justify-center text-xs">
                      {item.badge}
                    </Badge>}
                </Link>)}
            </nav>

            <Separator />

            {/* Logout */}
            {isAuthenticated && <div className="p-2">
                <button onClick={handleSignOut} className="flex items-center gap-3 w-full px-3 py-3 rounded-lg text-destructive hover:bg-destructive/10 transition-colors">
                  <LogOut size={20} />
                  <span className="font-medium">Sair</span>
                </button>
              </div>}

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
              <p className="text-xs text-muted-foreground">
                WebMilhas v1.0.0
              </p>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>;
}