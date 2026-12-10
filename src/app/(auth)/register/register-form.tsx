'use client';

/**
 * Registration page (SRS FR-WEB-10):
 * - name, work email, organisation name, password with strength meter
 * - terms & privacy checkbox (required)
 * - creates the workspace and signs the user straight in as Org Admin
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Check, X } from 'lucide-react';
import { Button, Field, Input, Alert } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { ApiError } from '@/lib/api-client';

/** Password strength: length + character variety,0-4 scale (FR-WEB-10). */
function scorePassword(pw: string): { score: number; label: string } {
  if (pw.length === 0) return { score: 0, label: 'Too short' };
  let points = 0;
  if (pw.length >= 10) points += 1;
  if (pw.length >= 14) points += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) points += 1;
  if (/[0-9]/.test(pw)) points += 1;
  if (/[^A-Za-z0-9]/.test(pw)) points += 1;
  const score = Math.min(points, 4);
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
}

const strengthColors = ['bg-border', 'bg-danger', 'bg-warning', 'bg-accent', 'bg-success'];

export default function RegisterPage() {
  const router = useRouter();
  const { register, status } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    organizationName: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => scorePassword(form.password), [form.password]);
  const rules = [
    { ok: form.password.length >= 10, text: 'At least 10 characters' },
    { ok: /[a-zA-Z]/.test(form.password) && /[0-9]/.test(form.password), text: 'A letter and a number' },
    { ok: form.password.length >= 14 || /[^A-Za-z0-9]/.test(form.password), text: '14+ characters or a symbol' },
  ];

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) errors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errors.email = 'Enter a valid work email address.';
    if (form.organizationName.trim().length < 2)
      errors.organizationName = 'Organisation name is required.';
    if (form.password.length < 10) errors.password = 'Password must be at least 10 characters.';
    else if (!/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password))
      errors.password = 'Password must contain a letter and a number.';
    if (!acceptedTerms) errors.terms = 'Please accept the Terms of Use and Privacy Policy.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        organizationName: form.organizationName.trim(),
        password: form.password,
      });
      router.replace('/app');
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setError('An account with this email already exists. Try signing in instead.');
        } else if (err.status === 429) {
          setError('Too many sign-up attempts from this connection. Please try again later.');
        } else if (err.status === 503) {
          setError('The server is unavailable right now. Please try again shortly.');
        } else if (err.code === 'network_error') {
          setError('Could not reach the server. Check your connection and try again.');
        } else if (err.details?.length) {
          setError(err.details.map((d) => d.message).join(' '));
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
      router.replace('/app');
    }
  }, [status, router]);

  return (
    <div className="rounded-lg border border-border bg-background p-7 shadow-[0_1px_2px_rgba(10,10,10,0.04)]">
      <h1 className="text-subheading font-semibold text-ink">Create your workspace</h1>
      <p className="mt-1.5 text-sm text-muted">
        You will be the Org Admin. Free, no credit card required.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {error && <Alert tone="error">{error}</Alert>}

        <Field id="reg-name" label="Your name" error={fieldErrors.name}>
          <Input
            id="reg-name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={update('name')}
            invalid={Boolean(fieldErrors.name)}
            placeholder="Ayesha Rahman"
            required
          />
        </Field>

        <Field id="reg-email" label="Work email" error={fieldErrors.email}>
          <Input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            invalid={Boolean(fieldErrors.email)}
            placeholder="you@company.com"
            required
          />
        </Field>

        <Field
          id="reg-org"
          label="Organisation name"
          error={fieldErrors.organizationName}
          hint="Your workspace name — you can change it later."
        >
          <Input
            id="reg-org"
            name="organizationName"
            autoComplete="organization"
            value={form.organizationName}
            onChange={update('organizationName')}
            invalid={Boolean(fieldErrors.organizationName)}
            placeholder="Nexus Apparel Ltd"
            required
          />
        </Field>

        <Field id="reg-password" label="Password" error={fieldErrors.password}>
          <div className="relative">
            <Input
              id="reg-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.password}
              onChange={update('password')}
              invalid={Boolean(fieldErrors.password)}
              placeholder="At least 10 characters"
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

        {/* Strength meter (FR-WEB-10) */}
        {form.password.length > 0 && (
          <div aria-live="polite">
            <div className="flex gap-1.5" role="presentation">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-150 ${
                    i < strength.score ? strengthColors[strength.score] : 'bg-border'
                  }`}
                />
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted">
              Strength: <span className="font-medium text-ink">{strength.label}</span>
            </p>
            <ul className="mt-2 space-y-1">
              {rules.map((rule) => (
                <li
                  key={rule.text}
                  className={`flex items-center gap-1.5 text-xs ${rule.ok ? 'text-success' : 'text-muted'}`}
                >
                  {rule.ok ? <Check size={12} /> : <X size={12} />} {rule.text}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Terms checkbox (FR-WEB-10) */}
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 size-4 rounded border-border accent-accent"
              aria-invalid={Boolean(fieldErrors.terms) || undefined}
            />
            <span>
              I agree to the{' '}
              <Link
                href="/terms"
                target="_blank"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Terms of Use
              </Link>{' '}
              and{' '}
              <Link
                href="/privacy"
                target="_blank"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {fieldErrors.terms && (
            <p role="alert" className="mt-1.5 text-sm text-danger">
              {fieldErrors.terms}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" loading={submitting}>
          Create workspace
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-accent underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
