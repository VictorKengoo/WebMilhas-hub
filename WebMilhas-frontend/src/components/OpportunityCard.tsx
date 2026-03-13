import { Plane, ArrowRight, Users, Calendar, Clock, Globe, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { TripRequest } from '@/hooks/useTripRequests';
import { useTripRequestOptions } from '@/hooks/useTripRequestOptions';

interface OpportunityCardProps {
  request: TripRequest;
  onBid: (request: TripRequest) => void;
  hasMyBid?: boolean;
}

export function OpportunityCard({ request, onBid, hasMyBid }: OpportunityCardProps) {
  const { data: options } = useTripRequestOptions();
  const cabinLabels: Record<string, string> = (options?.cabin_classes ?? []).reduce(
    (acc, c) => ({ ...acc, [c.value]: c.label }),
    { economy: 'Econômica', premium_economy: 'Premium Economy', business: 'Executiva', first: 'Primeira Classe' }
  );
  const buyerName = request.buyer?.display_name || request.buyer?.full_name || 'Comprador';

  return (
    <div className="bg-card rounded-3xl p-5 transition-all duration-300 hover:translate-y-[-2px]" style={{ boxShadow: 'var(--shadow-soft)' }}>
      {/* Route */}
      <div className="mb-4">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-base font-bold text-foreground">{request.origin_name}</span>
          <div className="flex items-center">
            <div className="w-6 h-[2px] bg-primary/30 rounded-full" />
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center mx-1">
              <Plane size={12} className="text-primary rotate-90" />
            </div>
            <div className="w-6 h-[2px] bg-primary/30 rounded-full" />
          </div>
          <span className="text-base font-bold text-foreground">{request.destination_name}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{request.origin_code} → {request.destination_code}</span>
          {request.is_round_trip && (
            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">
              <ArrowRight size={10} className="mr-1" /> Ida e volta
            </Badge>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(request as any).trip_type && (
          <Badge variant="secondary" className={`text-xs ${(request as any).trip_type === 'internacional' ? 'bg-accent/10 text-accent' : 'bg-success/10 text-success'}`}>
            {(request as any).trip_type === 'internacional' ? <Globe size={12} className="mr-1" /> : <MapPin size={12} className="mr-1" />}
            {(request as any).trip_type === 'internacional' ? 'Internacional' : 'Nacional'}
          </Badge>
        )}
        <Badge variant="secondary" className="text-xs">
          <Calendar size={12} className="mr-1" />
          {new Date(request.departure_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
        </Badge>
        {request.return_date && (
          <Badge variant="secondary" className="text-xs">
            Volta: {new Date(request.return_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
          </Badge>
        )}
        <Badge variant="secondary" className="text-xs">
          <Users size={12} className="mr-1" />
          {request.passengers} pax
        </Badge>
        {request.cabin_class && (
          <Badge variant="secondary" className="text-xs">
            {cabinLabels[request.cabin_class] || request.cabin_class}
          </Badge>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-2">
          <Avatar className="h-7 w-7">
            <AvatarImage src={request.buyer?.avatar_url || ''} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {buyerName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <span className="text-xs font-medium text-foreground">{buyerName}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock size={10} />
              {formatDistanceToNow(new Date(request.created_at), { addSuffix: true, locale: ptBR })}
            </span>
          </div>
        </div>

        {hasMyBid ? (
          <Badge className="bg-success/10 text-success border-success/20">Lance enviado</Badge>
        ) : (
          <Button
            size="sm"
            className="btn-sky rounded-full px-5"
            onClick={() => onBid(request)}
          >
            Fazer Oferta
          </Button>
        )}
      </div>
    </div>
  );
}
