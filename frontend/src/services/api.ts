import type { 
  ExtractedBillData, 
  InvestigationReport, 
  SampleBillMeta, 
  BillHistoryItem
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('Failed to connect to backend service');
  return res.json();
}

export async function extractBillFile(file: File): Promise<ExtractedBillData> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/extract-bill`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to extract bill data');
  }

  return res.json();
}

export async function runInvestigation(
  billData: ExtractedBillData,
  previousBillData?: ExtractedBillData
): Promise<InvestigationReport> {
  const res = await fetch(`${API_BASE}/investigate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bill_data: billData,
      previous_bill_data: previousBillData || null,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Investigation failed');
  }

  return res.json();
}

export async function getReport(reportId: string): Promise<InvestigationReport> {
  const res = await fetch(`${API_BASE}/report/${reportId}`);
  if (!res.ok) throw new Error(`Report ${reportId} not found`);
  return res.json();
}

export async function getBillHistory(): Promise<BillHistoryItem[]> {
  const res = await fetch(`${API_BASE}/bill-history`);
  if (!res.ok) throw new Error('Failed to load bill history');
  return res.json();
}

export async function getSampleBills(): Promise<SampleBillMeta[]> {
  const res = await fetch(`${API_BASE}/sample-bills`);
  if (!res.ok) throw new Error('Failed to load sample bills');
  return res.json();
}

export async function loadSampleBill(sampleId: string): Promise<ExtractedBillData> {
  const res = await fetch(`${API_BASE}/sample-bills/load/${sampleId}`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(`Failed to load sample bill: ${sampleId}`);
  return res.json();
}


