import React, { useState, useEffect } from 'react';

function AddExpense({ onExpenseAdded, selectedMonth, selectedYear }) {
  // Form State
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [desc, setDesc] = useState('');
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState('');

  // Analytics State
  const [expenses, setExpenses] = useState([]);
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);

  const fetchDropdownCategories = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/categories');
      const data = await res.json();
      if (data.categories) {
        setCategories(data.categories);
        if (data.categories.length > 0) setCategory(data.categories[0].category_id);
      }
    } catch(err) { console.error('Failed to load categories', err); }
  };

  const fetchExpenseAnalytics = async () => {
    try {
        // Fetch Table Data
        const expRes = await fetch(`http://localhost:8000/api/expenses?user_id=1&month=${selectedMonth}&year=${selectedYear}`);
        const expData = await expRes.json();
        if (expData.status === 'success') setExpenses(expData.expenses);

        // Fetch Category Breakdown
        const catRes = await fetch(`http://localhost:8000/api/category-totals?user_id=1&month=${selectedMonth}&year=${selectedYear}`);
        const catData = await catRes.json();
        if (catData.status === 'success') setCategoryTotals(catData.category_totals);

        // Fetch Total
        const totRes = await fetch(`http://localhost:8000/api/monthly-total?user_id=1&month=${selectedMonth}&year=${selectedYear}`);
        const totData = await totRes.json();
        if (totData.status === 'success') setMonthlyTotal(totData.monthly_total);
    } catch(err) { console.error('Failed to load analytics', err); }
  };

  useEffect(() => {
    fetchDropdownCategories();
  }, []);

  useEffect(() => {
    fetchExpenseAnalytics();
  }, [selectedMonth, selectedYear]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/add-expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 1, category_id: category, amount, date, description: desc }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessage('Success: Expense added!');
        setAmount(''); setDate(''); setDesc('');
        // Trigger generic dashboard refresh
        onExpenseAdded(); 
        // Immediately fetch active tables
        fetchExpenseAnalytics();
      } else {
        setMessage('Error: ' + data.message);
      }
    } catch (err) {
      console.error(err);
      setMessage('Error: Failed to connect to the backend to add expense.');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(400px, 2fr)', gap: '30px' }}>
      
      {/* Left Column: Form */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        <div className="glass-card" style={{ padding: '25px', borderTop: '4px solid var(--accent-red)' }}>
            <h3 style={{ marginBottom: '20px', fontSize: '18px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📉</span> Add Expense
            </h3>
            {message && <p style={{ color: message.includes('Success') ? 'var(--accent-green)' : 'var(--accent-red)', marginBottom: '15px', fontSize: '14px' }}>{message}</p>}
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input type="number" step="0.01" className="input-dark" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <select className="select-dark" style={{ width: '100%' }} value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map(cat => <option key={cat.category_id} value={cat.category_id}>{cat.name}</option>)}
            </select>
            <input type="date" className="input-dark" value={date} onChange={(e) => setDate(e.target.value)} required />
            <input type="text" className="input-dark" placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
            <button type="submit" className="btn-danger" style={{ width: '100%' }}>Submit Expense</button>
            </form>
        </div>

        {/* Global Monthly Total */}
        <div className="glass-card" style={{ borderTop: '4px solid var(--accent-purple)' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '13px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📊</span> Total Expense This Month
            </h3>
            <p style={{ fontSize: '32px', fontWeight: '700', color: 'var(--accent-purple)', margin: '15px 0 0' }}>₹{monthlyTotal}</p>
        </div>
      </div>

      {/* Right Column: Analytics Tables */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Category-wise Breakdowns */}
        <div className="glass-card">
            <h3 style={{ color: 'var(--text-main)', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <span>📝</span> Category Breakdown
            </h3>
            {categoryTotals.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    {categoryTotals.map((cat, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 15px', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                            <span style={{ color: 'var(--text-main)' }}>{cat.name}</span>
                            <span style={{ color: 'var(--accent-red)', fontWeight: '600' }}>₹{cat.total_spent}</span>
                        </div>
                    ))}
                </div>
            ) : <p style={{ color: 'var(--text-muted)' }}>No categorised expenses this month.</p>}
        </div>

        {/* Expense History Table */}
        <div className="glass-card" style={{ flex: 1 }}>
            <h3 style={{ color: 'var(--text-main)', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <span>📜</span> Expense Registry
            </h3>
            <div style={{ overflowX: 'auto', maxHeight: '350px', overflowY: 'auto' }}>
                {expenses.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-muted)' }}>
                                <th style={{ padding: '12px', borderRadius: '6px 0 0 6px' }}>Date</th>
                                <th style={{ padding: '12px' }}>Category</th>
                                <th style={{ padding: '12px' }}>Description</th>
                                <th style={{ padding: '12px', borderRadius: '0 6px 6px 0' }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.map((exp, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '12px', color: 'var(--text-main)' }}>{new Date(exp.expense_date).toLocaleDateString()}</td>
                                    <td style={{ padding: '12px', color: 'var(--accent-blue)' }}>{exp.category_name}</td>
                                    <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{exp.description || '-'}</td>
                                    <td style={{ padding: '12px', color: 'var(--accent-red)', fontWeight: '600' }}>₹{exp.amount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : <p style={{ color: 'var(--text-muted)' }}>No recorded expenses for this month.</p>}
            </div>
        </div>

      </div>

    </div>
  );
}

export default AddExpense;
