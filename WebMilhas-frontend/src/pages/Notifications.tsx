import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { 
  Bell, 
  MessageSquare, 
  ShoppingCart, 
  AlertTriangle, 
  Info,
  Check,
  ChevronLeft
} from 'lucide-react';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Notification {
  id: string;
  type: 'message' | 'transaction' | 'system' | 'alert';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  data: Record<string, unknown> | null;
}

const NotificationIcon = ({ type }: { type: Notification['type'] }) => {
  const iconClass = "h-5 w-5";
  
  switch (type) {
    case 'message':
      return <MessageSquare className={`${iconClass} text-primary`} />;
    case 'transaction':
      return <ShoppingCart className={`${iconClass} text-success`} />;
    case 'alert':
      return <AlertTriangle className={`${iconClass} text-warning`} />;
    case 'system':
    default:
      return <Info className={`${iconClass} text-muted-foreground`} />;
  }
};

const Notifications = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchNotifications = async () => {
      const res = await apiFetch('/notifications');
      if (res.ok) {
        const data = (await apiJson(res)) as Notification[] | undefined;
        if (data) {
          setNotifications(data);
          const unreadIds = data.filter((n) => !n.is_read).map((n) => n.id);
          if (unreadIds.length > 0) {
            await apiFetch('/notifications/read-all', { method: 'POST' });
            setNotifications(data.map((n) => ({ ...n, is_read: true })));
          }
        }
      }
      setIsLoading(false);
    };

    fetchNotifications();
  }, [user]);

  const markAsRead = async (notificationId: string) => {
    const res = await apiFetch(`/notifications/${notificationId}/read`, { method: 'POST' });
    if (res.ok) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
      );
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    const res = await apiFetch('/notifications/read-all', { method: 'POST' });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    
    // Navigate based on notification type
    if (notification.type === 'message' && notification.data?.conversation_id) {
      navigate('/messages');
    } else if (notification.type === 'transaction' && notification.data?.listing_id) {
      navigate(`/listing/${notification.data.listing_id}`);
    }
  };

  return (
    <AppLayout>
      <div className="px-4 py-4 pb-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => navigate(-1)}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">Notificações</h1>
              {unreadCount > 0 && (
                <p className="text-sm text-muted-foreground">
                  {unreadCount} não lida{unreadCount > 1 ? 's' : ''}
                </p>
              )}
            </div>
          </div>
          
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              <Check className="h-4 w-4 mr-1" />
              Marcar todas
            </Button>
          )}
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Bell className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Nenhuma notificação
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              Você será notificado sobre novas mensagens, ofertas e atualizações
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map(notification => (
              <Card
                key={notification.id}
                className={`cursor-pointer transition-colors hover:bg-secondary/50 ${
                  !notification.is_read ? 'border-primary/30 bg-primary/5' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      !notification.is_read ? 'bg-primary/10' : 'bg-muted'
                    }`}>
                      <NotificationIcon type={notification.type} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className={`text-sm font-medium truncate ${
                          !notification.is_read ? 'text-foreground' : 'text-muted-foreground'
                        }`}>
                          {notification.title}
                        </h4>
                        {!notification.is_read && (
                          <Badge variant="default" className="shrink-0 h-2 w-2 p-0 rounded-full" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.created_at), {
                          addSuffix: true,
                          locale: ptBR
                        })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Notifications;
