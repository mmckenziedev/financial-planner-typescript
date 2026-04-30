import type { BudgetTransaction } from '../types/budget';

interface TransactionTableProps {
  transactions: BudgetTransaction[];
}

function formatDate(date: string | null): string {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatAmount(amount: number): { text: string; className: string } {
  const abs = Math.abs(amount).toFixed(2);
  if (amount < 0) return { text: `-$${abs}`, className: 'amount-negative' };
  return { text: `$${abs}`, className: 'amount-positive' };
}

export default function TransactionTable({
  transactions,
}: TransactionTableProps) {
  if (transactions.length === 0) {
    return <p className="empty-state">No transactions found</p>;
  }

  return (
    <div className="table-wrapper">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Category</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, i) => {
            const { text, className } = formatAmount(tx.amount);
            return (
              <tr key={i}>
                <td>{formatDate(tx.date)}</td>
                <td>{tx.description}</td>
                <td className={className}>{text}</td>
                <td>{tx.category}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
