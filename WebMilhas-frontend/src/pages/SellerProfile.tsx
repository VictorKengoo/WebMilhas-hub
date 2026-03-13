import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Building2,
  Calendar,
  ShoppingBag,
  Star,
  MessageCircle,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { ReputationBadge } from '@/components/ReputationBadge';
import { ListingCard } from '@/components/ListingCard';
import { useProfile } from '@/hooks/useProfile';
import { useSellerListings } from '@/hooks/useListings';
import { useUserReviews } from '@/hooks/useReviews';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

const SellerProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const { data: seller, isLoading: sellerLoading } = useProfile(id || '');
  const { data: listings, isLoading: listingsLoading } = useSellerListings(id || '');
  const { data: reviews, isLoading: reviewsLoading } = useUserReviews(id || '');

  const isLoading = sellerLoading || listingsLoading || reviewsLoading;

  if (isLoading) {
    return (
      <AppLayout hideNav>
        <div className="px-4 py-4">
          <Skeleton className="h-48 w-full rounded-xl mb-4" />
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!seller) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <h1 className="text-xl font-bold text-foreground mb-2">
            Vendedor não encontrado
          </h1>
          <p className="text-muted-foreground mb-4">
            O perfil que você procura não existe ou foi removido.
          </p>
          <Button onClick={() => navigate(-1)}>
            <ArrowLeft size={16} className="mr-2" />
            Voltar
          </Button>
        </div>
      </AppLayout>
    );
  }

  const activeListings = listings?.filter((l) => l.status === 'active') || [];
  const soldListings = listings?.filter((l) => l.status === 'sold') || [];
  const totalSales = seller.total_sales || 0;
  const totalPurchases = seller.total_purchases || 0;
  const isNewUser = totalSales === 0 && totalPurchases === 0;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const getMemberSince = (date: string) => {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - new Date(date).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) return `${diffDays} dias`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} meses`;
    return `${Math.floor(diffDays / 365)} ano(s)`;
  };

  const positiveReviews = reviews?.filter((r) => r.rating >= 4).length || 0;
  const negativeReviews = reviews?.filter((r) => r.rating <= 2).length || 0;
  const neutralReviews = reviews?.filter((r) => r.rating === 3).length || 0;

  return (
    <AppLayout hideNav>
      {/* Back Header */}
      <div className="sticky top-14 z-30 bg-card/95 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={20} />
            <span className="text-sm font-medium">Voltar</span>
          </button>
        </div>
      </div>

      <div className="px-4 py-4 pb-24">
        {/* Seller Header */}
        <Card className="mb-4">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-20 w-20 border-4 border-border mb-4">
                <AvatarImage src={seller.avatar_url || ''} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                  {(seller.full_name || seller.display_name || 'U').substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <h1 className="text-xl font-bold text-foreground mb-1">
                {seller.full_name || seller.display_name || 'Usuário'}
              </h1>
              
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
                {seller.user_type === 'PF' ? <User size={14} /> : <Building2 size={14} />}
                <span>{seller.user_type === 'PF' ? 'Pessoa Física' : 'Empresa'}</span>
              </div>

              {/* New User Badge */}
              {isNewUser && (
                <Badge variant="secondary" className="mb-3 bg-primary/10 text-primary border-primary/20">
                  <Sparkles size={12} className="mr-1" />
                  Novo no WebMilhas
                </Badge>
              )}

              <ReputationBadge
                score={seller.reputation_score || 0}
                reviews={[]}
                sellerName={seller.full_name || seller.display_name || 'Usuário'}
                sellerId={seller.id}
                size="lg"
                showDetails
              />
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Calendar size={20} className="text-primary" />
              </div>
              <p className="text-lg font-bold text-foreground">
                {getMemberSince(seller.created_at || new Date().toISOString())}
              </p>
              <p className="text-xs text-muted-foreground">No app</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <ShoppingBag size={20} className="text-success" />
              </div>
              <p className="text-lg font-bold text-foreground">{totalSales}</p>
              <p className="text-xs text-muted-foreground">Vendas</p>
            </CardContent>
          </Card>

          <Link to={`/seller/${seller.id}/reviews`}>
            <Card className="cursor-pointer hover:border-primary/50 transition-colors">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Star size={20} className="text-warning" />
                </div>
                <p className="text-lg font-bold text-foreground">
                  {(seller.reputation_score || 0).toFixed(1)}
                </p>
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  <span>Nota</span>
                  <ChevronRight size={12} />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Member Info */}
        <Card className="mb-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Informações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">Membro desde</span>
              <span className="text-sm font-medium text-foreground">
                {formatDate(seller.created_at || new Date().toISOString())}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">Tipo de conta</span>
              <Badge variant="outline">
                {seller.user_type === 'PF' ? 'Pessoa Física' : 'Pessoa Jurídica'}
              </Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">Anúncios ativos</span>
              <span className="text-sm font-medium text-foreground">
                {activeListings.length}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">Total de avaliações</span>
              <span className="text-sm font-medium text-foreground">
                {reviews?.length || 0}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Reviews Summary */}
        {reviews && reviews.length > 0 && (
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Resumo das Avaliações</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-success" />
                    <span className="text-sm">Positivas</span>
                  </div>
                  <span className="font-medium">{positiveReviews}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-warning" />
                    <span className="text-sm">Neutras</span>
                  </div>
                  <span className="font-medium">{neutralReviews}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-destructive" />
                    <span className="text-sm">Negativas</span>
                  </div>
                  <span className="font-medium">{negativeReviews}</span>
                </div>
              </div>

              <Separator className="my-4" />

              {/* Individual Reviews */}
              <div className="space-y-4">
                {reviews.slice(0, 3).map((review) => (
                  <div key={review.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={review.reviewer.avatar_url || ''} />
                        <AvatarFallback className="text-xs">
                          {(review.reviewer.full_name || 'U').substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">{review.reviewer.full_name || 'Usuário'}</span>
                          <div className="flex items-center gap-1">
                            <Star size={12} className="fill-warning text-warning" />
                            <span className="text-sm font-medium">{review.rating}</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{review.comment}</p>
                        <span className="text-xs text-muted-foreground mt-1 block">
                          {formatDate(review.created_at || '')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {reviews.length > 3 && (
                <Link to={`/seller/${seller.id}/reviews`}>
                  <Button variant="ghost" className="w-full mt-4">
                    Ver todas as {reviews.length} avaliações
                    <ChevronRight size={16} className="ml-1" />
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        )}

        {/* No Reviews Message for New Users */}
        {(!reviews || reviews.length === 0) && (
          <Card className="mb-4">
            <CardContent className="p-6 text-center">
              <Sparkles size={32} className="mx-auto mb-3 text-primary/50" />
              <h3 className="font-medium text-foreground mb-1">Novo no WebMilhas!</h3>
              <p className="text-sm text-muted-foreground">
                Este vendedor ainda não possui avaliações. Seja o primeiro a avaliar!
              </p>
            </CardContent>
          </Card>
        )}

        {/* Seller Listings */}
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="active">
              Ativos ({activeListings.length})
            </TabsTrigger>
            <TabsTrigger value="sold">
              Vendidos ({soldListings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            {activeListings.length > 0 ? (
              <div className="flex flex-col gap-6">
                {activeListings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">
                    Nenhum anúncio ativo no momento
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="sold">
            {soldListings.length > 0 ? (
              <div className="flex flex-col gap-6">
                {soldListings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">
                    Nenhuma venda concluída ainda
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Fixed CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-card/95 backdrop-blur-lg border-t border-border safe-area-bottom">
        <Button className="w-full h-12 btn-sky text-base">
          <MessageCircle size={20} className="mr-2" />
          Enviar Mensagem
        </Button>
      </div>
    </AppLayout>
  );
};

export default SellerProfile;
