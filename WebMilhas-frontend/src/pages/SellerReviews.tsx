import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, ThumbsUp, ThumbsDown, Calendar, ShoppingBag, User, Building2 } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { useProfile } from '@/hooks/useProfile';
import { useSellerListings } from '@/hooks/useListings';
import { useUserReviews } from '@/hooks/useReviews';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

const SellerReviews = () => {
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
          <Skeleton className="h-24 w-full rounded-xl mb-6" />
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
          <Skeleton className="h-48 w-full rounded-xl" />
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
            O vendedor que você procura não existe.
          </p>
          <Button onClick={() => navigate(-1)}>
            <ArrowLeft size={16} className="mr-2" />
            Voltar
          </Button>
        </div>
      </AppLayout>
    );
  }

  const positiveReviews = reviews?.filter((r) => r.rating >= 4) || [];
  const negativeReviews = reviews?.filter((r) => r.rating <= 2) || [];
  const neutralReviews = reviews?.filter((r) => r.rating === 3) || [];
  
  const soldListings = listings?.filter((l) => l.status === 'sold') || [];
  const totalSales = seller.total_sales || soldListings.length;
  const totalReviews = reviews?.length || 0;

  const getScoreColor = (score: number) => {
    if (score >= 4.5) return 'text-success';
    if (score >= 4.0) return 'text-primary';
    if (score >= 3.0) return 'text-warning';
    return 'text-destructive';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 4.5) return 'bg-success/10 border-success/20';
    if (score >= 4.0) return 'bg-primary/10 border-primary/20';
    if (score >= 3.0) return 'bg-warning/10 border-warning/20';
    return 'bg-destructive/10 border-destructive/20';
  };

  // Calculate time on app
  const createdAt = new Date(seller.created_at || new Date());
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
  const getMemberSince = () => {
    if (diffDays < 30) return `${diffDays} dias`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} meses`;
    return `${Math.floor(diffDays / 365)} ano(s)`;
  };

  // Rating distribution
  const ratingCounts = [5, 4, 3, 2, 1].map(rating => 
    reviews?.filter(r => r.rating === rating).length || 0
  );
  const maxRatingCount = Math.max(...ratingCounts, 1);

  const ReviewCard = ({ review }: { review: NonNullable<typeof reviews>[0] }) => (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10 border border-border">
            <AvatarImage src={review.reviewer.avatar_url || ''} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {(review.reviewer.full_name || 'U').substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-medium text-foreground truncate">
                {review.reviewer.full_name || review.reviewer.display_name || 'Usuário'}
              </span>
              <div className="flex items-center gap-0.5 shrink-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      i < review.rating
                        ? 'fill-warning text-warning'
                        : 'text-muted-foreground/30'
                    }
                  />
                ))}
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {review.comment}
            </p>
            <span className="text-xs text-muted-foreground/70 mt-2 block">
              {new Date(review.created_at || '').toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              })}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const reputationScore = seller.reputation_score || 0;

  return (
    <AppLayout hideNav>
      {/* Header */}
      <div className="sticky top-14 z-30 bg-card/95 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-semibold text-foreground">Avaliações</h1>
        </div>
      </div>

      <div className="px-4 py-4 pb-20">
        {/* Seller Info - NOT A LINK/BUTTON */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-14 w-14 border-2 border-border">
                <AvatarImage src={seller.avatar_url || ''} />
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {(seller.full_name || seller.display_name || 'U').substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="font-semibold text-foreground">
                  {seller.full_name || seller.display_name || 'Usuário'}
                </h2>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  {seller.user_type === 'PF' ? <User size={12} /> : <Building2 size={12} />}
                  <span>{seller.user_type === 'PF' ? 'Pessoa Física' : 'Empresa'}</span>
                </div>
              </div>
              <div className={`px-3 py-2 rounded-lg border ${getScoreBgColor(reputationScore)}`}>
                <div className="flex items-center gap-1">
                  <Star size={16} className="fill-warning text-warning" />
                  <span className={`font-bold ${getScoreColor(reputationScore)}`}>
                    {reputationScore.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <Calendar size={20} className="mx-auto mb-2 text-primary" />
              <span className="text-lg font-bold text-foreground block">{getMemberSince()}</span>
              <span className="text-xs text-muted-foreground">No app</span>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <ShoppingBag size={20} className="mx-auto mb-2 text-success" />
              <span className="text-lg font-bold text-foreground block">{totalSales}</span>
              <span className="text-xs text-muted-foreground">Vendas</span>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <Star size={20} className="mx-auto mb-2 text-warning" />
              <span className="text-lg font-bold text-foreground block">{totalReviews}</span>
              <span className="text-xs text-muted-foreground">Avaliações</span>
            </CardContent>
          </Card>
        </div>

        {/* Always show reviews section - even if empty show the empty states in tabs */}
        {totalReviews === 0 ? (
          <Card className="mb-6">
            <CardContent className="p-8 text-center">
              <Star size={40} className="mx-auto mb-4 text-muted-foreground/30" />
              <h3 className="font-semibold text-foreground mb-2">Sem avaliações ainda</h3>
              <p className="text-muted-foreground">
                Este vendedor ainda não recebeu nenhuma avaliação.
                Seja o primeiro a fazer negócio e avaliar!
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Rating Distribution */}
            <Card className="mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Distribuição das Notas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[5, 4, 3, 2, 1].map((rating, index) => (
                  <div key={rating} className="flex items-center gap-3">
                    <div className="flex items-center gap-1 w-12">
                      <span className="text-sm font-medium">{rating}</span>
                      <Star size={12} className="fill-warning text-warning" />
                    </div>
                    <Progress 
                      value={(ratingCounts[index] / maxRatingCount) * 100} 
                      className="h-2 flex-1"
                    />
                    <span className="text-sm text-muted-foreground w-8 text-right">
                      {ratingCounts[index]}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Summary */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${getScoreBgColor(reputationScore)}`}>
                      <Star size={28} className="fill-warning text-warning" />
                    </div>
                    <div>
                      <span className={`text-3xl font-bold ${getScoreColor(reputationScore)}`}>
                        {reputationScore.toFixed(1)}
                      </span>
                      <span className="text-muted-foreground text-lg">/5.0</span>
                      <p className="text-sm text-muted-foreground">{totalReviews} avaliações</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 text-sm">
                    <div className="flex items-center gap-2 text-success">
                      <ThumbsUp size={16} />
                      <span className="font-medium">{positiveReviews.length} positivas</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="ml-5 font-medium">{neutralReviews.length} neutras</span>
                    </div>
                    <div className="flex items-center gap-2 text-destructive">
                      <ThumbsDown size={16} />
                      <span className="font-medium">{negativeReviews.length} negativas</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reviews Tabs */}
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="all">
                  Todas ({totalReviews})
                </TabsTrigger>
                <TabsTrigger value="positive" className="text-success">
                  Positivas ({positiveReviews.length})
                </TabsTrigger>
                <TabsTrigger value="negative" className="text-destructive">
                  Negativas ({negativeReviews.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all">
                <div className="space-y-3">
                  {reviews?.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="positive">
                {positiveReviews.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <ThumbsUp size={32} className="mx-auto mb-3 text-muted-foreground/30" />
                      <p className="text-muted-foreground">
                        Nenhuma avaliação positiva ainda.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {positiveReviews.map((review) => (
                      <ReviewCard key={review.id} review={review} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="negative">
                {negativeReviews.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <ThumbsDown size={32} className="mx-auto mb-3 text-muted-foreground/30" />
                      <p className="text-muted-foreground">
                        Nenhuma avaliação negativa.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {negativeReviews.map((review) => (
                      <ReviewCard key={review.id} review={review} />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default SellerReviews;
