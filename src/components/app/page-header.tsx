'use client';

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
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:mb-8">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold text-ink tracking-tight">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl break-words text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>}
    </div>
  );
}

export function PhaseBanner({ phase = 2 }: { phase?: number }) {
  return (
    <div className="mb-6 rounded-xl border border-accent/20 bg-accent/5 px-4 py-3 text-sm text-ink glass">
      <span className="font-medium">Phase {phase} placeholder.</span>{' '}
      <span className="text-muted">
        This screen is part of the planned scope and is not wired to data yet. The design, layout
        and navigation are in place so you can see where the feature will live.
      </span>
    </div>
  );
}
