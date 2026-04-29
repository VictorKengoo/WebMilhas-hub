import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ChevronRight, Plane, ArrowRight, Users, Calendar, MoreVertical, Trash2, Pencil, Minus, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useMyTripRequests, useDeleteTripRequest, useUpdateTripRequest, TripRequest } from '@/hooks/useTripRequests';
import { useTripRequestOptions } from '@/hooks/useTripRequestOptions';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function MyActiveRequests() {
  const navigate = useNavigate();
  const { data: requests, isLoading } = useMyTripRequests();
  const { data: options } = useTripRequestOptions();
  const cabinClasses = options?.cabin_classes ?? [
    { value: 'economy', label: 'Econômica' },
    { value: 'premium_economy', label: 'Premium Economy' },
    { value: 'business', label: 'Executiva' },
    { value: 'first', label: 'Primeira Classe' },
  ];
  const deleteRequest = useDeleteTripRequest();
  const updateRequest = useUpdateTripRequest();

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editRequest, setEditRequest] = useState<TripRequest | null>(null);
  const [editPassengers, setEditPassengers] = useState(1);
  const [editClass, setEditClass] = useState('economy');
  const [editNotes, setEditNotes] = useState('');

  const activeRequests = requests?.filter((r) => ['open', 'OPEN'].includes(r.status)) || [];

  const handleEdit = (request: TripRequest) => {
    setEditRequest(request);
    setEditPassengers(request.passengers);
    setEditClass(request.cabin_class || 'economy');
    setEditNotes(request.notes || '');
  };

  const handleSaveEdit = () => {
    if (!editRequest) return;
    updateRequest.mutate({
      id: editRequest.id,
      passengers: editPassengers,
      cabin_class: editClass,
      notes: editNotes || undefined,
    }, {
      onSuccess: () => setEditRequest(null),
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (activeRequests.length === 0) {
    return (
      <div className="text-center py-8 px-4 rounded-2xl bg-secondary/30">
        <Plane className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground font-medium text-sm">Nenhum pedido ativo</p>
        <p className="text-xs text-muted-foreground mt-1">Solicite cotações acima para começar</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {activeRequests.map((request) => {
          const hasBids = request.bids_count > 0;
          return (
            <div
              key={request.id}
              className="relative bg-card rounded-2xl p-4 transition-all cursor-pointer hover:bg-card/80"
              style={{ boxShadow: 'var(--shadow-soft)' }}
              onClick={() => navigate(`/request/${request.id}/bids`)}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-foreground">{request.origin_name}</span>
                    <ArrowRight size={14} className="text-primary" />
                    <span className="text-base font-bold text-foreground">{request.destination_name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{request.origin_code} → {request.destination_code}</span>
                </div>
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {hasBids ? (
                    <Badge className="bg-success/10 text-success border-success/20 font-semibold">
                      {request.bids_count} {request.bids_count === 1 ? 'oferta' : 'ofertas'}
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-muted-foreground">
                      <Clock size={12} className="mr-1" />
                      Aguardando
                    </Badge>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card">
                      <DropdownMenuItem onClick={() => handleEdit(request)}>
                        <Pencil size={14} className="mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setDeleteId(request.id)}
                        className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
                      >
                        <Trash2 size={14} className="mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(request.departure_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={12} />
                  {request.passengers}
                </span>
                <span>
                  {formatDistanceToNow(new Date(request.created_at), { addSuffix: true, locale: ptBR })}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir solicitação?</AlertDialogTitle>
            <AlertDialogDescription>
              Essa ação não pode ser desfeita. Todos os lances recebidos também serão removidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteId) {
                  deleteRequest.mutate(deleteId, {
                    onSuccess: () => setDeleteId(null),
                  });
                }
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Dialog */}
      <Dialog open={!!editRequest} onOpenChange={(open) => !open && setEditRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar solicitação</DialogTitle>
          </DialogHeader>
          {editRequest && (
            <div className="space-y-4 py-2">
              <div className="text-sm text-muted-foreground">
                <span className="font-bold text-foreground">{editRequest.origin_code}</span>
                {' → '}
                <span className="font-bold text-foreground">{editRequest.destination_code}</span>
                {' • '}
                {new Date(editRequest.departure_date).toLocaleDateString('pt-BR')}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Passageiros</Label>
                  <div className="flex items-center justify-between bg-secondary rounded-md h-10 px-3">
                    <button type="button" className="text-muted-foreground hover:text-foreground disabled:opacity-30" onClick={() => setEditPassengers(Math.max(1, editPassengers - 1))} disabled={editPassengers <= 1}>
                      <Minus size={16} />
                    </button>
                    <span className="text-sm font-semibold">{editPassengers}</span>
                    <button type="button" className="text-muted-foreground hover:text-foreground disabled:opacity-30" onClick={() => setEditPassengers(Math.min(9, editPassengers + 1))} disabled={editPassengers >= 9}>
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Classe</Label>
                  <Select value={editClass} onValueChange={setEditClass}>
                    <SelectTrigger className="bg-secondary border-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      {cabinClasses.map((c) => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Observações</Label>
                <Textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Alguma preferência? (opcional)"
                  className="bg-secondary border-0 resize-none"
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditRequest(null)}>Cancelar</Button>
            <Button onClick={handleSaveEdit} disabled={updateRequest.isPending}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}