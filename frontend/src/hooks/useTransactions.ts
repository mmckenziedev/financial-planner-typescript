import { useState, useEffect, useCallback } from 'react';
import type { BudgetTransaction } from '../types/budget';
import { getTransactions } from '../api/budgetApi';

export function useTransactions(userName: string | null) {
  const [transactions, setTransactions] = useState<BudgetTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    if (!userName) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getTransactions(userName);
      setTransactions(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch transactions',
      );
    } finally {
      setLoading(false);
    }
  }, [userName]);

  useEffect(() => {
    if (userName) {
      fetchTransactions();
    } else {
      setTransactions([]);
    }
  }, [userName, fetchTransactions]);

  return { transactions, loading, error, refresh: fetchTransactions };
}
