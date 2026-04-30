import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TransactionTable from '../src/components/TransactionTable';
import type { BudgetTransaction } from '../src/types/budget';

const sampleTransactions: BudgetTransaction[] = [
  {
    date: '2024-01-15',
    description: 'Groceries',
    amount: -52.3,
    category: 'Food',
  },
  {
    date: '2024-01-20',
    description: 'Paycheck',
    amount: 3000,
    category: 'Income',
  },
];

describe('TransactionTable', () => {
  it('renders table headers', () => {
    render(<TransactionTable transactions={sampleTransactions} />);

    expect(screen.getByText('Date')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
  });

  it('renders transaction rows correctly', () => {
    render(<TransactionTable transactions={sampleTransactions} />);

    expect(screen.getByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('Paycheck')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Income')).toBeInTheDocument();
  });

  it('formats positive amounts in green (amount-positive class)', () => {
    render(<TransactionTable transactions={sampleTransactions} />);

    const positiveCell = screen.getByText('$3000.00');
    expect(positiveCell).toHaveClass('amount-positive');
  });

  it('formats negative amounts in red (amount-negative class)', () => {
    render(<TransactionTable transactions={sampleTransactions} />);

    const negativeCell = screen.getByText('-$52.30');
    expect(negativeCell).toHaveClass('amount-negative');
  });

  it('shows empty state when no transactions', () => {
    render(<TransactionTable transactions={[]} />);

    expect(screen.getByText('No transactions found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('handles null dates gracefully', () => {
    const txWithNullDate: BudgetTransaction[] = [
      {
        date: null,
        description: 'Unknown date tx',
        amount: -10,
        category: 'Misc',
      },
    ];

    render(<TransactionTable transactions={txWithNullDate} />);

    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText('Unknown date tx')).toBeInTheDocument();
  });
});
