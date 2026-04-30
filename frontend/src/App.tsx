import { useState } from 'react';
import { loginUser, deleteTransactions } from './api/budgetApi';
import { useTransactions } from './hooks/useTransactions';
import LoginForm from './components/LoginForm';
import FileUpload from './components/FileUpload';
import SearchBar from './components/SearchBar';
import TransactionTable from './components/TransactionTable';
import './App.css';

export default function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { transactions, loading, error, refresh } =
    useTransactions(currentUser);

  const handleLogin = async (name: string) => {
    try {
      const user = await loginUser(name);
      setCurrentUser(user.name);
    } catch {
      alert('Login failed. Please try again.');
    }
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setSearchTerm('');
  };

  const handleDelete = async () => {
    if (!currentUser) return;
    if (!confirm('Delete all transactions? This cannot be undone.')) return;
    try {
      await deleteTransactions(currentUser);
      refresh();
    } catch {
      alert('Failed to delete transactions.');
    }
  };

  const filtered = transactions.filter(tx => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (tx.date ?? '').toLowerCase().includes(term) ||
      tx.description.toLowerCase().includes(term) ||
      tx.amount.toString().includes(term) ||
      tx.category.toLowerCase().includes(term)
    );
  });

  if (!currentUser) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>💰 Financial Planner</h1>
        <div className="header-actions">
          <span className="user-badge">{currentUser}</span>
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </header>

      <main className="app-content">
        <FileUpload userName={currentUser} onUploadComplete={refresh} />
        <SearchBar value={searchTerm} onChange={setSearchTerm} />

        <div className="table-controls">
          <span>
            {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
          </span>
          <button
            className="btn btn-danger"
            onClick={handleDelete}
            disabled={transactions.length === 0}
          >
            Delete All
          </button>
        </div>

        {loading && <p>Loading transactions…</p>}
        {error && <p className="upload-error">{error}</p>}
        {!loading && !error && <TransactionTable transactions={filtered} />}
      </main>
    </div>
  );
}
