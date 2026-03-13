import { useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { Loader2, Eye, EyeOff, Plane } from 'lucide-react';

type AuthMode = 'login' | 'signup' | 'forgot';
type AuthAction = 'signin' | 'signup' | 'reset-password';

const MODE_TO_ACTION: Record<AuthMode, AuthAction> = {
  login: 'signin',
  signup: 'signup',
  forgot: 'reset-password',
};

export const AuthForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { submitAuth, isLoading } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [userType, setUserType] = useState<'PF' | 'PJ'>('PF');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  const buildPayload = useCallback(
    (m: AuthMode): Record<string, unknown> => {
      const base = { email: email.trim() };
      if (m === 'login') return { ...base, password };
      if (m === 'forgot') return base;
      return {
        ...base,
        password,
        confirmPassword,
        fullName: fullName.trim(),
        userType,
        termsAccepted: acceptTerms,
      };
    },
    [email, password, confirmPassword, fullName, userType, acceptTerms]
  );

  const onSuccess: Record<AuthMode, () => void> = {
    login: () => navigate(from, { replace: true }),
    signup: () => navigate(from, { replace: true }),
    forgot: () => {
      toast.success(t('auth.forgotPassword.success', 'Se o e-mail estiver cadastrado, você receberá as instruções.'));
      setMode('login');
    },
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    const action = MODE_TO_ACTION[mode];
    const payload = buildPayload(mode);
    const { error } = await submitAuth(action, payload);
    if (error) {
      setApiError(error.message);
      toast.error(error.message);
      return;
    }
    onSuccess[mode]();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary/20 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <Plane className="h-7 w-7 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">WebMilhas</span>
          </div>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-lg">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-foreground mb-2">
              {mode === 'login' && t('auth.login.title')}
              {mode === 'signup' && t('auth.signup.title')}
              {mode === 'forgot' && t('auth.forgotPassword.title')}
            </h1>
            <p className="text-muted-foreground">
              {mode === 'login' && t('auth.login.subtitle')}
              {mode === 'signup' && t('auth.signup.subtitle')}
              {mode === 'forgot' && t('auth.forgotPassword.subtitle')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {apiError && (
              <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{apiError}</p>
            )}

            {mode === 'signup' && (
              <div className="space-y-2">
                <Label htmlFor="fullName">{t('auth.signup.fullName')}</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="João Silva"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.login.email')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
              />
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.login.password')}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">{t('auth.signup.confirmPassword')}</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>

                <div className="space-y-3">
                  <Label>{t('auth.signup.userType')}</Label>
                  <RadioGroup
                    value={userType}
                    onValueChange={(v) => setUserType(v as 'PF' | 'PJ')}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="PF" id="pf" />
                      <Label htmlFor="pf" className="font-normal cursor-pointer">
                        {t('auth.signup.userTypePF')}
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="PJ" id="pj" />
                      <Label htmlFor="pj" className="font-normal cursor-pointer">
                        {t('auth.signup.userTypePJ')}
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="terms"
                    checked={acceptTerms}
                    onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                  />
                  <Label htmlFor="terms" className="text-sm font-normal leading-tight cursor-pointer">
                    {t('auth.signup.terms')}
                  </Label>
                </div>
              </>
            )}

            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-sm text-primary hover:underline"
                >
                  {t('auth.login.forgotPassword')}
                </button>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === 'login' && t('auth.login.submit')}
              {mode === 'signup' && t('auth.signup.submit')}
              {mode === 'forgot' && t('auth.forgotPassword.submit')}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            {mode === 'login' && (
              <p className="text-muted-foreground">
                {t('auth.login.noAccount')}{' '}
                <button
                  onClick={() => setMode('signup')}
                  className="text-primary font-medium hover:underline"
                >
                  {t('auth.login.signupLink')}
                </button>
              </p>
            )}
            {mode === 'signup' && (
              <p className="text-muted-foreground">
                {t('auth.signup.hasAccount')}{' '}
                <button
                  onClick={() => setMode('login')}
                  className="text-primary font-medium hover:underline"
                >
                  {t('auth.signup.loginLink')}
                </button>
              </p>
            )}
            {mode === 'forgot' && (
              <button
                onClick={() => setMode('login')}
                className="text-primary font-medium hover:underline"
              >
                {t('auth.forgotPassword.backToLogin')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
