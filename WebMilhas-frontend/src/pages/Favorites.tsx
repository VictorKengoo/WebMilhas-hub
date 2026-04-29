import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Users, ArrowRight } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { useUserFavorites } from '@/hooks/useFavorites';
import { useOpenTripRequests } from '@/hooks/useTripRequests';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppModeStore } from '@/stores/appModeStore';

const Favorites = () => {
  const navigate = useNavigate();
  const { mode } = useAppModeStore();
  const { data: favorites, isLoading } = useUserFavorites();
  const { data: openRequests, isLoading: isLoadingRequests } = useOpenTripRequests();

  const isSellerMode = mode === 'seller';
  const buyerFavoriteSellers = Array.from(
    new Map(
      (favorites || [])
        .map((favorite) => (favorite as any).listing?.seller)
        .filter(Boolean)
        .map((seller: any) => [seller.id, seller])
    ).values()
  );

  if (isLoading || (isSellerMode && isLoadingRequests)) {
    return (
      <AppLayout>
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 mb-6">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <Skeleton className="h-6 w-32" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </AppLayout>
    );
  }

  const hasNoFavorites = isSellerMode
    ? !openRequests || openRequests.length === 0
    : buyerFavoriteSellers.length === 0;

  return (
    <AppLayout>
      {/* Header */}
      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              {isSellerMode ? <ShoppingBag size={16} className="text-primary" /> : <Heart size={16} className="text-primary" />}
            </div>
            <h1 className="text-lg font-bold text-foreground">
              {isSellerMode ? 'Pedidos Favoritos' : 'Vendedores Favoritos'}
            </h1>
          </div>
          {!hasNoFavorites && (
            <span className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">
              {isSellerMode ? openRequests?.length || 0 : buyerFavoriteSellers.length}{' '}
              {(isSellerMode ? openRequests?.length || 0 : buyerFavoriteSellers.length) === 1 ? 'item' : 'itens'}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 pb-20">
        {hasNoFavorites ? (
          <Card className="mt-8">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Heart size={32} className="text-primary" />
              </div>
              <h2 className="text-lg font-semibold text-foreground mb-2">
                Nenhum favorito ainda
              </h2>
              <p className="text-muted-foreground mb-6 max-w-xs mx-auto">
                {isSellerMode
                  ? 'Quando houver pedidos disponíveis, eles aparecerão aqui para acompanhamento.'
                  : 'Favorite vendedores para acompanhar seus anúncios e reputação.'}
              </p>
              <Button onClick={() => navigate(isSellerMode ? '/seller-opportunities' : '/sellers')} className="btn-sky">
                <ShoppingBag size={18} className="mr-2" />
                {isSellerMode ? 'Ver Pedidos' : 'Explorar Vendedores'}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {isSellerMode
              ? openRequests?.map((request) => (
                  <Card
                    key={request.id}
                    className="cursor-pointer hover:bg-secondary/40 transition-colors"
                    onClick={() => navigate(`/request/${request.id}/bids`)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate">
                            {request.origin_code} <ArrowRight size={14} className="inline text-primary mx-1" /> {request.destination_code}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(request.departure_date).toLocaleDateString('pt-BR')} • {request.passengers} pax
                          </p>
                        </div>
                        <Button size="sm" variant="outline">Ver pedido</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              : buyerFavoriteSellers.map((seller: any) => (
                  <Card
                    key={seller.id}
                    className="cursor-pointer hover:bg-secondary/40 transition-colors"
                    onClick={() => navigate(`/seller/${seller.id}`)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users size={18} className="text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">
                            {seller.display_name || seller.full_name || 'Vendedor'}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {seller.email || 'Ver perfil do vendedor'}
                          </p>
                        </div>
                        <Button size="sm" variant="outline">Ver vendedor</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Favorites;
