'use client';

/**
 * Audit-export hooks (FR-LOG-03, FR-EXPORT-01..04):
 * CSV export of filtered audit logs and evidence-pack ZIP download.
 */

import { useState, useCallback } from 'react';
import { errorMessage } from './use-cases';
import { apiDownloadText } from '@/lib/api-client';

export interface AuditExportFilters {
  action?: string;
  from?: string; // ISO date string
  to?: string; // ISO date string
}

export interface AuditExportCsvResult {
  csv: string;
  filename: string;
}

export interface AuditExportZipResult {
  zipPlaceholder: string;
  filename: string;
}

export function useAuditExport(filters?: AuditExportFilters) {
  const [loading, setLoading] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [zipError, setZipError] = useState<string | null>(null);

  const loadCsv = useCallback(async (): Promise<string> => {
    setLoading(true);
    setCsvError(null);
    try {
      const path = filters
        ? `/api/v1/audit-logs/export-csv?action=${encodeURIComponent(filters.action ?? '')}&from=${encodeURIComponent(filters.from ?? '')}&to=${encodeURIComponent(filters.to ?? '')}`
        : '/api/v1/audit-logs/export-csv';
      const csv = await apiDownloadText(path);
      return csv;
    } catch (err) {
      setCsvError(errorMessage(err, 'Could not download audit CSV.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const loadZip = useCallback(async (): Promise<string> => {
    setLoading(true);
    setZipError(null);
    try {
      const path = filters
        ? `/api/v1/audit-logs/export-zip?from=${encodeURIComponent(filters.from ?? '')}&to=${encodeURIComponent(filters.to ?? '')}`
        : '/api/v1/audit-logs/export-zip';
      const zip = await apiDownloadText(path);
      return zip;
    } catch (err) {
      setZipError(errorMessage(err, 'Could not download evidence pack.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [filters]);

  return {
    loading,
    csvError,
    zipError,
    reloadCsv: loadCsv,
    reloadZip: loadZip,
  };
}