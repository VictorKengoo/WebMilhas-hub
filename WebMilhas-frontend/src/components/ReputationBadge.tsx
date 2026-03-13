import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, ChevronDown, ThumbsUp, ThumbsDown, User as UserIcon } from 'lucide-react';
import { Review } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

interface ReputationBadgeProps {
  score: number;
  reviews: Review[];
  sellerName: string;
  sellerId?: string;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

export const ReputationBadge = React.forwardRef<HTMLDivElement, ReputationBadgeProps>(({
  score,
  reviews,
  sellerName,
  sellerId,
  size = 'md',
  showDetails = true,
}, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-base px-3 py-1.5 gap-2',
  };

  const starSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  };

  const getScoreColor = (score: number) => {
    if (score >= 4.5) return 'bg-success/10 text-success border-success/20';
    if (score >= 4.0) return 'bg-sky-100 text-sky-700 border-sky-200';
    if (score >= 3.0) return 'bg-warning/10 text-warning border-warning/20';
    return 'bg-destructive/10 text-destructive border-destructive/20';
  };

  const positiveReviews = reviews.filter((r) => r.rating >= 4);
  const negativeReviews = reviews.filter((r) => r.rating <= 2);
  const neutralReviews = reviews.filter((r) => r.rating === 3);

  const ReviewCard = ({ review }: { review: Review }) => (
    <div className="p-4 rounded-lg bg-secondary/50">
      <div className="flex items-start gap-3">
        <Avatar className="h-9 w-9">
          <AvatarImage src={review.reviewer.avatar} />
          <AvatarFallback className="bg-primary/10 text-primary text-xs">
            {review.reviewer.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-sm text-foreground truncate">
              {review.reviewer.name}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  className={
                    i < review.rating
                      ? 'fill-warning text-warning'
                      : 'text-muted-foreground/30'
                  }
                />
              ))}
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            {review.comment}
          </p>
          <span className="text-xs text-muted-foreground/70 mt-2 block">
            {new Date(review.createdAt).toLocaleDateString('pt-BR')}
          </span>
        </div>
      </div>
    </div>
  );

  const badgeContent = (
    <div
      className={`inline-flex items-center rounded-full border font-medium transition-all ${
        sizeClasses[size]
      } ${getScoreColor(score)} ${
        showDetails ? 'cursor-pointer hover:shadow-sm' : ''
      }`}
    >
      <Star
        size={starSizes[size]}
        className="fill-current"
      />
      <span>{score.toFixed(1)}</span>
      {showDetails && reviews.length > 0 && (
        <ChevronDown size={starSizes[size]} className="opacity-60" />
      )}
    </div>
  );

  if (!showDetails || reviews.length === 0) {
    return badgeContent;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{badgeContent}</DialogTrigger>
      <DialogContent className="sm:max-w-lg mx-4 rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-primary/10">
                <UserIcon size={18} className="text-primary" />
              </div>
              <span>Reputação de {sellerName}</span>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Score Summary */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <Star size={28} className="fill-warning text-warning" />
                <span className="text-3xl font-bold text-foreground">
                  {score.toFixed(1)}
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                <div>{reviews.length} avaliações</div>
              </div>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-1.5 text-success">
                <ThumbsUp size={16} />
                <span className="font-medium">{positiveReviews.length}</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <span className="font-medium">{neutralReviews.length}</span>
              </div>
              <div className="flex items-center gap-1.5 text-destructive">
                <ThumbsDown size={16} />
                <span className="font-medium">{negativeReviews.length}</span>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <ScrollArea className="max-h-[400px] pr-4">
            <div className="space-y-6">
              {/* Positive Reviews */}
              {positiveReviews.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge
                      variant="outline"
                      className="bg-success/10 text-success border-success/20"
                    >
                      <ThumbsUp size={12} className="mr-1" />
                      Positivas ({positiveReviews.length})
                    </Badge>
                  </div>
                  <div className="space-y-3">
                    {positiveReviews.slice(0, 3).map((review) => (
                      <ReviewCard key={review.id} review={review} />
                    ))}
                  </div>
                </div>
              )}

              {/* Negative Reviews */}
              {negativeReviews.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Badge
                        variant="outline"
                        className="bg-destructive/10 text-destructive border-destructive/20"
                      >
                        <ThumbsDown size={12} className="mr-1" />
                        Críticas ({negativeReviews.length})
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {negativeReviews.slice(0, 3).map((review) => (
                        <ReviewCard key={review.id} review={review} />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Empty State */}
              {reviews.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Star size={32} className="mx-auto mb-2 opacity-30" />
                  <p>Este vendedor ainda não possui avaliações.</p>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Button to see all reviews */}
          {sellerId && reviews.length > 0 && (
            <Button 
              className="w-full mt-4" 
              variant="outline"
              onClick={() => {
                setIsOpen(false);
                navigate(`/seller/${sellerId}/reviews`);
              }}
            >
              Ver todas as avaliações
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
});
ReputationBadge.displayName = "ReputationBadge";
