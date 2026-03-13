import { useNavigate } from 'react-router-dom';
import { Ticket, Plane, Zap } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface InsufficientLancesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InsufficientLancesModal({ open, onOpenChange }: InsufficientLancesModalProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm mx-auto rounded-3xl text-center">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 rounded-2xl bg-warning/10 flex items-center justify-center mb-2">
            <Ticket size={32} className="text-warning" />
          </div>
          <DialogTitle className="text-lg">Seus lances acabaram! ✈️</DialogTitle>
          <DialogDescription className="text-sm">
            Assine a <strong>Classe Executiva</strong> para garantir os melhores negócios do mês ou compre um pacote avulso para enviar esta oferta.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 mt-4">
          <Button
            className="w-full h-11 rounded-2xl btn-sky text-sm font-semibold"
            onClick={() => {
              onOpenChange(false);
              navigate('/pricing');
            }}
          >
            <Zap size={16} className="mr-2" />
            Ver Planos e Pacotes
          </Button>
          <Button
            variant="ghost"
            className="w-full rounded-xl text-sm text-muted-foreground"
            onClick={() => onOpenChange(false)}
          >
            Voltar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
