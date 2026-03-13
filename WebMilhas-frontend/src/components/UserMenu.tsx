import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, Settings, ChevronDown, Plus, Check, Zap } from 'lucide-react';
import { PlansModal } from '@/components/PlansModal';
import { useAuthStore } from '@/stores/authStore';
import { useSavedAccountsStore, SavedAccount } from '@/stores/savedAccountsStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

export function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const { profile, user, signOut } = useAuthStore();
  const { savedAccounts, switchToAccount } = useSavedAccountsStore();
  const navigate = useNavigate();

  const userName = profile?.display_name || profile?.full_name || 'Usuário';
  const userEmail = profile?.email || user?.email || '';
  const userAvatar = profile?.avatar_url || '';
  const currentUserId = user?.id;

  // Filter out the current account from saved accounts
  const otherAccounts = savedAccounts.filter(a => a.id !== currentUserId);

  const handleLogout = async () => {
    setIsOpen(false);
    await signOut();
    navigate('/');
  };

  const handleProfile = () => {
    setIsOpen(false);
    navigate('/profile');
  };

  const handleSettings = () => {
    setIsOpen(false);
    navigate('/settings');
  };

  const handleAddAccount = () => {
    setIsOpen(false);
    // Navigate to auth page to add another account
    navigate('/auth?action=add-account');
  };

  const handleSwitchAccount = async (account: SavedAccount) => {
    setIsSwitching(true);
    const { error, requiresReLogin } = await switchToAccount(account.id);
    setIsSwitching(false);
    if (error) {
      toast.error('Erro ao trocar de conta', {
        description: 'A sessão pode ter expirado. Faça login novamente.',
      });
      return;
    }
    if (requiresReLogin) {
      setIsOpen(false);
      await signOut();
      toast.info(`Faça login com ${account.displayName}`);
      navigate('/auth');
      return;
    }
    setIsOpen(false);
    toast.success(`Conectado como ${account.displayName}`);
    window.location.reload();
  };

  return (
    <>
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-2 px-2 py-1.5 h-auto hover:bg-secondary/70 rounded-lg"
        >
          <Avatar className="h-8 w-8 border border-border">
            <AvatarImage src={userAvatar} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {userName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-start text-left">
            <span className="text-sm font-medium text-foreground truncate max-w-[120px]">
              {userName}
            </span>
            <span className="text-xs text-muted-foreground">
              Minha Conta
            </span>
          </div>
          <ChevronDown size={14} className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0 bg-popover border-border" align="start">
        {/* Current Account */}
        <div className="p-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-primary/20">
              <AvatarImage src={userAvatar} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {userName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground truncate">{userName}</p>
              <p className="text-sm text-muted-foreground truncate">{userEmail}</p>
            </div>
            <Check size={16} className="text-primary flex-shrink-0" />
          </div>
        </div>

        {/* Other Saved Accounts */}
        {otherAccounts.length > 0 && (
          <>
            <Separator className="bg-border" />
            <div className="p-2">
              <p className="text-xs text-muted-foreground px-2 pb-1">Outras contas</p>
              {otherAccounts.map((account) => (
                <button
                  key={account.id}
                  onClick={() => handleSwitchAccount(account)}
                  disabled={isSwitching}
                  className="flex items-center gap-3 w-full px-2 py-2 rounded-lg transition-colors hover:bg-secondary/70 text-foreground disabled:opacity-50"
                >
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src={account.avatarUrl || ''} />
                    <AvatarFallback className="bg-secondary text-muted-foreground text-xs">
                      {account.displayName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-medium truncate">{account.displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{account.email}</p>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        <Separator className="bg-border" />

        {/* Actions */}
        <div className="p-2">
          {/* Add Account */}
          <button
            onClick={handleAddAccount}
            className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg transition-colors hover:bg-secondary/70 text-foreground"
          >
            <div className="p-2 rounded-lg bg-secondary">
              <Plus size={16} />
            </div>
            <span className="font-medium text-sm">Adicionar conta</span>
          </button>

          {/* Seja Pro */}
          <button
            onClick={() => { setIsOpen(false); setPlansOpen(true); }}
            className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg transition-colors hover:bg-primary/10 text-primary"
          >
            <div className="p-2 rounded-lg bg-primary/10">
              <Zap size={16} />
            </div>
            <span className="font-medium text-sm">Seja Pro</span>
          </button>

          <button
            onClick={handleProfile}
            className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg transition-colors hover:bg-secondary/70 text-foreground"
          >
            <div className="p-2 rounded-lg bg-secondary">
              <User size={16} />
            </div>
            <span className="font-medium text-sm">Meu Perfil</span>
          </button>
          <button
            onClick={handleSettings}
            className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg transition-colors hover:bg-secondary/70 text-foreground"
          >
            <div className="p-2 rounded-lg bg-secondary">
              <Settings size={16} />
            </div>
            <span className="font-medium text-sm">Configurações</span>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg transition-colors hover:bg-destructive/10 text-destructive"
          >
            <div className="p-2 rounded-lg bg-destructive/10">
              <LogOut size={16} />
            </div>
            <span className="font-medium text-sm">Sair da conta</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
    <PlansModal open={plansOpen} onOpenChange={setPlansOpen} />
    </>
  );
}
