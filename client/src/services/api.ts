import { ReconciliationResponse } from '../types/reconciliation';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function checkApiHealth(): Promise<{ status: string; message: string }> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) {
      throw new Error(`Health check failed with status: ${res.status}`);
    }
    return await res.json();
  } catch (error: any) {
    throw new Error(`Could not connect to backend server: ${error.message}`);
  }
}

export async function runReconciliation(
  bankFile: File,
  internalFile: File
): Promise<ReconciliationResponse> {
  const formData = new FormData();
  formData.append('bankFile', bankFile);
  formData.append('internalFile', internalFile);

  const res = await fetch(`${API_BASE}/reconcile`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    const errMsg = data.error || data.message || `Server responded with status ${res.status}`;
    throw new Error(errMsg);
  }

  return data as ReconciliationResponse;
}
