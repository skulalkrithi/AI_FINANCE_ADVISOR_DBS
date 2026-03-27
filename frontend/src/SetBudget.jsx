import React, { useState } from 'react';

function SetBudget({ onDataAdded }) {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/set-budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 1, month, year, amount }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessage('Success: Budget set/updated');
        setAmount('');
        onDataAdded();
      } else {
        setMessage('Error: ' + data.message);
      }
    } catch (err) {
      console.error(err);
      setMessage('Failed to connect to backend to set budget.');
    }
  };

  return (
    <div className="glass-card" style={{ padding: '25px' }}>
      <h3 style={{ marginBottom: '20px', fontSize: '20px', color: 'var(--text-main)' }}>Set Monthly Budget</h3>
      {message && <p style={{ color: message.includes('Success') ? 'var(--accent-green)' : 'var(--accent-red)', marginBottom: '15px' }}>{message}</p>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
            <select className="select-dark" style={{ flex: 1 }} value={month} onChange={(e) => setMonth(e.target.value)}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('default', { month: 'long' })}</option>)}
            </select>
            <select className="select-dark" style={{ flex: 1 }} value={year} onChange={(e) => setYear(e.target.value)}>
                {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
        </div>
        <input type="number" step="0.01" className="input-dark" placeholder="Budget Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <button type="submit" className="btn-danger" style={{ width: '100%', backgroundColor: '#FF8042' }}>Set Budget</button>
      </form>
    </div>
  );
}

export default SetBudget;
