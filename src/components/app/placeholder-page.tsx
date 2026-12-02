'use client';

/**
 * Shared Phase 2/3 placeholder page (clearly labelled per the plan):
 * explains what the feature will do, what will be wired up, and links
 * back to the dashboard.
 */
import Link from 'next/link';
import { Construction, ArrowLeft } from 'lucide-react';
import { PageHeader, PhaseBanner } from '@/components/app/page-header';
import { Button, Badge, Card } from '@/components/ui/primitives';

export function PlaceholderPage({
  title,
  description,
  phase = 2,
  willInclude,
}: {
  title: string;
  description: string;
  phase?: 2 | 3;
  willInclude: string[];
}) {
  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={<Badge tone="accent">Phase {phase}</Badge>}
      />

      <PhaseBanner phase={phase} />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <Card>
          <div className="flex items-start gap-3.5">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-surface">
              <Construction size={20} className="text-accent" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-ink">What this screen will do</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <h3 className="text-sm font-semibold text-ink">Planned in this phase</h3>
            <ul className="mt-3 space-y-2.5">
              {willInclude.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-muted">
                  <span
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <p className="text-xs leading-relaxed text-muted">
              The navigation, layout and design are already in place — only the data layer and
              interactions remain. TaxVault does not give legal or tax advice.
            </p>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="bg-surface">
            <h2 className="text-sm font-semibold text-ink">Try it now</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              The dashboard, profile and audit log are live in Phase 1 — sign-in, roles and the
              audit trail all work today.
            </p>
            <Link href="/app" className="mt-4 inline-block">
              <Button variant="secondary" size="sm">
                <ArrowLeft size={14} aria-hidden="true" />
                Back to dashboard
              </Button>
            </Link>
          </Card>

          <Card>
            <h2 className="text-sm font-semibold text-ink">Want to influence the build?</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Tell us which capability matters most for your next audit and we will factor it into
              the phase plan.
            </p>
            <Link href="/contact" className="mt-4 inline-block">
              <Button variant="ghost" size="sm">
                Contact us
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
