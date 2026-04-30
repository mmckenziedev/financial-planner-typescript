import type {
  BudgetTransaction,
  UploadResult,
  SampleFile,
} from '../types/budget';

export async function loginUser(name: string): Promise<{ name: string }> {
  const res = await fetch('/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error('Login failed');
  const json = await res.json();
  return json.data;
}

export async function uploadStatement(
  userName: string,
  file: File,
): Promise<UploadResult> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(
    `/api/transactions/upload?userName=${encodeURIComponent(userName)}`,
    {
      method: 'POST',
      body: formData,
    },
  );
  if (!res.ok) throw new Error('Upload failed');
  const json = await res.json();
  return json.data;
}

export async function getTransactions(
  userName: string,
): Promise<BudgetTransaction[]> {
  const res = await fetch(
    `/api/transactions?userName=${encodeURIComponent(userName)}`,
  );
  if (!res.ok) throw new Error('Failed to fetch transactions');
  const json = await res.json();
  return json.data;
}

export async function deleteTransactions(userName: string): Promise<void> {
  const res = await fetch(
    `/api/transactions?userName=${encodeURIComponent(userName)}`,
    {
      method: 'DELETE',
    },
  );
  if (!res.ok) throw new Error('Failed to delete transactions');
}

export async function getSampleFiles(): Promise<SampleFile[]> {
  const res = await fetch('/api/samples');
  if (!res.ok) throw new Error('Failed to fetch sample files');
  const json = await res.json();
  return json.data;
}
