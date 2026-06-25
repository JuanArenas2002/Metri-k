import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import {
  Card,
  CardContent,
  Input,
  Label,
  Button,
  Checkbox,
  Alert,
  AlertTitle,
  AlertDescription,
  Separator,
  Switch,
  useTheme,
  MetrikLogo,
} from '@juanarenas31/metrik-ui';
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiMoon,
  FiSun,
} from 'react-icons/fi';

/* ============================================================================
 * METRI-K · LOGIN (visual)
 * ----------------------------------------------------------------------------
 * Composición a dos columnas, asimétrica:
 *   · Panel de marca PLANO en Teal (primary) con tipografía display + tira de
 *     indicadores — sin degradados, sin texturas, sin card flotante.
 *   · Formulario anclado a la izquierda dentro de su columna.
 *
 * 100% @juanarenas31/metrik-ui · sin estilos inline · sin colores hardcodeados.
 * Las opacidades (text-primary-fg/70) operan sobre el token, no sobre literales,
 * por lo que respetan light/dark automáticamente.
 * ========================================================================== */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const METRICS = [
  { value: '38', label: 'Grupos avalados' },
  { value: '1.240', label: 'Investigadores' },
  { value: 'A1', label: 'Máxima categoría' },
] as const;

/* ── Marca · logo institucional de metrik-ui ──────────────────────────
 * En el panel teal (onDark) el lockup va sobre un badge claro para que el
 * isotipo (puntos teal/coral) y el wordmark (text-fg) conserven contraste. */
const Wordmark = ({ onDark = false }: { onDark?: boolean }) =>
  onDark ? (
    <div className="inline-flex rounded-xl bg-primary-fg px-3.5 py-2.5 shadow-sm ring-1 ring-black/5">
      <MetrikLogo size="sm" />
    </div>
  ) : (
    <MetrikLogo />
  );

export default function LoginPage() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [touched, setTouched] = useState({ email: false, password: false });

  const emailInvalid = touched.email && !EMAIL_RE.test(email);
  const passwordInvalid = touched.password && password.length === 0;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setFormError(null);

    if (!EMAIL_RE.test(email) || password.length === 0) {
      setFormError('Revisa los campos marcados antes de continuar.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password, remember);
      navigate('/', { replace: true });
    } catch (err) {
      // El interceptor convierte el 401 en Error con .status; mostramos el detalle si llega.
      const status = (err as { status?: number }).status;
      setFormError(
        status === 401
          ? 'Credenciales inválidas. Verifica tu correo y contraseña.'
          : 'No fue posible iniciar sesión. Inténtalo de nuevo.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-[1.05fr_1fr]">
      {/* ── Panel de marca · Teal plano (lg+) ───────────────────────────── */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-fg lg:flex xl:p-14">
        {/* hairline sutil de retícula, en el propio token de texto */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--metrik-primary-fg)_1px,transparent_1px)] bg-[size:100%_44px] opacity-[0.06]"
        />

        <div className="relative">
          <Wordmark onDark />
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-primary-fg/70">
            Universidad Simón Bolívar · Dirección de Investigación
          </p>
        </div>

        <div className="relative max-w-md">
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            Mide, analiza y potencia la producción científica.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-primary-fg/80">
            Indicadores de grupos, investigadores y productos consolidados en una
            sola plataforma de inteligencia institucional.
          </p>
        </div>

        {/* Tira de indicadores — coherente con un producto de métricas */}
        <div className="relative flex items-stretch gap-6">
          {METRICS.map((m, i) => (
            <div key={m.label} className="flex items-stretch gap-6">
              {i > 0 && (
                <Separator
                  orientation="vertical"
                  className="h-auto bg-primary-fg/20"
                />
              )}
              <div className="flex flex-col">
                <span className="font-display text-2xl font-semibold tracking-tight tabular-nums xl:text-3xl">
                  {m.value}
                </span>
                <span className="mt-0.5 text-xs uppercase tracking-wide text-primary-fg/70">
                  {m.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Columna del formulario ──────────────────────────────────────── */}
      <main className="relative flex flex-col px-5 py-8 sm:px-8 lg:px-12">
        {/* Cabecera: marca (solo móvil) + toggle de tema */}
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Wordmark />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <FiSun aria-hidden className="h-4 w-4 text-fg-subtle" />
            <Switch
              checked={resolvedTheme === 'dark'}
              onCheckedChange={toggleTheme}
              aria-label="Alternar modo oscuro"
            />
            <FiMoon aria-hidden className="h-4 w-4 text-fg-subtle" />
          </div>
        </div>

        {/* Bloque de autenticación, alineado a la izquierda y centrado vertical */}
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-sm animate-fade-in py-10">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">
                Iniciar sesión
              </h2>
              <p className="mt-1.5 text-sm text-fg-muted">
                Accede con tu cuenta institucional para gestionar grupos,
                investigadores y productos.
              </p>
            </div>

            <Card className="border-0 bg-transparent shadow-none">
              <CardContent className="flex flex-col gap-5 p-0">
                {/* Aviso contextual (token Info) */}
                <Alert tone="info">
                  <AlertTitle>Acceso institucional</AlertTitle>
                  <AlertDescription>
                    Usa tu correo <strong>@usb.edu.co</strong>.
                  </AlertDescription>
                </Alert>

                {/* Error de envío (token Danger) */}
                {formError && (
                  <Alert tone="danger" role="alert">
                    <AlertTitle>No se pudo iniciar sesión</AlertTitle>
                    <AlertDescription>{formError}</AlertDescription>
                  </Alert>
                )}

                <form
                  className="flex flex-col gap-5"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  {/* Correo */}
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="email" required>
                      Correo institucional
                    </Label>
                    <div className="relative">
                      <FiMail
                        aria-hidden
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
                      />
                      <Input
                        id="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="nombre.apellido@usb.edu.co"
                        className="pl-9"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                        disabled={loading}
                        required
                        aria-required
                        aria-invalid={emailInvalid}
                        aria-describedby={emailInvalid ? 'email-error' : undefined}
                        state={emailInvalid ? 'error' : 'default'}
                      />
                    </div>
                    {emailInvalid && (
                      <p id="email-error" className="text-xs text-danger">
                        Ingresa un correo electrónico válido.
                      </p>
                    )}
                  </div>

                  {/* Contraseña */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" required>
                        Contraseña
                      </Label>
                      <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto p-0"
                        disabled={loading}
                      >
                        ¿Olvidaste tu contraseña?
                      </Button>
                    </div>
                    <div className="relative">
                      <FiLock
                        aria-hidden
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
                      />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="••••••••"
                        className="pl-9 pr-10"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                        disabled={loading}
                        required
                        aria-required
                        aria-invalid={passwordInvalid}
                        aria-describedby={
                          passwordInvalid ? 'password-error' : undefined
                        }
                        state={passwordInvalid ? 'error' : 'default'}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2"
                        onClick={() => setShowPassword((v) => !v)}
                        disabled={loading}
                        aria-label={
                          showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                        }
                        aria-pressed={showPassword}
                      >
                        {showPassword ? (
                          <FiEyeOff aria-hidden className="h-4 w-4" />
                        ) : (
                          <FiEye aria-hidden className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {passwordInvalid && (
                      <p id="password-error" className="text-xs text-danger">
                        La contraseña es obligatoria.
                      </p>
                    )}
                  </div>

                  {/* Recordar sesión */}
                  <div className="flex items-center gap-2.5">
                    <Checkbox
                      id="remember"
                      checked={remember}
                      onCheckedChange={(v) => setRemember(v === true)}
                      disabled={loading}
                    />
                    <Label htmlFor="remember" className="font-normal text-fg-muted">
                      Recordar sesión en este equipo
                    </Label>
                  </div>

                  {/* Acción principal */}
                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    loading={loading}
                    rightIcon={loading ? undefined : <FiArrowRight aria-hidden />}
                  >
                    {loading ? 'Verificando…' : 'Iniciar sesión'}
                  </Button>
                </form>

                <Separator />

                <p className="text-sm text-fg-muted">
                  ¿Problemas para ingresar?{' '}
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                  >
                    Contacta a soporte técnico
                  </Button>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <p className="text-xs text-fg-subtle">
          © {new Date().getFullYear()} Universidad Simón Bolívar · Metri-K
        </p>
      </main>
    </div>
  );
}
