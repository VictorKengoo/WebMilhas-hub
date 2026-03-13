import { useNavigate } from 'react-router-dom';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { ListingCard } from '@/components/ListingCard';
import { useUserFavorites, useToggleFavorite } from '@/hooks/useFavorites';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const Favorites = () => {
  const navigate = useNavigate();
  const { data: favorites, isLoading } = useUserFavorites();
  const toggleFavorite = useToggleFavorite();

  const handleRemoveFavorite = (listingId: string) => {
    toggleFavorite.mutate(
      { listingId, isFavorited: true },
      {
        onSuccess: () => {
          toast.success('Removido dos favoritos');
        },
        onError: () => {
          toast.error('Erro ao remover dos favoritos');
        },
      }
    );
  };

  if (isLoading) {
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

  const hasNoFavorites = !favorites || favorites.length === 0;

  return (
    <AppLayout>
      {/* Header */}
      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <Heart size={16} className="text-primary" />
            </div>
            <h1 className="text-lg font-bold text-foreground">Favoritos</h1>
          </div>
          {favorites && favorites.length > 0 && (
            <span className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">
              {favorites.length} {favorites.length === 1 ? 'item' : 'itens'}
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
                Salve os anúncios que você gostou clicando no coração para acompanhá-los aqui.
              </p>
              <Button onClick={() => navigate('/search')} className="btn-sky">
                <ShoppingBag size={18} className="mr-2" />
                Explorar Anúncios
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {favorites.map((favorite) => (
              <div key={favorite.id} className="relative group">
                <ListingCard listing={favorite.listing} />
                
                {/* Remove Button */}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-4 right-4 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Remover dos favoritos?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Este anúncio será removido da sua lista de favoritos.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleRemoveFavorite(favorite.listing_id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Remover
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Favorites;
