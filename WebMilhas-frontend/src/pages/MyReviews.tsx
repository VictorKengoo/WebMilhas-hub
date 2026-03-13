import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { 
  ChevronLeft, 
  Star, 
  Pencil
} from 'lucide-react';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  seller_response: string | null;
  created_at: string;
  listing: {
    id: string;
    title: string;
    airline: string;
  };
  reviewed_user: {
    id: string;
    display_name: string | null;
    full_name: string | null;
    avatar_url: string | null;
  };
  reviewer: {
    id: string;
    display_name: string | null;
    full_name: string | null;
    avatar_url: string | null;
  };
}

const StarRating = ({ rating }: { rating: number }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(star => (
      <Star
        key={star}
        className={`h-4 w-4 ${
          star <= rating 
            ? 'fill-warning text-warning' 
            : 'text-muted-foreground/30'
        }`}
      />
    ))}
  </div>
);

const MyReviews = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [givenReviews, setGivenReviews] = useState<Review[]>([]);
  const [receivedReviews, setReceivedReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('given');
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchReviews = async () => {
      const [givenRes, receivedRes] = await Promise.all([
        apiFetch('/reviews/given'),
        apiFetch(`/reviews/user/${user.id}`),
      ]);
      if (givenRes.ok) {
        const given = (await apiJson(givenRes)) as Review[] | undefined;
        if (given) setGivenReviews(given);
      }
      if (receivedRes.ok) {
        const received = (await apiJson(receivedRes)) as Review[] | undefined;
        if (received) setReceivedReviews(received);
      }
      setIsLoading(false);
    };

    fetchReviews();
  }, [user]);

  const reviews = activeTab === 'given' ? givenReviews : receivedReviews;

  const averageRating = receivedReviews.length > 0
    ? (receivedReviews.reduce((sum, r) => sum + r.rating, 0) / receivedReviews.length).toFixed(1)
    : '0.0';

  const handleEditClick = (review: Review) => {
    setEditingReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment || '');
  };

  const handleSaveEdit = async () => {
    if (!editingReview) return;

    setIsSaving(true);
    const res = await apiFetch(`/reviews/${editingReview.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ rating: editRating, comment: editComment.trim() || null }),
    });

    if (!res.ok) {
      toast.error('Erro ao atualizar avaliação');
    } else {
      toast.success('Avaliação atualizada!');
      setGivenReviews((prev) =>
        prev.map((r) =>
          r.id === editingReview.id
            ? { ...r, rating: editRating, comment: editComment.trim() || null }
            : r
        )
      );
      setEditingReview(null);
    }
    setIsSaving(false);
  };

  return (
    <AppLayout>
      <div className="px-4 py-4 pb-20">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Minhas Avaliações</h1>
        </div>

        {/* Stats */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-around">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Star className="h-5 w-5 fill-warning text-warning" />
                  <span className="text-2xl font-bold text-foreground">{averageRating}</span>
                </div>
                <p className="text-xs text-muted-foreground">Nota média</p>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{receivedReviews.length}</p>
                <p className="text-xs text-muted-foreground">Recebidas</p>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{givenReviews.length}</p>
                <p className="text-xs text-muted-foreground">Realizadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="given">
              Realizadas ({givenReviews.length})
            </TabsTrigger>
            <TabsTrigger value="received">
              Recebidas ({receivedReviews.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Reviews List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Star className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Nenhuma avaliação
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              {activeTab === 'given' 
                ? 'Suas avaliações de compras aparecerão aqui'
                : 'Avaliações que você receber aparecerão aqui'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(review => {
              const targetUser = activeTab === 'given' 
                ? review.reviewed_user 
                : review.reviewer;
              const userName = targetUser.display_name || targetUser.full_name || 'Usuário';
              
              return (
                <Card key={review.id}>
                  <CardContent className="p-4">
                    <div className="flex gap-3 mb-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={targetUser.avatar_url || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {userName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-foreground">{userName}</h4>
                          <StarRating rating={review.rating} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {review.listing.title} • {review.listing.airline}
                        </p>
                      </div>
                    </div>

                    {review.comment && (
                      <p className="text-sm text-foreground mb-2">
                        {review.comment}
                      </p>
                    )}

                    {review.seller_response && (
                      <div className="bg-secondary/50 rounded-lg p-3 mt-2">
                        <p className="text-xs text-muted-foreground mb-1">Resposta do vendedor:</p>
                        <p className="text-sm text-foreground">{review.seller_response}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(review.created_at), {
                          addSuffix: true,
                          locale: ptBR
                        })}
                      </p>
                      {activeTab === 'given' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => handleEditClick(review)}
                        >
                          <Pencil className="h-3 w-3 mr-1" />
                          Editar
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Edit Review Modal */}
        <Dialog open={!!editingReview} onOpenChange={(open) => !open && setEditingReview(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Editar Avaliação</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Nota
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star
                      key={star}
                      className={`h-8 w-8 cursor-pointer transition-all hover:scale-110 ${
                        star <= editRating 
                          ? 'fill-warning text-warning' 
                          : 'text-muted-foreground/30'
                      }`}
                      onClick={() => setEditRating(star)}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Comentário
                </label>
                <Textarea
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  placeholder="Descreva sua experiência..."
                  rows={4}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setEditingReview(null)}
                  disabled={isSaving}
                >
                  Cancelar
                </Button>
                <Button 
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                >
                  {isSaving ? 'Salvando...' : 'Salvar'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default MyReviews;
