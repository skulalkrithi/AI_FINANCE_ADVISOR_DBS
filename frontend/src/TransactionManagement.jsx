import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(ArcElement, ChartTooltip, Legend, ChartDataLabels);

function TransactionManagement({ onDataAdded, selectedMonth, selectedYear, accountId }) {
  // Forms State
  const today = new Date().toISOString().split('T')[0];
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('');
  const [expDate, setExpDate] = useState(today);
  const [expDesc, setExpDesc] = useState('');

  const [incAmount, setIncAmount] = useState('');
  const [incDate, setIncDate] = useState(today);
  const [incSource, setIncSource] = useState('');

  const [budAmount, setBudAmount] = useState('');

  const [categories, setCategories] = useState([]);
  const [messages, setMessages] = useState({ exp: '', inc: '', bud: '' });

  // Analytics State
  const [expenses, setExpenses] = useState([]);
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [balanceHistory, setBalanceHistory] = useState([]);
  const [summary, setSummary] = useState({
    opening_balance: 0, total_income: 0, total_expense: 0, budget: 0,
    remaining_budget: 0, remaining_balance: 0, savings: 0,
    budget_used_percent: 0, safety_score: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const COLORS = ['#00D0FF', '#1A4FDE', '#E52E9B', '#8F3FE8', '#D32A85', '#24A19C', '#FF4D9D'];

  useEffect(() => {
    console.log("[TransactionManagement] Triggering initial category fetch...");
    fetch('http://localhost:8000/api/categories/')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        console.log("[TransactionManagement] Categories fetched:", data);
        if (data.status === 'success' && data.categories) {
          setCategories(data.categories);
          if (data.categories.length > 0) setExpCategory(data.categories[0].category_id);
        } else if (data.categories) {
          setCategories(data.categories);
          if (data.categories.length > 0) setExpCategory(data.categories[0].category_id);
        }
      })
      .catch(err => console.error("[TransactionManagement] Category fetch failed:", err));
  }, []);

  const getFinancialSummary = async () => {
    if (!accountId) return;
    try {
      const res = await fetch(`http://localhost:8000/api/get-financial-summary/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`);
      const data = await res.json();
      if (data.status === 'success') setSummary(data);
    } catch (err) { console.error('Summary fetch failed', err); }
  };

  const getCategoryTotals = async () => {
    if (!accountId) return;
    try {
      const res = await fetch(`http://localhost:8000/api/category-totals/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`);
      const data = await res.json();
      if (data.status === 'success') {
        const mapped = data.category_totals.map(c => ({
          name: c.name,
          value: parseFloat(c.total_spent)
        }));
        setCategoryTotals(mapped.sort((a, b) => b.value - a.value));
      }
    } catch (err) { console.error('Category totals fetch failed', err); }
  };

  const getRecentTransactions = async () => {
    if (!accountId) return;
    try {
      const res = await fetch(`http://localhost:8000/api/get-recent-transactions/?account_id=${accountId}`);
      const data = await res.json();
      if (data.status === 'success') setRecentTransactions(data.recent);
    } catch (err) { console.error('Recent transactions fetch failed', err); }
  };

  const getFullExpenseTable = async () => {
    if (!accountId) return;
    try {
      const res = await fetch(`http://localhost:8000/api/get-full-expense-table/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`);
      const data = await res.json();
      if (data.status === 'success') setExpenses(data.expenses);
    } catch (err) { console.error('Expense table fetch failed', err); }
  };

  const getBalanceHistory = async () => {
    if (!accountId) return;
    try {
      const res = await fetch(`http://localhost:8000/api/balance-history/?account_id=${accountId}`);
      const data = await res.json();
      if (data.status === 'success') setBalanceHistory(data.history);
    } catch (err) { console.error('Balance history fetch failed', err); }
  };

  const fetchAllData = () => {
    getFinancialSummary();
    getCategoryTotals();
    getRecentTransactions();
    getFullExpenseTable();
    getBalanceHistory();
  };

  useEffect(() => {
    fetchAllData();
  }, [selectedMonth, selectedYear, accountId]);

  const handleExpSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/add-expense/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: accountId, category_id: expCategory, amount: expAmount, date: expDate, description: expDesc }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessages({ ...messages, exp: 'Expense Added!' });
        setExpAmount(''); setExpDate(today); setExpDesc('');
        onDataAdded(); fetchAllData();
        setTimeout(() => setMessages({ ...messages, exp: '' }), 3000);
      } else {
        setMessages({ ...messages, exp: `Error: ${data.message || 'Unknown error'}` });
      }
    } catch (err) { setMessages({ ...messages, exp: 'Server Error' }); }
  };

  const handleIncSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/add-income/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: accountId, amount: incAmount, date: incDate, source: incSource }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessages({ ...messages, inc: 'Income Added!' });
        setIncAmount(''); setIncDate(today); setIncSource('');
        onDataAdded(); fetchAllData();
        setTimeout(() => setMessages({ ...messages, inc: '' }), 3000);
      } else {
        setMessages({ ...messages, inc: `Error: ${data.message || 'Unknown error'}` });
      }
    } catch (err) { setMessages({ ...messages, inc: 'Server Error' }); }
  };

  const handleBudSubmit = async (e) => {
    e.preventDefault();
    if (selectedMonth === 'all') return setMessages({ ...messages, bud: 'Select specific month.' });
    try {
      const res = await fetch('http://localhost:8000/api/set-budget/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: accountId, month: selectedMonth, year: selectedYear, amount: budAmount }),
      });
      if ((await res.json()).status === 'success') {
        setMessages({ ...messages, bud: 'Budget Secured!' });
        setBudAmount(''); onDataAdded(); fetchAllData();
        setTimeout(() => setMessages({ ...messages, bud: '' }), 3000);
      }
    } catch (err) { setMessages({ ...messages, bud: 'Server Error' }); }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      const res = await fetch(`http://localhost:8000/api/expense/delete/${id}/`, { method: 'DELETE' });
      if ((await res.json()).status === 'success') {
        fetchAllData(); onDataAdded();
      }
    } catch (err) { console.error('Delete failed', err); }
  };

  const getCategoryColor = (catName) => {
    const idx = categoryTotals.findIndex(c => c.name === catName);
    return idx >= 0 ? COLORS[idx % COLORS.length] : 'var(--text-muted)';
  };

  const getSafetyColor = (used) => {
    if (used <= 50) return '#00E676';
    if (used <= 80) return '#FFEA00';
    if (used <= 100) return '#FF9100';
    return '#FF3D00';
  };

  const hStyle = { fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' };
  const thStyle = { padding: '4px 6px', color: 'var(--text-muted)', position: 'sticky', top: 0, backgroundColor: 'var(--card-dark)', zIndex: 1, borderBottom: '1px solid rgba(255,255,255,0.1)' };
  const tdStyle = { padding: '4px 6px', color: 'var(--text-main)' };
  const getZebra = (idx) => idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent';

  // Derived insights (computed from existing summary state — no extra API calls)
  const nowDate = new Date();
  const daysInMonth = new Date(nowDate.getFullYear(), nowDate.getMonth() + 1, 0).getDate();
  const daysElapsed = nowDate.getDate();
  const daysLeft = daysInMonth - daysElapsed;
  const savingsRate = summary.total_income > 0
    ? Math.max(0, ((summary.total_income - summary.total_expense) / summary.total_income * 100)).toFixed(1)
    : '0.0';
  const dailyAvg = daysElapsed > 0
    ? Math.round(summary.total_expense / daysElapsed)
    : 0;
  const topCategory = categoryTotals.length > 0 ? categoryTotals[0].name : '—';
  const insightCards = [
    { label: 'Savings Rate',       value: `${savingsRate}%`,             color: parseFloat(savingsRate) >= 20 ? '#00E676' : '#FFEA00', icon: '💰' },
    { label: 'Daily Avg Spend',    value: `₹${dailyAvg.toLocaleString()}`, color: '#4cc9f0',                                           icon: '📊' },
    { label: 'Top Category',       value: topCategory,                    color: '#E52E9B',                                             icon: '🏆' },
    { label: 'Days Left',          value: `${daysLeft}d`,                 color: daysLeft <= 5 ? '#FF9100' : 'var(--text-main)',         icon: '📅' },
  ];

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>

      {/* ROW 1 — Forms */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '20px', alignItems: 'start' }}>

        {/* Record Expense */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h2 style={{ color: 'var(--accent-red)', marginBottom: '10px' }}>Record Expense</h2>
          {messages.exp && <p style={{ color: '#00E676', marginBottom: '8px', fontSize: '13px' }}>{messages.exp}</p>}
          <form onSubmit={handleExpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input type="number" className="input-dark" placeholder="Amount (₹)" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} required />
            <select className="select-dark" value={expCategory} onChange={(e) => setExpCategory(e.target.value)} required>
              {categories.map(cat => <option key={cat.category_id} value={cat.category_id}>{cat.name}</option>)}
            </select>
            <input type="date" className="input-dark" value={expDate} onChange={(e) => setExpDate(e.target.value)} required />
            <input type="text" className="input-dark" placeholder="Description" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} />
            <button type="submit" className="btn-danger">Inject Transaction</button>
          </form>
        </div>

        {/* Log Income */}
        <div className="glass-card" style={{ padding: '15px' }}>
          <h3 style={{ marginBottom: '10px' }}>Log Income</h3>
          {messages.inc && <p style={{ color: '#00E676', marginBottom: '8px', fontSize: '13px' }}>{messages.inc}</p>}
          <form onSubmit={handleIncSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input type="number" className="input-dark" placeholder="Revenue (₹)" value={incAmount} onChange={(e) => setIncAmount(e.target.value)} required />
            <input type="date" className="input-dark" value={incDate} onChange={(e) => setIncDate(e.target.value)} required />
            <input type="text" className="input-dark" placeholder="Source" value={incSource} onChange={(e) => setIncSource(e.target.value)} required />
            <button type="submit" className="btn-green">Append</button>
          </form>
        </div>

        {/* Set Budget + Insights */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Set Budget card */}
          <div className="glass-card" style={{ padding: '15px' }}>
            <h3 style={{ marginBottom: '10px' }}>Set Budget</h3>
            {messages.bud && <p style={{ color: '#00E676', marginBottom: '8px', fontSize: '13px' }}>{messages.bud}</p>}
            <form onSubmit={handleBudSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="number" className="input-dark" placeholder="Ceiling (₹)" value={budAmount} onChange={(e) => setBudAmount(e.target.value)} required />
              <button type="submit" className="btn-primary">Deploy Limits</button>
            </form>
          </div>

          {/* Insights panel — 2×2 micro-grid, fills natural empty space */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {insightCards.map(({ label, value, color, icon }) => (
              <div
                key={label}
                className="glass-card"
                style={{
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  borderTop: `2px solid ${color}22`,
                }}
              >
                <span style={{ fontSize: '16px', lineHeight: 1 }}>{icon}</span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{label}</span>
                <span style={{ fontSize: '15px', fontWeight: 700, color, lineHeight: 1.2 }}>{value}</span>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* ROW 2 — Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', alignItems: 'start' }}>

        {/* Distribution Chart */}
        <div className="glass-card" style={{ padding: '15px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <span style={hStyle}>Distribution Chart</span>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0, position: 'relative' }}>
            {categoryTotals.length === 0 ? (
              <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>No data</span>
            ) : (
              <Doughnut
                data={(() => {
                  const total = categoryTotals.reduce((s, c) => s + c.value, 0);
                  return {
                    labels: categoryTotals.map(c => {
                      const pct = total > 0 ? Math.round((c.value / total) * 100) : 0;
                      return `${c.name} ${pct}%`;
                    }),
                    datasets: [{
                      data: categoryTotals.map(c => c.value),
                      backgroundColor: categoryTotals.map((_, i) => COLORS[i % COLORS.length]),
                      borderWidth: 0,
                      cutout: '60%',
                    }]
                  };
                })()}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  layout: {
                    padding: { top: 28, bottom: 28, left: 28, right: 28 }
                  },
              plugins: {
  legend: { display: false },
  datalabels: {
    display: true,
    color: '#ffffff',
    textStrokeColor: '#000000',
    textStrokeWidth: 2,
    anchor: 'end',
    align: 'end',
    offset: 10,
    font: { size: 12, weight: '700' },
    formatter: (value, ctx) => {
      return ctx.chart.data.labels[ctx.dataIndex];
    },
    textAlign: 'center',
    clamp: true,
    clip: false,
    callout: {
      display: true,
      side: 2,
      borderColor: '#ffffff',
      borderWidth: 1
    }
  }
}
                }}
              />
            )}
          </div>
        </div>

        {/* Safety Meter — fixed height, chart in bounded div */}
        <div className="glass-card" style={{ padding: '15px', height: '260px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={hStyle}>Financial Safety Meter</span>
          {/* Gauge — half-donut */}
          <div style={{ width: '100%', height: '110px', position: 'relative', flexShrink: 0 }}>
            <Doughnut
              data={{
                labels: ['Used', 'Remaining'],
                datasets: [{
                  data: [
                    summary.budget_used_percent,
                    Math.max(0, 100 - summary.budget_used_percent)
                  ],
                  backgroundColor: [getSafetyColor(summary.budget_used_percent), 'rgba(255,255,255,0.05)'],
                  borderWidth: 0,
                  circumference: 180,
                  rotation: -90,
                  cutout: '80%'
                }]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false }, datalabels: { display: false } }
              }}
            />
          </div>
          {/* Score + status badge */}
          <div style={{ textAlign: 'center', marginTop: '-6px' }}>
            <span style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1 }}>
              {summary.safety_score.toFixed(1)}%
            </span>
            <div style={{ marginTop: '4px' }}>
              {(() => {
                const used = summary.budget_used_percent;
                const [label, bg] =
                  used <= 50  ? ['✅ Safe',      'rgba(0,230,118,0.15)']  :
                  used <= 80  ? ['⚠️ Warning',   'rgba(255,234,0,0.15)']  :
                  used <= 100 ? ['🔶 Danger',    'rgba(255,145,0,0.15)']  :
                                ['🔴 Overspent', 'rgba(255,61,0,0.15)'];
                const color = getSafetyColor(used);
                return (
                  <span style={{
                    fontSize: '11px', fontWeight: 700, color,
                    background: bg, padding: '2px 10px',
                    borderRadius: '20px', border: `1px solid ${color}44`
                  }}>{label}</span>
                );
              })()}
            </div>
          </div>
          {/* Budget rows */}
          <div style={{ width: '100%', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {[['Budget', summary.budget], ['Remaining', summary.remaining_budget]].map(([lbl, val]) => (
              <div key={lbl} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '4px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.04)'
              }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{lbl}</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: lbl === 'Remaining' && summary.remaining_budget < 0 ? '#FF3D00' : 'var(--text-main)' }}>
                  ₹{Number(val || 0).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Totals — scrollable if list is long */}
        <div className="glass-card" style={{ padding: '15px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <span style={hStyle}>Category Totals</span>
          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {categoryTotals.map((c, idx) => (
                  <tr key={idx} style={{ backgroundColor: getZebra(idx) }}>
                    <td style={{ ...tdStyle, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: COLORS[idx % COLORS.length], flexShrink: 0, display: 'inline-block' }} />
                      {c.name}
                    </td>
                    <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>₹{c.value.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* ROW 3 — Expense Table + Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '20px', alignItems: 'start' }}>

        {/* Expense Table — hard height cap + scroll */}
        <div className="glass-card" style={{ padding: '15px', height: '320px', display: 'flex', flexDirection: 'column' }}>
          <span style={hStyle}>Full Expense Registry</span>
          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>Category</th>
                  <th style={thStyle}>Description</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Amount</th>
                  <th style={thStyle}></th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp, idx) => (
                  <tr key={idx} style={{ backgroundColor: getZebra(idx) }}>
                    <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{exp.expense_date}</td>
                    <td style={tdStyle}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: getCategoryColor(exp.category_name), flexShrink: 0, display: 'inline-block' }} />
                        {exp.category_name}
                      </span>
                    </td>
                    <td style={tdStyle}>{exp.description}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>₹{parseFloat(exp.amount).toLocaleString()}</td>
                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                      <button
                        onClick={() => handleDeleteExpense(exp.expense_id)}
                        style={{ background: 'none', border: 'none', color: '#FF3D00', cursor: 'pointer', fontSize: '14px', lineHeight: 1 }}
                        title="Delete"
                      >✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side Summary — fixed-size cards, no infinite growth */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Main closing balance card */}
          <div className="glass-card" style={{ padding: '14px', background: 'linear-gradient(45deg, rgba(76,201,240,0.1), rgba(0,0,0,0.2))' }}>
            <span style={hStyle}>Closing Balance</span>
            <div style={{ color: 'var(--text-main)', fontWeight: 700, fontSize: '22px', marginTop: '4px' }}>
              ₹{Number(summary.remaining_balance).toLocaleString()}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              { label: 'Opening Balance', value: summary.opening_balance || 0, color: '#4cc9f0' },
              { label: 'Remaining Budget', value: summary.remaining_budget, color: 'var(--text-main)' },
              { label: 'Total Income', value: summary.total_income, color: '#00E676' },
              { label: 'Total Expense', value: summary.total_expense, color: '#FF3D00' },
            ].map(({ label, value, color }) => (
              <div key={label} className="glass-card" style={{ padding: '14px' }}>
                <span style={hStyle}>{label}</span>
                <div style={{ color, fontWeight: 700, fontSize: '16px', marginTop: '4px' }}>
                  ₹{Number(value).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ROW 4 — Balance Carry-Forward Ledger */}
      <div className="glass-card" style={{ padding: '15px' }}>
        <span style={hStyle}>Monthly Balance Ledger — Carry-Forward Chain</span>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr>
                {['Month', 'Opening Balance', 'Income', 'Expense', 'Closing Balance'].map(h => (
                  <th key={h} style={{ ...thStyle, textAlign: h !== 'Month' ? 'right' : 'left', minWidth: '110px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {balanceHistory.map((row, idx) => {
                const isCurrentMonth = row.month === selectedMonth && row.year === selectedYear;
                const closeColor = row.closing_balance >= 0 ? '#00E676' : '#FF3D00';
                return (
                  <tr
                    key={idx}
                    style={{
                      backgroundColor: isCurrentMonth ? 'rgba(76,201,240,0.08)' : getZebra(idx),
                      borderLeft: isCurrentMonth ? '3px solid #4cc9f0' : '3px solid transparent'
                    }}
                  >
                    <td style={{ ...tdStyle, fontWeight: isCurrentMonth ? 700 : 400 }}>
                      {row.month_name} {row.year}
                    </td>
                    <td style={{ ...tdStyle, textAlign: 'right', color: '#4cc9f0' }}>
                      ₹{Number(row.opening_balance).toLocaleString()}
                    </td>
                    <td style={{ ...tdStyle, textAlign: 'right', color: '#00E676' }}>
                      +₹{Number(row.income).toLocaleString()}
                    </td>
                    <td style={{ ...tdStyle, textAlign: 'right', color: '#FF3D00' }}>
                      -₹{Number(row.expense).toLocaleString()}
                    </td>
                    <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 700, color: closeColor }}>
                      ₹{Number(row.closing_balance).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
              {balanceHistory.length === 0 && (
                <tr><td colSpan={5} style={{ ...tdStyle, textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>No data yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default TransactionManagement;
