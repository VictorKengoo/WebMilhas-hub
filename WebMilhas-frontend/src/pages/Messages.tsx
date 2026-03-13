import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { 
  MessageCircle, 
  ArrowLeft, 
  Send, 
  Plane,
  Coins,
  Check,
  CheckCheck,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  useConversations, 
  useConversation,
  useMessages, 
  useSendMessage,
  useMarkMessagesAsRead,
  useEditMessage,
  useDeleteMessage,
  ConversationWithDetails 
} from '@/hooks/useConversations';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ConversationList = ({ 
  conversations, 
  isLoading,
  onSelect 
}: { 
  conversations: ConversationWithDetails[];
  isLoading: boolean;
  onSelect: (id: string) => void;
}) => {
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Ontem';
    } else if (diffDays < 7) {
      return date.toLocaleDateString('pt-BR', { weekday: 'short' });
    }
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3 p-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <MessageCircle size={32} className="text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">
          Suas conversas
        </h2>
        <p className="text-muted-foreground mb-4 max-w-xs">
          Aqui aparecerão suas negociações com compradores e vendedores
        </p>
        <p className="text-sm text-muted-foreground">
          Nenhuma conversa ainda
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {conversations.map((conv) => {
        const userName = conv.other_user.full_name || conv.other_user.display_name || 'Usuário';
        const isTrecho = conv.listing.listing_type === 'trecho';
        
        return (
          <button
            key={conv.id}
            onClick={() => onSelect(conv.id)}
            className="w-full p-4 flex gap-3 hover:bg-muted/50 transition-colors text-left"
          >
            <Avatar className="h-12 w-12 border-2 border-border">
              <AvatarImage src={conv.other_user.avatar_url || ''} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {userName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-0.5">
                <span className={cn(
                  "font-semibold text-foreground truncate",
                  conv.unread_count > 0 && "font-bold"
                )}>
                  {userName}
                </span>
                {conv.last_message && (
                  <span className="text-xs text-muted-foreground">
                    {formatTime(conv.last_message.created_at)}
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-1.5 mb-1">
                <Badge variant="outline" className="text-xs px-1.5 py-0">
                  {isTrecho ? (
                    <>
                      <Plane size={10} className="mr-1" />
                      {conv.listing.origin_code} → {conv.listing.destination_code}
                    </>
                  ) : (
                    <>
                      <Coins size={10} className="mr-1" />
                      {conv.listing.airline}
                    </>
                  )}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <p className={cn(
                  "text-sm truncate",
                  conv.unread_count > 0 ? "text-foreground font-medium" : "text-muted-foreground"
                )}>
                  {conv.last_message?.content || 'Nenhuma mensagem ainda'}
                </p>
                {conv.unread_count > 0 && (
                  <Badge className="ml-2 h-5 min-w-5 px-1.5 bg-primary">
                    {conv.unread_count}
                  </Badge>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

const ChatView = ({ 
  conversationId, 
  onBack 
}: { 
  conversationId: string;
  onBack: () => void;
}) => {
  const { user } = useAuthStore();
  const [message, setMessage] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const suggestedMessages = [
    'Olá, tenho interesse!',
    'Ainda está disponível?',
    'Qual o menor valor?',
    'Aceita negociar?',
  ];
  
  const { data: conversation, isLoading: convLoading } = useConversation(conversationId);
  const { data: messages = [], isLoading: messagesLoading } = useMessages(conversationId);
  const sendMessage = useSendMessage();
  const markAsRead = useMarkMessagesAsRead();
  const editMessage = useEditMessage();
  const deleteMessage = useDeleteMessage();

  useEffect(() => {
    if (conversationId) {
      markAsRead.mutate(conversationId);
    }
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;

    if (editingMessageId) {
      editMessage.mutate(
        { messageId: editingMessageId, content: message.trim() },
        {
          onSuccess: () => {
            setMessage('');
            setEditingMessageId(null);
            setTimeout(() => inputRef.current?.focus(), 0);
          },
        }
      );
      return;
    }
    
    sendMessage.mutate(
      { conversationId, content: message.trim() },
      { onSuccess: () => { setMessage(''); setTimeout(() => inputRef.current?.focus(), 0); } }
    );
  };

  const handleStartEdit = (msg: { id: string; content: string }) => {
    setEditingMessageId(msg.id);
    setMessage(msg.content);
    setActiveMenuId(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setMessage('');
  };

  const handleDelete = (messageId: string) => {
    deleteMessage.mutate(
      { messageId, conversationId },
      { onSuccess: () => toast.success('Mensagem apagada') }
    );
    setActiveMenuId(null);
  };

  const handleLongPressStart = (msgId: string) => {
    longPressTimer.current = setTimeout(() => {
      setActiveMenuId(prev => prev === msgId ? null : msgId);
    }, 500);
  };

  const handleLongPressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === 'Escape' && editingMessageId) {
      handleCancelEdit();
    }
  };

  if (convLoading) {
    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-border">
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="flex-1 p-4 space-y-4">
          <Skeleton className="h-12 w-48 ml-auto" />
          <Skeleton className="h-12 w-56" />
        </div>
      </div>
    );
  }

  const otherUserName = conversation?.other_user?.full_name || 
                        conversation?.other_user?.display_name || 
                        'Usuário';
  const listing = conversation?.listing;
  const isTrecho = listing?.listing_type === 'trecho';

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background" onClick={() => setActiveMenuId(null)}>
      {/* Header */}
      <div className="p-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft size={20} />
          </button>
          <Avatar className="h-10 w-10 border border-border">
            <AvatarImage src={conversation?.other_user?.avatar_url || ''} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {otherUserName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-foreground truncate">{otherUserName}</h2>
            {listing && (
              <p className="text-xs text-muted-foreground truncate">
                {isTrecho 
                  ? `${listing.origin_code} → ${listing.destination_code}` 
                  : listing.title
                } • {formatCurrency(listing.price_total)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {messagesLoading ? (
            <>
              <Skeleton className="h-12 w-48 ml-auto rounded-2xl" />
              <Skeleton className="h-12 w-56 rounded-2xl" />
            </>
          ) : messages.length === 0 ? (
            <div className="text-center py-8 space-y-4">
              <p className="text-muted-foreground text-sm">
                Envie uma mensagem para iniciar a negociação
              </p>
              <div className="flex flex-wrap justify-center gap-2 px-4">
                {suggestedMessages.map((msg) => (
                  <button
                    key={msg}
                    onClick={() => setMessage(msg)}
                    className="px-3 py-1.5 rounded-full border border-primary/30 text-primary text-sm hover:bg-primary/10 transition-colors"
                  >
                    {msg}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwn = msg.sender_id === user?.id;
              const isTemp = msg.id.startsWith('temp-');
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex relative group",
                    isOwn ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] px-4 py-2 rounded-2xl relative select-none",
                      isOwn
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-muted text-foreground rounded-bl-sm"
                    )}
                    onTouchStart={() => isOwn && !isTemp && handleLongPressStart(msg.id)}
                    onTouchEnd={handleLongPressEnd}
                    onTouchCancel={handleLongPressEnd}
                    onContextMenu={(e) => {
                      if (isOwn && !isTemp) {
                        e.preventDefault();
                        setActiveMenuId(prev => prev === msg.id ? null : msg.id);
                      }
                    }}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <div className={cn(
                      "flex items-center justify-end gap-1 mt-1",
                      isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
                    )}>
                      <span className="text-xs">
                        {new Date(msg.created_at).toLocaleTimeString('pt-BR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                      {isOwn && (
                        msg.is_read 
                          ? <CheckCheck size={14} className="text-primary-foreground" />
                          : <Check size={14} className="opacity-70" />
                      )}
                    </div>

                    {/* Action menu */}
                    {activeMenuId === msg.id && isOwn && (
                      <div className="absolute bottom-full mb-1 right-0 bg-card border border-border rounded-lg shadow-lg flex overflow-hidden z-10">
                        <button
                          onClick={() => handleStartEdit(msg)}
                          className="flex items-center gap-1.5 px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
                        >
                          <Pencil size={14} />
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(msg.id)}
                          className="flex items-center gap-1.5 px-3 py-2 text-xs text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <Trash2 size={14} />
                          Apagar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>


      {/* Input */}
      <div className="border-t border-border/50">
        {editingMessageId && (
          <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 border-b border-border/30">
            <Pencil size={14} className="text-primary" />
            <span className="text-xs text-muted-foreground flex-1">Editando mensagem</span>
            <button onClick={handleCancelEdit} className="text-muted-foreground hover:text-foreground">
              <X size={16} />
            </button>
          </div>
        )}
        <div className="flex items-center gap-3 px-4 py-4 pb-8">
          <input
            ref={inputRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={editingMessageId ? "Editar mensagem" : "Digite uma mensagem"}
            autoFocus
            className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-sm"
          />
          <button 
            onClick={handleSend} 
            disabled={!message.trim() || sendMessage.isPending || editMessage.isPending}
            className="text-muted-foreground hover:text-primary disabled:opacity-30 transition-colors"
          >
            <Send size={22} />
          </button>
        </div>
      </div>
    </div>
  );
};

const Messages = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const conversationId = searchParams.get('conversation');
  const { data: conversations = [], isLoading } = useConversations();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  const handleSelectConversation = (id: string) => {
    setSearchParams({ conversation: id });
  };

  const handleBack = () => {
    setSearchParams({});
  };

  if (!user) return null;

  if (conversationId) {
    return (
      <ChatView conversationId={conversationId} onBack={handleBack} />
    );
  }

  return (
    <AppLayout>
      <div className="px-4 py-4">
        <h1 className="text-xl font-bold text-foreground mb-4">Mensagens</h1>
      </div>
      <ConversationList 
        conversations={conversations} 
        isLoading={isLoading}
        onSelect={handleSelectConversation}
      />
    </AppLayout>
  );
};

export default Messages;
