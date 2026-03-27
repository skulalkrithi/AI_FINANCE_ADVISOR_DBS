import React, { useState } from 'react';

// Utility to format currency values
export const formatCurrency = (value) => {
  const number = Number(value);
  if (isNaN(number)) return value;
  return `₹ ${number.toLocaleString('en-IN')}`;
};

function AddIncome({ onDataAdded }) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [source, setSource] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/add-income', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 1, amount, income_date: date, source }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessage('Success: Income added');
        setAmount(''); setDate(''); setSource('');
        onDataAdded();
      } else {
        setMessage('Error: ' + data.message);
      }
    } catch (err) {
      console.error(err);
      setMessage('Failed to connect to backend to add income.');
    }
  };

  return (
    <div className="glass-card" style={{ padding: '25px' }}>
      <h3 style={{ marginBottom: '20px', fontSize: '20px', color: 'var(--text-main)' }}>Add Income</h3>
      {message && <p style={{ color: message.includes('Success') ? 'var(--accent-green)' : 'var(--accent-red)', marginBottom: '15px' }}>{message}</p>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input type="number" step="0.01" className="input-dark" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <input type="date" className="input-dark" value={date} onChange={(e) => setDate(e.target.value)} required />
        <input type="text" className="input-dark" placeholder="Source (e.g., Salary, Freelance)" value={source} onChange={(e) => setSource(e.target.value)} required />
        <button type="submit" className="btn-green" style={{ width: '100%' }}>Add Income</button>
      </form>
    </div>
  );
}

export default AddIncome;
