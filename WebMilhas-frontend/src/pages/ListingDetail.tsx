import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Plane,
  ArrowLeft,
  MessageCircle,
  ArrowRight,
  User,
  Building2,
  AlertTriangle,
  Calendar,
  Share2,
  Heart,
  Coins,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { AppHeader } from '@/components/AppHeader';
import { ReputationBadge } from '@/components/ReputationBadge';
import { ShareDialog } from '@/components/ShareDialog';
import { useListing, useSellerListings } from '@/hooks/useListings';
import { useFavoriteStatus, useToggleFavorite } from '@/hooks/useFavorites';
import { useStartConversation } from '@/hooks/useConversations';
import { useAuthStore } from '@/stores/authStore';
import { ListingCard } from '@/components/ListingCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { cabinClassLabels, CabinClass } from '@/types';
import { toast } from 'sonner';

const ListingDetail = () => {
  const queryClient = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  
  const { data: listing, isLoading } = useListing(id || '');
  const { data: allSellerListings } = useSellerListings(listing?.seller_id || '');
  const { data: isFavorited } = useFavoriteStatus(id || '');
  const toggleFavorite = useToggleFavorite();
  const startConversation = useStartConversation();
  
  const sellerListings = allSellerListings?.filter(
    (l) => l.id !== listing?.id && l.status === 'active'
  ) || [];

  const handleToggleFavorite = () => {
    if (!user) {
      toast.error('Você precisa estar logado para favoritar');
      navigate('/auth');
      return;
    }
    
    if (!id) return;
    
    toggleFavorite.mutate(
      { listingId: id, isFavorited: !!isFavorited },
      {
        onError: () => {
          toast.error('Erro ao atualizar favoritos');
        },
      }
    );
  };

  const getShareText = () => {
    if (!listing) return 'Confira este anúncio';
    return listing.listing_type === 'trecho'
      ? `${listing.origin_code} → ${listing.destination_code} - ${listing.airline}`
      : listing.title;
  };

  if (isLoading) {
    return (
      <AppLayout hideNav>
        <div className="px-4 py-4">
          <Skeleton className="h-64 w-full rounded-xl mb-4" />
          <Skeleton className="h-32 w-full rounded-xl mb-4" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </AppLayout>
    );
  }

  if (!listing) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <h1 className="text-xl font-bold text-foreground mb-2">
            Anúncio não encontrado
          </h1>
          <p className="text-muted-foreground mb-4">
            O anúncio que você procura não existe ou foi removido.
          </p>
          <Button onClick={() => navigate(-1)}>
            <ArrowLeft size={16} className="mr-2" />
            Voltar
          </Button>
        </div>
      </AppLayout>
    );
  }

  const cabinClass = listing.cabin_class as CabinClass | null;
  const sellerName = listing.seller?.full_name || listing.seller?.display_name || 'Usuário';
  const isNewSeller = (listing.seller?.total_sales || 0) === 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatMiles = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const formatPricePerMilheiro = (pricePerMile: number) => {
    const pricePerMilheiro = pricePerMile * 1000;
    return pricePerMilheiro.toFixed(2);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const isTrecho = listing.listing_type === 'trecho';

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <AppHeader />
      {/* Back Header */}
      <div className="bg-card/95 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={20} />
            <span className="text-sm font-medium">Voltar</span>
          </button>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className={`h-9 w-9 ${isFavorited ? 'text-destructive' : ''}`}
              onClick={handleToggleFavorite}
              disabled={toggleFavorite.isPending}
            >
              <Heart size={20} className={isFavorited ? 'fill-current' : ''} />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9 text-primary"
              onClick={() => setShareDialogOpen(true)}
            >
              <Share2 size={20} />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-24">
        {/* Main Info */}
        <Card className="mb-4">
          <CardContent className="p-4">
            {/* Airline Badge */}
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                <Plane size={12} className="mr-1" />
                {listing.airline}
              </Badge>
              {cabinClass && (
                <Badge variant="secondary">
                  {cabinClassLabels[cabinClass]}
                </Badge>
              )}
              {listing.status === 'sold' && (
                <Badge variant="secondary" className="bg-muted">Vendido</Badge>
              )}
            </div>

            {/* Route or Title */}
            {isTrecho ? (
              <div className="mb-4">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-2xl font-bold text-foreground">{listing.origin_code}</span>
                  <ArrowRight size={24} className="text-primary" />
                  <span className="text-2xl font-bold text-foreground">{listing.destination_code}</span>
                  {listing.is_round_trip && (
                    <Badge variant="outline" className="ml-auto">Ida e volta</Badge>
                  )}
                </div>
                <p className="text-muted-foreground">
                  {listing.origin_name} → {listing.destination_name}
                </p>
              </div>
            ) : (
              <div className="mb-4">
                <h1 className="text-xl font-bold text-foreground mb-2">{listing.title}</h1>
                {listing.mileage_quantity && (
                  <div className="flex items-center gap-2">
                    <Coins size={18} className="text-primary" />
                    <span className="font-semibold">{formatMiles(listing.mileage_quantity)} milhas</span>
                    {listing.price_per_mile && (
                      <Badge variant="secondary">
                        R$ {formatPricePerMilheiro(listing.price_per_mile)}/milheiro
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Trip Details */}
            {isTrecho && (
              <div className="flex flex-wrap gap-3 mb-4">
                {listing.departure_date && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <Calendar size={14} className="text-muted-foreground" />
                    <span>Ida: {formatDate(listing.departure_date)}</span>
                  </div>
                )}
                {listing.return_date && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <Calendar size={14} className="text-muted-foreground" />
                    <span>Volta: {formatDate(listing.return_date)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Price */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
              <span className="text-xs text-muted-foreground block mb-1">
                Valor total
              </span>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-3xl font-bold text-primary">
                  {formatCurrency(listing.price_total)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        {listing.description && (
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Descrição</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {listing.description}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Seller Info */}
        {listing.seller && (
          <Link to={`/seller/${listing.seller.id}`}>
            <Card className="mb-4 transition-all hover:border-primary/50 hover:shadow-md cursor-pointer">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  Vendedor
                  <ChevronRight size={18} className="text-muted-foreground" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 border-2 border-border">
                    <AvatarImage src={listing.seller.avatar_url || ''} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {sellerName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{sellerName}</h3>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      {listing.seller.user_type === 'PF' ? <User size={12} /> : <Building2 size={12} />}
                      <span>{listing.seller.user_type === 'PF' ? 'Pessoa Física' : 'Empresa'}</span>
                    </div>
                    {isNewSeller && (
                      <Badge variant="secondary" className="mt-1 bg-primary/10 text-primary border-primary/20 text-xs">
                        <Sparkles size={10} className="mr-1" />
                        Novo
                      </Badge>
                    )}
                  </div>
                  <ReputationBadge
                    score={listing.seller.reputation_score || 0}
                    reviews={[]}
                    sellerName={sellerName}
                    sellerId={listing.seller.id}
                    size="md"
                  />
                </div>
              </CardContent>
            </Card>
          </Link>
        )}

        {/* Safety Tips */}
        <Card className="mb-4 border-warning/30 bg-warning/5">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <AlertTriangle size={18} className="text-warning shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground text-sm mb-1">
                  Dicas de Segurança
                </h4>
                <ul className="text-xs text-muted-foreground space-y-0.5">
                  <li>• Verifique a reputação do vendedor</li>
                  <li>• Nunca compartilhe senhas ou dados bancários</li>
                  <li>• Confirme a transferência antes do pagamento</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Other Listings */}
        {sellerListings.length > 0 && (
          <div className="mb-4">
            <h3 className="font-semibold text-foreground mb-3">
              Outros anúncios do vendedor
            </h3>
            <div className="flex flex-col gap-6">
              {sellerListings.slice(0, 2).map((otherListing) => (
                <ListingCard key={otherListing.id} listing={otherListing} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fixed CTA */}
      <div className="fixed bottom-4 left-4 right-4 p-3 rounded-2xl bg-card/95 backdrop-blur-lg border border-border shadow-sm">
        {listing.seller_id === user?.id ? (
          <Button 
            className="w-full h-12 text-base"
            variant="secondary"
            onClick={() => navigate('/seller-dashboard')}
          >
            Este é seu anúncio
          </Button>
        ) : (
          <Button 
            className="w-full h-12 btn-sky text-base"
            disabled={startConversation.isPending}
            onClick={() => {
              if (!user) {
                toast.error('Você precisa estar logado para negociar');
                navigate('/auth');
                return;
              }
              
              if (!id || !listing.seller_id) return;
              
              startConversation.mutate(
                { listingId: id, sellerId: listing.seller_id },
                {
                  onSuccess: (data) => {
                    // Pre-seed conversation cache to avoid loading delay
                    queryClient.setQueryData(['conversation', data.id], {
                      id: data.id,
                      listing_id: id,
                      buyer_id: user.id,
                      seller_id: listing.seller_id,
                      created_at: new Date().toISOString(),
                      listing: {
                        id: listing.id,
                        title: listing.title,
                        price_total: listing.price_total,
                        listing_type: listing.listing_type,
                        origin_code: listing.origin_code,
                        destination_code: listing.destination_code,
                        airline: listing.airline,
                        seller_id: listing.seller_id,
                      },
                      other_user: listing.seller ? {
                        id: listing.seller.id,
                        display_name: listing.seller.display_name,
                        full_name: listing.seller.full_name,
                        avatar_url: listing.seller.avatar_url,
                      } : null,
                    });
                    // Pre-seed empty messages if new conversation
                    if (data.isNew) {
                      queryClient.setQueryData(['messages', data.id], []);
                    }
                    navigate(`/messages?conversation=${data.id}`);
                  },
                  onError: () => {
                    toast.error('Erro ao iniciar conversa');
                  },
                }
              );
            }}
          >
            <MessageCircle size={20} className="mr-2" />
            {startConversation.isPending ? 'Abrindo...' : 'Iniciar Negociação'}
          </Button>
        )}
      </div>

      {/* Share Dialog */}
      <ShareDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        url={window.location.href}
        title={listing.title}
        text={getShareText()}
      />
    </div>
  );
};

export default ListingDetail;
