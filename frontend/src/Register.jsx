import React, { useState } from 'react';

function Register({ onRegisterSuccess, onNavigateToLogin }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    account_type: 'PERSONAL',
    monthly_fixed_income: ''
  });
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const response = await fetch('http://localhost:8000/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          monthly_fixed_income: formData.monthly_fixed_income ? parseFloat(formData.monthly_fixed_income) : 0
        })
      });
      const data = await response.json();
      if (data.status === 'success') {
        onRegisterSuccess();
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('Network error syncing with server.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: 'var(--bg-dark)' }}>
      <div className="glass-card" style={{ width: '450px', padding: '40px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--text-main)', fontSize: '28px' }}>
          <span style={{ color: 'var(--accent-purple)' }}>✦</span> Register
        </h2>

        {error && <div style={{ color: 'var(--accent-red)', marginBottom: '15px' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-muted)' }}>Username</label>
            <input name="username" type="text" className="input-dark" value={formData.username} onChange={handleChange} required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-muted)' }}>Email</label>
            <input name="email" type="email" className="input-dark" value={formData.email} onChange={handleChange} required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-muted)' }}>Password</label>
            <input name="password" type="password" className="input-dark" value={formData.password} onChange={handleChange} required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-muted)' }}>Account Type</label>
            <select name="account_type" className="select-dark" value={formData.account_type} onChange={handleChange} required>
              <option value="PERSONAL">Personal</option>
              <option value="BUSINESS">Business</option>
            </select>
          </div>
          {formData.account_type === 'PERSONAL' && (
            <div>
              <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-muted)' }}>Monthly Fixed Income (Optional)</label>
              <input name="monthly_fixed_income" type="number" className="input-dark" placeholder="e.g. 50000" value={formData.monthly_fixed_income} onChange={handleChange} />
            </div>
          )}
          <button type="submit" className="neon-btn" style={{ marginTop: '10px', fontSize: '16px', padding: '12px', background: 'var(--grad-purple)' }}>
            Create Account
          </button>
        </form>

        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <span style={{ color: 'var(--text-muted)' }}>Already have an account? </span>
          <button onClick={onNavigateToLogin} style={{ background: 'none', border: 'none', color: 'var(--accent-purple)', cursor: 'pointer', fontWeight: 'bold' }}>Login</button>
        </div>
      </div>
    </div>
  );
}

export default Register;
