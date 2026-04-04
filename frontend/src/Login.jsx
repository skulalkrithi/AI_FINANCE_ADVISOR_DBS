import React, { useState } from 'react';

function Login({ onLogin, onNavigateToRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const response = await fetch('http://localhost:8000/api/auth/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (data.status === 'success') {
        onLogin(data.user_id, data.username, data.accounts);
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Network error getting to the server.');
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.logo}>
          <span style={{ color: '#4cc9f0' }}>✦</span> FintechOS
        </h2>
        <h3 style={styles.subtitle}>Welcome Back</h3>
        
        {error && <div style={styles.error}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div>
            <label style={styles.label}>Username / Email</label>
            <input
              type="text"
              style={styles.input}
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              style={styles.input}
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" style={styles.button}>
            Login to Workspace
          </button>
        </form>

        <div style={styles.register}>
          <span style={{ color: '#aaa' }}>Don't have an account? </span>
          <button onClick={onNavigateToRegister} style={styles.linkBtn}>
            Register here
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    height: '100vh',
    width: '100vw',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #4956a0, #5b65be)',
    fontFamily: 'Segoe UI, sans-serif'
  },
  card: {
    width: '400px',
    padding: '40px',
    borderRadius: '15px',
    background: 'rgba(20, 25, 50, 0.9)',
    boxShadow: '0 0 25px rgba(0,0,0,0.4)',
    backdropFilter: 'blur(10px)'
  },
  logo: {
    textAlign: 'center',
    marginBottom: '20px',
    color: 'white',
    fontSize: '28px'
  },
  subtitle: {
    marginBottom: '20px',
    color: '#aaa'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    color: '#aaa'
  },
  input: {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: 'none',
    background: '#2a2f5a',
    color: 'white'
  },
  button: {
    marginTop: '10px',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    background: '#4cc9f0',
    color: 'black',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  register: {
    marginTop: '20px',
    textAlign: 'center'
  },
  linkBtn: {
    background: 'none',
    border: 'none',
    color: '#4cc9f0',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  error: {
    color: '#ff4d4d',
    marginBottom: '10px'
  }
};

export default Login;