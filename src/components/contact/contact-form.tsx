'use client';

/**
 * Contact form (SRS FR-WEB-08): honeypot field, client-side rate limit,
 * Zod-validated fields, posts to POST /api/v1/contact.
 */
import { useState } from 'react';
import { Mail, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { Button, Field, Input, Alert } from '@/components/ui/primitives';
import { api, ApiError } from '@/lib/api-client';

interface FormState {
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  website: string; // honeypot — must stay empty
}

const initialState: FormState = {
  name: '',
  email: '',
  company: '',
  subject: '',
  message: '',
  website: '',
};

function validate(state: FormState): Partial<Record<keyof FormState, string>> {
  const errors: Partial<Record<keyof FormState, string>> = {};
  if (state.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim()))
    errors.email = 'Enter a valid email address.';
  if (state.subject.trim().length < 2) errors.subject = 'Please add a subject.';
  if (state.message.trim().length < 10)
    errors.message = 'Message must be at least 10 characters.';
  if (state.message.trim().length > 5000) errors.message = 'Message must be under 5000 characters.';
  return errors;
}

export function ContactForm() {
  const [state, setState] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [lastSentAt, setLastSentAt] = useState(0);

  const update = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setState((s) => ({ ...s, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    // Honeypot: silently pretend success for bots (FR-WEB-08)
    if (state.website.trim().length > 0) {
      setSent(true);
      return;
    }

    // Client-side rate limit: one message every 30 seconds
    const now = Date.now();
    if (now - lastSentAt < 30_000) {
      setFormError('Please wait a moment before sending another message.');
      return;
    }

    const validation = validate(state);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      await api.post('/contact', {
        name: state.name.trim(),
        email: state.email.trim(),
        company: state.company.trim() || undefined,
        subject: state.subject.trim(),
        message: state.message.trim(),
        website: '',
      });
      setLastSentAt(Date.now());
      setSent(true);
      setState(initialState);
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(
          err.status === 429
            ? 'Too many messages from this connection. Please try again later.'
            : err.status === 503
              ? 'The server is waking up or unavailable. Please try again in a moment.'
              : err.message,
        );
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-success/20 bg-success/5 p-8 text-center">
        <CheckCircle2 size={32} className="mx-auto text-success" aria-hidden="true" />
        <h2 className="mt-4 text-subheading font-semibold text-ink">Message sent</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          Thanks for reaching out. We will get back to you within two business days.
        </p>
        <Button className="mt-6" variant="secondary" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && <Alert tone="error">{formError}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name}>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            value={state.name}
            onChange={update('name')}
            invalid={Boolean(errors.name)}
            placeholder="Ayesha Rahman"
            required
          />
        </Field>
        <Field id="contact-email" label="Work email" error={errors.email}>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={state.email}
            onChange={update('email')}
            invalid={Boolean(errors.email)}
            placeholder="you@company.com"
            required
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-company" label="Company (optional)">
          <Input
            id="contact-company"
            name="company"
            autoComplete="organization"
            value={state.company}
            onChange={update('company')}
            placeholder="Nexus Apparel Ltd"
          />
        </Field>
        <Field id="contact-subject" label="Subject" error={errors.subject}>
          <Input
            id="contact-subject"
            name="subject"
            value={state.subject}
            onChange={update('subject')}
            invalid={Boolean(errors.subject)}
            placeholder="Question about pricing"
            required
          />
        </Field>
      </div>

      <Field id="contact-message" label="Message" error={errors.message}>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          value={state.message}
          onChange={update('message')}
          aria-invalid={Boolean(errors.message) || undefined}
          placeholder="Tell us a little about your team and what you are looking for…"
          className={`w-full rounded-md border bg-background px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors duration-150 ${
            errors.message ? 'border-danger' : 'border-border focus:border-accent'
          }`}
          required
        />
      </Field>

      {/* Honeypot — hidden from humans, tempting to bots (FR-WEB-08) */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={state.website}
          onChange={update('website')}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" loading={submitting}>
          Send message
        </Button>
        <p className="text-xs text-muted">
          We reply within two business days. No marketing lists.
        </p>
      </div>
    </form>
  );
}

/** Sidebar with direct contact details (used by the contact page). */
export function ContactDetails() {
  const details = [
    {
      icon: Mail,
      title: 'Email',
      body: 'hello@taxvault.example',
      href: 'mailto:hello@taxvault.example',
    },
    { icon: MapPin, title: 'Location', body: 'Dhaka, Bangladesh', href: null },
    { icon: Clock, title: 'Response time', body: 'Within two business days', href: null },
  ];

  return (
    <div className="space-y-4">
      {details.map((item) => (
        <div key={item.title} className="flex gap-3.5 rounded-lg border border-border bg-background p-4">
          <item.icon size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">{item.title}</p>
            {item.href ? (
              <a
                href={item.href}
                className="text-sm text-muted transition-colors duration-150 hover:text-accent"
              >
                {item.body}
              </a>
            ) : (
              <p className="text-sm text-muted">{item.body}</p>
            )}
          </div>
        </div>
      ))}

      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="text-sm font-semibold text-ink">Sales & partnerships</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          For enterprise pricing, security questionnaires or partnership enquiries, mention it in
          the form and we will route you to the right person.
        </p>
      </div>

      <p className="text-xs leading-relaxed text-muted">
        TaxVault is a document retrieval and organisation aid, not a source of legal or tax advice.
        This demonstration uses synthetic data only.
      </p>
    </div>
  );
}
