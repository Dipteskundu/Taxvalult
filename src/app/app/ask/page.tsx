'use client';

import { useState } from 'react';
import { Sparkles, FileText, SearchX } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import {
  AiDisclaimer,
  Alert,
  Badge,
  Button,
  Card,
  Field,
  Input,
  Select,
} from '@/components/ui/primitives';
import { api } from '@/lib/api-client';
import { useCaseList, errorMessage } from '@/hooks/use-cases';
import type { AskRequestInput, AskResponse, DocumentType, TaxType } from '@/types';
import { motion } from 'framer-motion';

const TAX_TYPE_LABELS: Record<TaxType, string> = {
  corporate_income_tax: 'Corporate income tax',
  vat: 'VAT',
  withholding_tax: 'Withholding tax',
  advance_income_tax: 'Advance income tax',
  turnover_tax: 'Turnover tax',
  customs_duty: 'Customs duty',
  other: 'Other',
};

const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  invoice: 'Invoice',
  contract: 'Contract',
  filed_return: 'Filed return',
  acknowledgement: 'Acknowledgement',
  challan: 'Challan',
  receipt: 'Receipt',
  withholding_certificate: 'Withholding certificate',
  intercompany_agreement: 'Intercompany agreement',
  transfer_pricing_document: 'Transfer pricing document',
  financial_statement: 'Financial statement',
  bank_statement: 'Bank statement',
  correspondence: 'Correspondence',
  board_resolution: 'Board resolution',
  working_paper: 'Working paper',
  other: 'Other',
};

const SUGGESTIONS = [
  'What VAT was charged in Q3 2024?',
  'Summarise the filed return acknowledgement for 2024',
  'Which bank statements do we have for this case?',
];

export default function AskPage() {
  const { data: cases } = useCaseList({ limit: 100 });

  const [question, setQuestion] = useState('');
  const [caseId, setCaseId] = useState('');
  const [year, setYear] = useState('');
  const [taxType, setTaxType] = useState('');
  const [docType, setDocType] = useState('');

  const [result, setResult] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setSubmitting(true);
    setError(null);
    setResult(null);
    try {
      const body: AskRequestInput = { q: question.trim() };
      if (caseId) body.caseId = caseId;
      if (year) body.year = Number(year);
      if (taxType) body.taxType = taxType;
      if (docType) body.docType = docType;
      const answer = await api.post<AskResponse>('/ask', body);
      setResult(answer);
    } catch (err) {
      setError(errorMessage(err, 'Could not get an answer. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Ask"
        description="Ask in plain English. Answers cite document and page — or say plainly when the evidence is not in the vault."
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl"
      >
        <Card className="p-6 hover-lift glass">
          <form onSubmit={onAsk} noValidate className="space-y-4">
            <Field id="ask-question" label="Your question">
              <div className="relative">
                <Sparkles size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
                <Input
                  id="ask-question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g. What did we pay in advance tax for 2024?"
                  className="pl-10"
                  required
                />
              </div>
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field id="ask-case" label="Scope: case">
                <Select id="ask-case" value={caseId} onChange={(e) => setCaseId(e.target.value)}>
                  <option value="">Whole vault</option>
                  {(cases?.items ?? []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field id="ask-year" label="Year">
                <Input
                  id="ask-year"
                  type="number"
                  min={1990}
                  max={2200}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="Any"
                />
              </Field>
              <Field id="ask-tax-type" label="Tax type">
                <Select id="ask-tax-type" value={taxType} onChange={(e) => setTaxType(e.target.value)}>
                  <option value="">Any</option>
                  {Object.entries(TAX_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field id="ask-doc-type" label="Document type">
                <Select id="ask-doc-type" value={docType} onChange={(e) => setDocType(e.target.value)}>
                  <option value="">Any</option>
                  {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" loading={submitting} disabled={!question.trim()} className="btn-press">
                Ask
              </Button>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQuestion(s)}
                  className="rounded-lg border border-border px-3 py-2 text-xs text-muted transition-colors duration-150 hover:border-accent/40 hover:text-ink hover:bg-accent/5"
                >
                  {s}
                </button>
              ))}
            </div>
          </form>
        </Card>

        {error && (
          <div className="mt-5">
            <Alert tone="error">{error}</Alert>
          </div>
        )}

        {result && (
          <div className="mt-5 space-y-4">
            {result.insufficient ? (
              <Alert tone="warning" className="glass">
                <span className="flex items-start gap-2">
                  <SearchX size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    <strong>I could not find supporting evidence for that question.</strong>{' '}
                    {result.answer}
                  </span>
                </span>
              </Alert>
            ) : (
              <Card className="glass hover-lift">
                <h2 className="text-sm font-medium text-muted">Answer</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">{result.answer}</p>
              </Card>
            )}

            {result.citations.length > 0 && (
              <Card className="glass hover-lift">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <FileText size={16} className="text-accent" aria-hidden="true" />
                  Sources ({result.citations.length})
                </h2>
                <ul className="mt-3 space-y-3">
                  {result.citations.map((c) => (
                    <li key={c.passageId} className="rounded-lg border border-border bg-surface/60 p-3.5 text-sm glass">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="accent">
                          {c.documentTitle} · page {c.page}
                        </Badge>
                      </div>
                      <p className="mt-2 leading-relaxed text-muted">“{c.quote}”</p>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <p className="text-xs leading-relaxed text-muted">{result.disclaimer}</p>
            <AiDisclaimer />
          </div>
        )}
      </motion.div>
    </>
  );
}
