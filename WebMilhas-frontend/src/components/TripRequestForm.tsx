import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Plane, CalendarIcon, Users, Search, Loader2, Minus, Plus, Globe, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Switch } from '@/components/ui/switch';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { AirportSearch } from '@/components/AirportSearch';
import { useCreateTripRequest } from '@/hooks/useTripRequests';
import { useTripRequestOptions } from '@/hooks/useTripRequestOptions';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const tripRequestSchema = z.object({
  origin_code: z.string(),
  origin_name: z.string(),
  destination_code: z.string(),
  destination_name: z.string(),
  departure_date: z.string(),
  return_date: z.string().optional(),
  is_round_trip: z.boolean(),
  passengers: z.number().int().min(1).max(9),
  cabin_class: z.string().optional(),
  trip_type: z.string().optional(),
});

type TripRequestInput = z.infer<typeof tripRequestSchema>;

export function TripRequestForm() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const createRequest = useCreateTripRequest();
  const { data: options } = useTripRequestOptions();
  const cabinClasses = options?.cabin_classes ?? [
    { value: 'economy', label: 'Econômica' },
    { value: 'premium_economy', label: 'Premium Economy' },
    { value: 'business', label: 'Executiva' },
    { value: 'first', label: 'Primeira Classe' },
  ];
  const [departureDateOpen, setDepartureDateOpen] = useState(false);
  const [returnDateOpen, setReturnDateOpen] = useState(false);
  const [createdRequestId, setCreatedRequestId] = useState<string | null>(null);

  const form = useForm<TripRequestInput>({
    resolver: zodResolver(tripRequestSchema),
    defaultValues: {
      origin_code: '',
      origin_name: '',
      destination_code: '',
      destination_name: '',
      departure_date: '',
      return_date: '',
      is_round_trip: false,
      passengers: 1,
      cabin_class: 'economy',
      trip_type: 'nacional',
    },
  });

  const isRoundTrip = form.watch('is_round_trip');

  const onSubmit = (data: TripRequestInput) => {
    if (!isAuthenticated) {
      toast.error('Faça login para solicitar cotações');
      navigate('/auth');
      return;
    }
    createRequest.mutate(
      {
        origin_code: data.origin_code,
        origin_name: data.origin_name,
        destination_code: data.destination_code,
        destination_name: data.destination_name,
        departure_date: data.departure_date,
        return_date: data.return_date || undefined,
        is_round_trip: data.is_round_trip,
        passengers: data.passengers,
        cabin_class: data.cabin_class,
        trip_type: data.trip_type,
      },
      {
        onSuccess: (created) => {
          setCreatedRequestId(created.id);
        },
        onError: (err: Error) => {
          toast.error(err.message ?? 'Erro ao solicitar cotações');
        },
      }
    );
  };

  return (
    <div className="bg-card rounded-3xl p-6" style={{ boxShadow: 'var(--shadow-lg)' }}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center" style={{ boxShadow: '0 4px 16px -4px hsl(199 89% 48% / 0.4)' }}>
          <Plane className="h-6 w-6 text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">Para onde você quer ir?</h2>
          <p className="text-sm text-muted-foreground">Receba cotações dos melhores milheiros</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
          const firstError = Object.values(errors)[0];
          if (firstError?.message) {
            toast.warning(firstError.message as string);
          }
        })} className="space-y-4">
          {/* Origin & Destination */}
          <div className="grid grid-cols-1 gap-3">
            <FormField
              control={form.control}
              name="origin_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs text-muted-foreground">Origem</FormLabel>
                  <FormControl>
                    <AirportSearch
                      value={field.value}
                      onSelect={(code, name) => {
                        field.onChange(code);
                        form.setValue('origin_name', name);
                      }}
                      placeholder="De onde você sai?"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="destination_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs text-muted-foreground">Destino</FormLabel>
                  <FormControl>
                    <AirportSearch
                      value={field.value}
                      onSelect={(code, name) => {
                        field.onChange(code);
                        form.setValue('destination_name', name);
                      }}
                      placeholder="Para onde você vai?"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Round Trip Toggle */}
          <FormField
            control={form.control}
            name="is_round_trip"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between py-2">
                <FormLabel className="text-sm">Ida e volta</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="departure_date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-xs text-muted-foreground flex items-center gap-1">
                    <CalendarIcon size={12} /> Ida
                  </FormLabel>
                  <Popover open={departureDateOpen} onOpenChange={setDepartureDateOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal bg-secondary border-0",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? format(new Date(field.value + 'T00:00:00'), 'dd/MM/yy', { locale: ptBR })
                            : 'dd/mm'}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[320px] rounded-2xl border-border/60 bg-card p-2 shadow-xl"
                      align="start"
                      sideOffset={8}
                    >
                      <Calendar
                        mode="single"
                        selected={field.value ? new Date(field.value + 'T00:00:00') : undefined}
                        onSelect={(date) => {
                          field.onChange(date ? format(date, 'yyyy-MM-dd') : '');
                          setDepartureDateOpen(false);
                        }}
                        disabled={(date) => {
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          return date <= today;
                        }}
                        initialFocus
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isRoundTrip && (
              <FormField
                control={form.control}
                name="return_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-xs text-muted-foreground flex items-center gap-1">
                      <CalendarIcon size={12} /> Volta
                    </FormLabel>
                    <Popover open={returnDateOpen} onOpenChange={setReturnDateOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal bg-secondary border-0",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value
                              ? format(new Date(field.value + 'T00:00:00'), 'dd/MM/yy', { locale: ptBR })
                              : 'dd/mm'}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                    <PopoverContent
                      className="w-[320px] rounded-2xl border-border/60 bg-card p-2 shadow-xl"
                      align="start"
                      sideOffset={8}
                    >
                        <Calendar
                          mode="single"
                          selected={field.value ? new Date(field.value + 'T00:00:00') : undefined}
                          onSelect={(date) => {
                            field.onChange(date ? format(date, 'yyyy-MM-dd') : '');
                            setReturnDateOpen(false);
                          }}
                          disabled={(date) => {
                            const dep = form.getValues('departure_date');
                            return date < new Date() || (dep ? date <= new Date(dep) : false);
                          }}
                          initialFocus
                          locale={ptBR}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>

          {/* Passengers & Class */}
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="passengers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs text-muted-foreground flex items-center gap-1">
                    <Users size={12} /> Passageiros
                  </FormLabel>
                  <div className="flex items-center gap-2 h-10 bg-secondary rounded-md px-3">
                    <button
                      type="button"
                      onClick={() => field.onChange(Math.max(1, field.value - 1))}
                      disabled={field.value <= 1}
                      className="text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="flex-1 text-center text-sm font-medium text-foreground">
                      {field.value}
                    </span>
                    <button
                      type="button"
                      onClick={() => field.onChange(Math.min(9, field.value + 1))}
                      disabled={field.value >= 9}
                      className="text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cabin_class"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs text-muted-foreground flex items-center gap-1">
                    <span className="w-3" /> Classe
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-secondary border-0">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-card">
                      {cabinClasses.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          {/* Trip Type - Nacional/Internacional */}
          <FormField
            control={form.control}
            name="trip_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs text-muted-foreground flex items-center gap-1">
                  <Globe size={12} /> Tipo de viagem
                </FormLabel>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => field.onChange('nacional')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 h-10 rounded-xl text-sm font-medium transition-all",
                      field.value === 'nacional'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <MapPin size={14} />
                    Nacional
                  </button>
                  <button
                    type="button"
                    onClick={() => field.onChange('internacional')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 h-10 rounded-xl text-sm font-medium transition-all",
                      field.value === 'internacional'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Globe size={14} />
                    Internacional
                  </button>
                </div>
              </FormItem>
            )}
          />

          {/* Submit */}
          <Button
            type="submit"
            className="w-full h-14 text-base btn-sky rounded-2xl"
            disabled={createRequest.isPending}
          >
            {createRequest.isPending && (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            )}
            Solicitar Cotações
          </Button>

          {createdRequestId && (
            <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3">
              <p className="text-sm font-semibold text-foreground">Pedido criado com sucesso</p>
              <p className="text-xs text-muted-foreground mt-1">
                Sua cotação está ativa. Você pode visualizar ou editar agora.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/request/${createdRequestId}/bids`)}
                >
                  Ver cotação
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate(`/request/${createdRequestId}/bids?edit=1`)}
                >
                  Editar cotação
                </Button>
              </div>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
