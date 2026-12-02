'use client';

/**
 * Shared page header for signed-in pages: title, subtitle and optional
 * right-aligned actions.
 */
import type { ReactNode } from 'react';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-subheading font-semibold text-ink">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

/**
 * Placeholder banner for Phase 2 features (clearly labelled per the plan).
 */
export function PhaseBanner({ phase = 2 }: { phase?: number }) {
  return (
    <div className="mb-6 rounded-md border border-accent/20 bg-accent/5 px-4 py-3 text-sm text-ink">
      <span className="font-medium">Phase {phase} placeholder.</span>{' '}
      <span className="text-muted">
        This screen is part of the planned scope and is not wired to data yet. The design, layout
        and navigation are in place so you can see where the feature will live.
      </span>
    </div>
  );
}
