import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Users, Calendar, MoreVertical, Trash2, Pencil, Minus, Plus } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { AppHeader } from '@/components/AppHeader';
import { BidCard } from '@/components/BidCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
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
import { AirportSearch } from '@/components/AirportSearch';
import { useTripRequest, useDeleteTripRequest, useUpdateTripRequest } from '@/hooks/useTripRequests';
import { useBidsForRequest, useAcceptBid } from '@/hooks/useBids';

const cabinClasses = [
  { value: 'economy', label: 'Econômica' },
  { value: 'premium_economy', label: 'Premium Economy' },
  { value: 'business', label: 'Executiva' },
  { value: 'first', label: 'Primeira Classe' },
];

const BidsComparison = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const shouldOpenEdit = searchParams.get('edit') === '1';
  const { data: request, isLoading: requestLoading } = useTripRequest(id || '');
  const { data: bids, isLoading: bidsLoading } = useBidsForRequest(id || '');
  const acceptBid = useAcceptBid();
  const deleteRequest = useDeleteTripRequest();
  const updateRequest = useUpdateTripRequest();

  const [showDelete, setShowDelete] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editOriginCode, setEditOriginCode] = useState('');
  const [editOriginName, setEditOriginName] = useState('');
  const [editDestinationCode, setEditDestinationCode] = useState('');
  const [editDestinationName, setEditDestinationName] = useState('');
  const [editPassengers, setEditPassengers] = useState(1);
  const [editClass, setEditClass] = useState('economy');
  const [editNotes, setEditNotes] = useState('');

  const isLoading = requestLoading || bidsLoading;

  const handleAccept = (bid: any) => {
    acceptBid.mutate(bid, {
      onSuccess: (order) => {
        navigate(`/order/${order.id}`);
      },
    });
  };

  const handleOpenEdit = () => {
    if (!request) return;
    setEditOriginCode(request.origin_code);
    setEditOriginName(request.origin_name);
    setEditDestinationCode(request.destination_code);
    setEditDestinationName(request.destination_name);
    setEditPassengers(request.passengers);
    setEditClass(request.cabin_class || 'economy');
    setEditNotes(request.notes || '');
    setShowEdit(true);
  };

  useEffect(() => {
    if (!request || !shouldOpenEdit || showEdit) return;
    handleOpenEdit();
    navigate(`/request/${request.id}/bids`, { replace: true });
  }, [request, shouldOpenEdit, showEdit, navigate]);

  const handleSaveEdit = () => {
    if (!request) return;
    updateRequest.mutate({
      id: request.id,
      origin_code: editOriginCode,
      origin_name: editOriginName,
      destination_code: editDestinationCode,
      destination_name: editDestinationName,
      passengers: editPassengers,
      cabin_class: editClass,
      notes: editNotes || undefined,
    }, {
      onSuccess: () => setShowEdit(false),
    });
  };

  const handleDelete = () => {
    if (!id) return;
    deleteRequest.mutate(id, {
      onSuccess: () => {
        navigate('/home');
      },
    });
  };

  if (isLoading) {
    return (
      <AppLayout hideNav>
        <div className="px-4 py-4">
          <Skeleton className="h-24 w-full rounded-2xl mb-4" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl mb-3" />
          ))}
        </div>
      </AppLayout>
    );
  }

  if (!request) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
          <p className="text-muted-foreground">Pedido não encontrado</p>
          <Button onClick={() => navigate(-1)} className="mt-4">Voltar</Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />
      {/* Back + Trip Summary */}
      <div className="bg-card/95 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={20} />
            <span className="text-sm font-medium">Voltar</span>
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical size={18} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-card">
              <DropdownMenuItem onClick={handleOpenEdit}>
                <Pencil size={14} className="mr-2" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setShowDelete(true)}
                className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
              >
                <Trash2 size={14} className="mr-2" />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-xl font-bold">{request.origin_code}</span>
          <ArrowRight size={18} className="text-primary" />
          <span className="text-xl font-bold">{request.destination_code}</span>
          {request.is_round_trip && (
            <Badge variant="secondary" className="text-xs">Ida e volta</Badge>
          )}
        </div>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            {new Date(request.departure_date).toLocaleDateString('pt-BR')}
          </span>
          <span className="flex items-center gap-1">
            <Users size={12} />
            {request.passengers} pax
          </span>
        </div>
      </div>


      {/* Bids List */}
      <div className="flex-1 px-4 py-4 pb-24">
        <h2 className="text-base font-bold text-foreground mb-4">
          {bids?.length || 0} {((bids?.length || 0) === 1 ? 'oferta recebida' : 'ofertas recebidas')}
        </h2>
        {!!bids && bids.length > 0 && (
          <div className="space-y-3">
            {bids.map((bid, index) => (
              <BidCard
                key={bid.id}
                bid={bid}
                rank={index + 1}
                onAccept={handleAccept}
                isAccepting={acceptBid.isPending}
              />
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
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
              onClick={handleDelete}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Dialog */}
      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar solicitação</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="text-sm text-muted-foreground">
              <span className="font-bold text-foreground">{request.origin_code}</span>
              {' → '}
              <span className="font-bold text-foreground">{request.destination_code}</span>
              {' • '}
              {new Date(request.departure_date).toLocaleDateString('pt-BR')}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Origem</Label>
                <AirportSearch
                  value={editOriginCode}
                  onSelect={(code, name) => {
                    setEditOriginCode(code);
                    setEditOriginName(name);
                  }}
                  placeholder="Selecione a origem"
                  className="bg-secondary rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Destino</Label>
                <AirportSearch
                  value={editDestinationCode}
                  onSelect={(code, name) => {
                    setEditDestinationCode(code);
                    setEditDestinationName(name);
                  }}
                  placeholder="Selecione o destino"
                  className="bg-secondary rounded-md"
                />
              </div>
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEdit(false)}>Cancelar</Button>
            <Button onClick={handleSaveEdit} disabled={updateRequest.isPending}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BidsComparison;