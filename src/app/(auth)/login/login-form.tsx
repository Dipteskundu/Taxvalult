'use client';

/**
 * Sign-in page (SRS FR-WEB-09):
 * - email + password with show/hide toggle
 * - remember me checkbox
 * - generic error message ("Incorrect email or password") — never reveals
 *   whether the account exists
 * - redirects to the app after successful sign-in (or to ?next=…)
 */
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, User, Shield, UserCheck } from 'lucide-react';
import { Button, Field, Input, Alert, Skeleton } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { ApiError } from '@/lib/api-client';

interface DemoAccount {
  role: string;
  email: string;
  password: string;
  icon: React.ElementType;
  description: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  { role: 'Org Admin', email: 'admin@taxvault.test', password: 'DemoPass123!', icon: Shield, description: 'Full workspace access' },
  { role: 'Tax Manager', email: 'manager@taxvault.test', password: 'DemoPass123!', icon: UserCheck, description: 'Manage cases & documents' },
  { role: 'Tax Analyst', email: 'analyst@taxvault.test', password: 'DemoPass123!', icon: User, description: 'View & analyze data' },
];

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-border bg-background p-7">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="mt-3 h-4 w-56" />
          <Skeleton className="mt-6 h-11 w-full" />
          <Skeleton className="mt-4 h-11 w-full" />
          <Skeleton className="mt-4 h-11 w-full" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, status } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const next = searchParams.get('next') ?? '/app';

  function fillDemoCredentials(demo: typeof DEMO_ACCOUNTS[0]) {
    setEmail(demo.email);
    setPassword(demo.password);
    setFieldErrors({});
    setError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const errors: typeof fieldErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errors.email = 'Enter a valid email address.';
    if (password.length === 0) errors.password = 'Password is required.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password, rememberMe);
      router.replace(next);
      router.refresh();
    } catch (err) {
      // FR-WEB-09: generic messages only — never reveal whether the account exists
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError('Incorrect email or password.');
        } else if (err.status === 429) {
          setError(err.message);
        } else if (err.status === 503) {
          setError('The server is unavailable right now. Please try again shortly.');
        } else if (err.code === 'network_error') {
          setError('Could not reach the server. Check your connection and try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  }

  // Already signed in -> send straight through. Navigation is a side effect,
  // so it must run in an effect, never during render (React warns otherwise).
  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(next);
    }
  }, [status, next, router]);

  return (
    <div className="rounded-lg border border-border bg-background p-7 shadow-[0_1px_2px_rgba(10,10,10,0.04)]">
      <h1 className="text-subheading font-semibold text-ink">Welcome back</h1>
      <p className="mt-1.5 text-sm text-muted">Sign in to your TaxVault workspace.</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {error && <Alert tone="error">{error}</Alert>}

        <Field id="login-email" label="Email" error={fieldErrors.email}>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            invalid={Boolean(fieldErrors.email)}
            placeholder="you@company.com"
            required
          />
        </Field>

        <Field id="login-password" label="Password" error={fieldErrors.password}>
          <div className="relative">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              invalid={Boolean(fieldErrors.password)}
              placeholder="••••••••••"
              className="pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:text-ink"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>

        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="size-4 rounded border-border accent-accent"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="w-full" loading={submitting}>
          Sign in
        </Button>
      </form>

      <div className="mt-6 p-4 rounded-lg border border-border bg-muted/30">
        <p className="text-xs font-medium text-muted uppercase tracking-wider mb-3">Demo accounts (auto-filled)</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((demo) => (
            <Button
              key={demo.email}
              type="button"
              variant="ghost"
              className="justify-start gap-2 text-left h-auto py-3 px-3 border border-border hover:bg-surface"
              onClick={() => fillDemoCredentials(demo)}
            >
              <demo.icon className="size-4 text-accent" aria-hidden="true" />
              <div>
                <div className="font-medium text-sm text-ink">{demo.role}</div>
                <div className="text-xs text-muted">{demo.description}</div>
              </div>
            </Button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted text-center">
          Password for all: <code className="font-mono bg-muted px-1 rounded">DemoPass123!</code>
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        New to TaxVault?{' '}
        <Link href="/register" className="font-medium text-accent underline-offset-4 hover:underline">
          Create a workspace
        </Link>
      </p>
    </div>
  );
}
