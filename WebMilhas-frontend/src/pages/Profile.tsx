import { Link, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { User, Star, FileText, Settings, ChevronRight, LogIn, Heart, ShoppingBag, LayoutDashboard, Package, MessageSquare, TrendingUp } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { UserMenu } from '@/components/UserMenu';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import { useAppModeStore } from '@/stores/appModeStore';
import { useSellerListings } from '@/hooks/useListings';
import { useUserFavorites } from '@/hooks/useFavorites';
import { useOpenTripRequests } from '@/hooks/useTripRequests';
const Profile = () => {
  const navigate = useNavigate();
  const {
    isAuthenticated
  } = useAuth();
  const {
    profile
  } = useAuthStore();
  const {
    mode
  } = useAppModeStore();
  const {
    data: listings
  } = useSellerListings(profile?.id || '');
  const {
    data: favorites
  } = useUserFavorites();
  const {
    data: openRequests
  } = useOpenTripRequests();
  const activeListings = listings?.filter(l => l.status === 'active') || [];
  const soldListings = listings?.filter(l => l.status === 'sold') || [];
  const favoriteSellersCount = new Set((favorites || []).map((f) => ((f as any).listing?.seller?.id as string | undefined)).filter(Boolean)).size;
  const buyerMenuItems = [{
    icon: Heart,
    label: 'Vendedores Favoritos',
    path: '/favorites',
    count: favoriteSellersCount
  }, {
    icon: ShoppingBag,
    label: 'Minhas Compras',
    path: '/my-purchases'
  }, {
    icon: Star,
    label: 'Minhas Avaliações',
    path: '/my-reviews'
  }, {
    icon: Settings,
    label: 'Configurações',
    path: '/settings'
  }];
  const sellerMenuItems = [{
    icon: Heart,
    label: 'Pedidos Favoritos',
    path: '/favorites',
    count: openRequests?.length || 0
  }, {
    icon: LayoutDashboard,
    label: 'Dashboard',
    path: '/seller-dashboard'
  }, {
    icon: Package,
    label: 'Meus Anúncios',
    path: '/my-listings',
    count: activeListings.length
  }, {
    icon: TrendingUp,
    label: 'Vendas',
    path: '/my-sales',
    count: soldListings.length
  }, {
    icon: Star,
    label: 'Avaliações Recebidas',
    path: profile?.id ? `/seller/${profile.id}/reviews` : '#',
    count: profile?.total_reviews || 0
  }, {
    icon: MessageSquare,
    label: 'Mensagens',
    path: '/messages'
  }, {
    icon: Settings,
    label: 'Configurações',
    path: '/settings'
  }];
  const menuItems = mode === 'seller' ? sellerMenuItems : buyerMenuItems;
  if (!isAuthenticated) {
    return <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <User size={32} className="text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">
            Entre na sua conta
          </h2>
          <p className="text-muted-foreground mb-6 max-w-xs">
            Faça login para gerenciar seus anúncios e negociações
          </p>
          <Button className="btn-sky w-full max-w-xs" onClick={() => navigate('/auth')}>
            <LogIn size={18} className="mr-2" />
            Entrar
          </Button>
        </div>
      </AppLayout>;
  }
  const userName = profile?.full_name || profile?.display_name || 'Usuário';
  const userEmail = profile?.email || '';
  const userAvatar = profile?.avatar_url || '';
  const reputationScore = profile?.reputation_score || 0;
  const totalReviews = profile?.total_reviews || 0;
  return <AppLayout>
      <div className="px-4 py-6">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={userAvatar} />
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {userName.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-foreground">
                  {userName}
                </h2>
                <p className="text-sm text-muted-foreground">{userEmail}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Star size={14} className="fill-warning text-warning" />
                  <span className="text-sm font-medium">{reputationScore.toFixed(1)}</span>
                  <span className="text-xs text-muted-foreground">
                    ({totalReviews} avaliações)
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {mode === 'seller' ? <>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{activeListings.length}</p>
                  <p className="text-xs text-muted-foreground">Anúncios ativos</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-success">{profile?.total_sales || 0}</p>
                  <p className="text-xs text-muted-foreground">Vendas realizadas</p>
                </CardContent>
              </Card>
            </> : <>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{favoriteSellersCount}</p>
                  <p className="text-xs text-muted-foreground">Vendedores favoritos</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-success">{profile?.total_purchases || 0}</p>
                  <p className="text-xs text-muted-foreground">Compras realizadas</p>
                </CardContent>
              </Card>
            </>}
        </div>

        {/* Menu Items */}
        <Card>
          <CardContent className="p-0">
            {menuItems.map((item, index) => <div key={item.label}>
                <Link to={item.path}>
                  <button className="flex items-center gap-3 w-full px-4 py-4 text-left hover:bg-secondary/50 transition-colors">
                    <item.icon size={20} className="text-muted-foreground" />
                    <span className="flex-1 font-medium text-foreground">
                      {item.label}
                    </span>
                    {item.count !== undefined && item.count > 0 && <span className="text-sm text-muted-foreground">
                        {item.count}
                      </span>}
                    <ChevronRight size={18} className="text-muted-foreground" />
                  </button>
                </Link>
                {index < menuItems.length - 1 && <Separator />}
              </div>)}
          </CardContent>
        </Card>
      </div>
    </AppLayout>;
};
export default Profile;