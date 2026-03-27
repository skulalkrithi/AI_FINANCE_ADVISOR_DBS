import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

function TransactionManagement({ onDataAdded, selectedMonth, selectedYear }) {
  // Forms State
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('');
  const [expDate, setExpDate] = useState('');
  const [expDesc, setExpDesc] = useState('');
  
  const [incAmount, setIncAmount] = useState('');
  const [incDate, setIncDate] = useState('');
  const [incSource, setIncSource] = useState('');

  const [budAmount, setBudAmount] = useState('');

  const [categories, setCategories] = useState([]);
  const [messages, setMessages] = useState({ exp: '', inc: '', bud: '' });

  // Analytics State
  const [expenses, setExpenses] = useState([]);
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [monthlyBudget, setMonthlyBudget] = useState(0);

  const COLORS = ['#00D0FF', '#1A4FDE', '#E52E9B', '#8F3FE8', '#D32A85', '#24A19C', '#FF4D9D'];

  useEffect(() => {
    fetch('http://localhost:8000/api/categories')
      .then(res => res.json())
      .then(data => {
        if (data.categories) {
          setCategories(data.categories);
          if (data.categories.length > 0) setExpCategory(data.categories[0].category_id);
        }
      });
  }, []);

  const fetchExpenseAnalytics = async () => {
    try {
        const expRes = await fetch(`http://localhost:8000/api/expenses?user_id=1&month=${selectedMonth}&year=${selectedYear}`);
        const expData = await expRes.json();
        if (expData.status === 'success') setExpenses(expData.expenses);

        const catRes = await fetch(`http://localhost:8000/api/category-totals?user_id=1&month=${selectedMonth}&year=${selectedYear}`);
        const catData = await catRes.json();
        if (catData.status === 'success') setCategoryTotals(catData.category_totals.map(c => ({ name: c.name, value: parseFloat(c.total_spent), count: parseInt(c.tx_count) })));

        const totRes = await fetch(`http://localhost:8000/api/monthly-total?user_id=1&month=${selectedMonth}&year=${selectedYear}`);
        const totData = await totRes.json();
        if (totData.status === 'success') setMonthlyTotal(parseFloat(totData.monthly_total || 0));

        const dashRes = await fetch(`http://localhost:8000/api/dashboard-summary?user_id=1&month=${selectedMonth}&year=${selectedYear}`);
        const dashData = await dashRes.json();
        if (dashData.monthly_budget !== undefined) setMonthlyBudget(parseFloat(dashData.monthly_budget || 0));
    } catch(err) { console.error('Failed analytics', err); }
  };

  useEffect(() => {
    fetchExpenseAnalytics();
  }, [selectedMonth, selectedYear]);

  const handleExpSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/add-expense', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 1, category_id: expCategory, amount: expAmount, date: expDate, description: expDesc }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessages({ ...messages, exp: 'Expense Added!' });
        setExpAmount(''); setExpDate(''); setExpDesc('');
        onDataAdded(); fetchExpenseAnalytics();
        setTimeout(() => setMessages({ ...messages, exp: '' }), 3000);
      } else setMessages({ ...messages, exp: 'Error: ' + data.message });
    } catch (err) { setMessages({ ...messages, exp: 'Server Error' }); }
  };

  const handleIncSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/add-income', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 1, amount: incAmount, date: incDate, source: incSource }),
      });
      if ((await res.json()).status === 'success') {
        setMessages({ ...messages, inc: 'Income Added!' });
        setIncAmount(''); setIncDate(''); setIncSource('');
        onDataAdded();
        setTimeout(() => setMessages({ ...messages, inc: '' }), 3000);
      }
    } catch (err) { setMessages({ ...messages, inc: 'Server Error' }); }
  };

  const handleBudSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedMonth === 'all') {
          setMessages({ ...messages, bud: 'Select specific month to set budget.' });
          return;
      }
      const res = await fetch('http://localhost:8000/api/set-budget', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 1, month: selectedMonth, year: selectedYear, amount: budAmount }),
      });
      if ((await res.json()).status === 'success') {
        setMessages({ ...messages, bud: 'Budget Secured!' });
        setBudAmount(''); onDataAdded();
        setTimeout(() => setMessages({ ...messages, bud: '' }), 3000);
      }
    } catch (err) { setMessages({ ...messages, bud: 'Server Error' }); }
  };

  const getCategoryColor = (catName) => {
      const idx = categoryTotals.findIndex(c => c.name === catName);
      return idx >= 0 ? COLORS[idx % COLORS.length] : 'var(--text-muted)';
  };

  // UI Components
  const hStyle = { fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' };
  const thStyle = { padding: '4px 6px', color: 'var(--text-muted)', position: 'sticky', top: 0, backgroundColor: 'var(--card-dark)', zIndex: 1, borderBottom: '1px solid rgba(255,255,255,0.1)' };
  const tdStyle = { padding: '4px 6px', color: 'var(--text-main)' };
  const getZebra = (idx) => idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent';

  return (
    <div style={{ height: 'calc(100vh - 80px)', display: 'grid', gridTemplateColumns: '6fr 4fr', gap: '20px', overflow: 'hidden' }}>
      
      {/* =========================================
          LEFT COLUMN (60% Width) - MAIN SECTION
      ========================================= */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minHeight: 0 }}>
        
        {/* Record Expense (Massive Primary Card) */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                <h2 style={{ color: 'var(--accent-red)', margin: 0, fontSize: '20px' }}>📉 Record Expense</h2>
                <div style={{ textAlign: 'right' }}>
                    <span style={hStyle}>Total Spent This Month</span>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--accent-red)', textShadow: '0 0 10px rgba(255, 77, 157, 0.3)' }}>
                        ₹{monthlyTotal.toFixed(0)}
                    </div>
                    {monthlyBudget > 0 && (
                        <div style={{ marginTop: '8px', width: '150px', marginLeft: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                                <span>Budget Used</span>
                                <span>{Math.min((monthlyTotal / monthlyBudget) * 100, 100).toFixed(1)}%</span>
                            </div>
                            <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${Math.min((monthlyTotal / monthlyBudget) * 100, 100)}%`, backgroundColor: (monthlyTotal / monthlyBudget) * 100 > 100 ? 'var(--accent-red)' : (monthlyTotal / monthlyBudget) * 100 >= 80 ? '#FFD700' : 'var(--accent-green)', transition: 'width 0.3s' }}></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <form onSubmit={handleExpSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input type="number" step="0.01" className="input-dark" placeholder="Amount (₹)" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} required />
                    <input type="date" className="input-dark" value={expDate} onChange={(e) => setExpDate(e.target.value)} required />
                    <input type="text" className="input-dark" placeholder="Vendor / Description" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Rapid Classification</span>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {categories.slice(0, 5).map(cat => (
                            <div key={cat.category_id} onClick={() => setExpCategory(cat.category_id)} 
                                 style={{ padding: '6px 10px', fontSize: '11px', borderRadius: '4px', cursor: 'pointer', 
                                          background: expCategory === cat.category_id ? 'var(--accent-blue)' : 'rgba(255,255,255,0.05)', 
                                          color: 'white', transition: '0.2s', border: '1px solid rgba(255,255,255,0.1)' }}>
                                {cat.name}
                            </div>
                        ))}
                    </div>
                    <select className="select-dark" value={expCategory} onChange={(e) => setExpCategory(e.target.value)} required>
                        <option value="" disabled>Select Category...</option>
                        {categories.map(cat => <option key={cat.category_id} value={cat.category_id}>{cat.name}</option>)}
                    </select>
                    <button type="submit" className="btn-danger" style={{ padding: '10px', fontSize: '14px', marginTop: 'auto', fontWeight: 'bold' }}>Inject Transaction</button>
                    {messages.exp && <span style={{ fontSize: '11px', color: 'var(--accent-green)', textAlign: 'right' }}>{messages.exp}</span>}
                </div>
            </form>

            {/* Recent 5 Transactions Inline Table */}
            <div style={{ marginTop: '20px' }}>
                <span style={hStyle}>Recent 5 Transactions</span>
                <div style={{ overflowY: 'auto', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                    <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
                        <tbody>
                            {expenses.slice(0, 5).map((exp, idx) => (
                                <tr key={idx} style={{ backgroundColor: getZebra(idx), borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '4px 8px', color: 'var(--text-muted)', width: '80px' }}>{exp.expense_date}</td>
                                    <td style={{ padding: '4px 8px' }}>
                                        <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: getCategoryColor(exp.category_name), marginRight: '6px' }}></span>
                                        {exp.category_name}
                                    </td>
                                    <td style={{ padding: '4px 8px', color: 'var(--text-muted)' }}>{exp.description || '-'}</td>
                                    <td style={{ padding: '4px 8px', color: 'var(--accent-red)', textAlign: 'right', fontWeight: 'bold' }}>₹{exp.amount}</td>
                                </tr>
                            ))}
                            {expenses.length === 0 && <tr><td colSpan="4" style={{ padding: '8px', textAlign: 'center', color: 'var(--text-muted)' }}>No records</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        {/* Expense Registry Table (Bottom Left) */}
        <div className="glass-card" style={{ flex: 1, padding: '15px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <span style={hStyle}>📜 Full Expense Registry</span>
            <div style={{ flex: 1, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '11px' }}>
                    <thead>
                        <tr>
                            <th style={thStyle}>Date</th>
                            <th style={thStyle}>Category</th>
                            <th style={thStyle}>Description</th>
                            <th style={{ ...thStyle, textAlign: 'right' }}>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenses.map((exp, idx) => (
                            <tr key={idx} style={{ backgroundColor: getZebra(idx) }}>
                                <td style={{ ...tdStyle, color: 'var(--text-muted)', width: '80px' }}>{exp.expense_date}</td>
                                <td style={tdStyle}>
                                    <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: getCategoryColor(exp.category_name), marginRight: '6px' }}></span>
                                    {exp.category_name}
                                </td>
                                <td style={{ ...tdStyle, color: 'var(--text-muted)' }}>{exp.description || '-'}</td>
                                <td style={{ ...tdStyle, color: 'var(--accent-red)', fontWeight: '600', textAlign: 'right' }}>₹{exp.amount}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>

      {/* =========================================
          RIGHT COLUMN (40% Width) - ANALYTICS
      ========================================= */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', minHeight: 0, overflowY: 'auto', paddingRight: '5px' }}>
        
        {/* Top: Income & Budget (Small Cards side-by-side) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', flexShrink: 0 }}>
            <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column' }}>
                <span style={{ ...hStyle, color: 'var(--accent-green)' }}>💰 Log Income</span>
                <form onSubmit={handleIncSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <input type="number" step="0.01" className="input-dark" style={{ padding: '4px 8px', fontSize: '11px' }} placeholder="Revenue (₹)" value={incAmount} onChange={(e) => setIncAmount(e.target.value)} required />
                    <input type="date" className="input-dark" style={{ padding: '4px 8px', fontSize: '11px' }} value={incDate} onChange={(e) => setIncDate(e.target.value)} required />
                    <input type="text" className="input-dark" style={{ padding: '4px 8px', fontSize: '11px' }} placeholder="Source Code" value={incSource} onChange={(e) => setIncSource(e.target.value)} required />
                    <button type="submit" className="btn-green" style={{ padding: '6px', fontSize: '11px', marginTop: '4px' }}>Append</button>
                    {messages.inc && <span style={{ fontSize: '10px', color: 'var(--accent-green)', textAlign: 'center' }}>{messages.inc}</span>}
                </form>
            </div>
            
            <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column' }}>
                <span style={{ ...hStyle, color: 'var(--accent-blue)', display: 'flex', justifyContent: 'space-between' }}>
                    🎯 Set Budget
                    <span style={{ fontSize: '9px', color: 'var(--text-main)', padding: '2px 4px', background: 'var(--accent-blue)', borderRadius: '2px' }}>{selectedMonth === 'all' ? 'LOCKED' : 'MON'}</span>
                </span>
                <form onSubmit={handleBudSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                    <input type="number" step="0.01" className="input-dark" style={{ padding: '4px 8px', fontSize: '11px', flex: 1 }} placeholder={selectedMonth === 'all' ? "Select Filter" : "Ceiling (₹)"} value={budAmount} onChange={(e) => setBudAmount(e.target.value)} disabled={selectedMonth === 'all'} required />
                    <button type="submit" className="btn-primary" style={{ padding: '6px', fontSize: '11px', marginTop: 'auto' }} disabled={selectedMonth === 'all'}>Deploy Limits</button>
                    {messages.bud && <span style={{ fontSize: '10px', color: 'var(--accent-green)', textAlign: 'center' }}>{messages.bud}</span>}
                </form>
            </div>
        </div>

        {/* Middle: Donut Chart & Category Totals side-by-side */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', flexShrink: 0, height: '220px' }}>
            
            {/* Small Donut Chart */}
            <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column' }}>
                <span style={hStyle}>Distribution</span>
                <div style={{ flex: 1, minHeight: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={categoryTotals} cx="50%" cy="50%" innerRadius="50%" outerRadius="80%" paddingAngle={2} dataKey="value" stroke="none">
                                {categoryTotals.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-dark)', borderColor: 'var(--border-light)', fontSize: '11px', padding: '4px 8px' }} formatter={(val) => `₹${val}`} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Category Totals Table */}
            <div className="glass-card" style={{ padding: '10px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={hStyle}>Category Totals</span>
                <div style={{ flex: 1, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '10px' }}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Cat</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>Total (₹)</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>%</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categoryTotals.map((c, idx) => {
                                const pct = monthlyTotal > 0 ? ((c.value / monthlyTotal) * 100).toFixed(1) : 0;
                                return (
                                <tr key={idx} style={{ backgroundColor: getZebra(idx) }}>
                                    <td style={tdStyle}>
                                        <span style={{ display: 'inline-block', width: '5px', height: '5px', borderRadius: '50%', backgroundColor: COLORS[idx % COLORS.length], marginRight: '4px' }}></span>
                                        {c.name}
                                    </td>
                                    <td style={{ ...tdStyle, color: 'var(--text-main)', textAlign: 'right', fontWeight: 'bold' }}>{c.value.toFixed(0)}</td>
                                    <td style={{ ...tdStyle, color: 'var(--text-muted)', textAlign: 'right' }}>{pct}%</td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>

        {/* Bottom: Category Transaction Count Table */}
        <div className="glass-card" style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '150px', overflow: 'hidden' }}>
            <span style={hStyle}>Category Frequency Database</span>
            <div style={{ flex: 1, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '11px' }}>
                    <thead>
                        <tr>
                            <th style={thStyle}>Category Vector</th>
                            <th style={{ ...thStyle, textAlign: 'right' }}>Transaction Occurrences</th>
                            <th style={{ ...thStyle, textAlign: 'center' }}>Density Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categoryTotals.sort((a,b)=>b.count - a.count).map((c, idx) => (
                            <tr key={idx} style={{ backgroundColor: getZebra(idx) }}>
                                <td style={tdStyle}>
                                    <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: COLORS[idx % COLORS.length], marginRight: '6px' }}></span>
                                    {c.name}
                                </td>
                                <td style={{ ...tdStyle, color: 'var(--text-main)', textAlign: 'right', fontWeight: 'bold' }}>{c.count} TXNs</td>
                                <td style={{ ...tdStyle, textAlign: 'center' }}>
                                    <div style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.05)', height: '4px', borderRadius: '2px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', backgroundColor: COLORS[idx % COLORS.length], width: `${Math.min((c.count / (categoryTotals[0]?.count || 1)) * 100, 100)}%` }}></div>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>

    </div>
  );
}

export default TransactionManagement;
