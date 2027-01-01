import { useCallback, useEffect, useState } from 'react';
import AiAssistant from './AiAssistant.jsx';
import Login from './Login.jsx';
import { formatWon, labelOf, ACCOUNT_TYPE_LABELS, INVOICE_STATUS_LABELS, BUDGET_STATUS_LABELS, ROLE_LABELS } from './format.js';

class SessionEnded extends Error {}

const api = async (endpoint) => {
  const response = await fetch(`/api${endpoint}`);
  if (response.status === 401) throw new SessionEnded();
  if (!response.ok) throw new Error('Request failed');
  return response.json();
};

export default function App() {
  // undefined: still checking the session, null: signed out.
  const [user, setUser] = useState(undefined);
  const [summary, setSummary] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const sessionEnded = useCallback(() => setUser(null), []);

  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      try {
        const [summaryData, accountsData, invoiceData, budgetData] = await Promise.all([
          api('/reports/summary'),
          api('/accounts'),
          api('/invoices'),
          api('/budgets')
        ]);

        setSummary(summaryData);
        setAccounts(accountsData);
        setInvoices(invoiceData);
        setBudgets(budgetData);
      } catch (error) {
        if (error instanceof SessionEnded) sessionEnded();
        else console.error('Failed to load ERP data', error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user, sessionEnded]);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
  };

  if (user === undefined) {
    return <div className="app">Hohub를 불러오는 중…</div>;
  }

  if (user === null) {
    return <Login onLogin={setUser} />;
  }

  if (loading) {
    return <div className="app">재무 데이터를 불러오는 중…</div>;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">ERP / 재무·회계</p>
          <h1>Hohub</h1>
        </div>
        <div className="user-box">
          <span>{user.fullName} ({labelOf(ROLE_LABELS, user.role)})</span>
          <button type="button" onClick={logout}>로그아웃</button>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard label="총자산" value={formatWon(summary?.total_assets)} />
        <StatCard label="총부채" value={formatWon(summary?.total_liabilities)} />
        <StatCard label="당기순이익" value={formatWon(summary?.net_income)} />
        <StatCard label="현금 잔액" value={formatWon(summary?.cash_balance)} />
      </section>

      <section className="panel-grid">
        <div className="panel">
          <h2>계정과목</h2>
          <ul className="line-list">
            {accounts.slice(0, 6).map((account) => (
              <li key={account.id}>
                <span>{account.account_code}</span>
                <strong>{account.account_name}</strong>
                <em>{labelOf(ACCOUNT_TYPE_LABELS, account.account_type)}</em>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <h2>최근 송장</h2>
          <ul className="line-list">
            {invoices.slice(0, 5).map((invoice) => (
              <li key={invoice.id}>
                <span>{invoice.invoice_no}</span>
                <strong>{labelOf(INVOICE_STATUS_LABELS, invoice.status)}</strong>
                <em>{formatWon(invoice.total_amount)}</em>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel-grid">
        <div className="panel wide">
          <h2>예산</h2>
          <ul className="budget-list">
            {budgets.map((budget) => (
              <li key={budget.id}>
                <div>
                  <strong>{budget.budget_name}</strong>
                  <small>{budget.budget_code}</small>
                </div>
                <span>{labelOf(BUDGET_STATUS_LABELS, budget.status)}</span>
                <em>{formatWon(budget.total_budget)}</em>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel-grid">
        <AiAssistant onSessionEnded={sessionEnded} />
      </section>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <p>{label}</p>
      <h3>{value}</h3>
    </div>
  );
}
