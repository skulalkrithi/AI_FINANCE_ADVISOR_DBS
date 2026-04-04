import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import TransactionManagement from './TransactionManagement';
import Analytics from './Analytics';
import AlertsPage from './AlertsPage';
import Login from './Login';
import Register from './Register';

function App() {
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [authView, setAuthView] = useState('login'); // 'login' or 'register'

  const [activeTab, setActiveTab] = useState('transaction_management');
  const [alerts, setAlerts] = useState([]);
  const [popupAlert, setPopupAlert] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  // Lifted state
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const loadAlerts = async () => {
    if (!selectedAccountId) return;
    try {
      const alertRes = await fetch(`http://localhost:8000/api/alerts/?account_id=${selectedAccountId}`);
      const alertData = await alertRes.json();
      const newAlerts = alertData.alerts || [];
      
      const hasExceededNow = newAlerts.find(a => a.alert_type === 'EXCEEDED');
      const hadExceededBefore = alerts.find(a => a.alert_type === 'EXCEEDED');
      
      if (hasExceededNow && (!hadExceededBefore || hasExceededNow.date !== hadExceededBefore.date)) {
          setPopupAlert(hasExceededNow.message);
          setTimeout(() => setPopupAlert(null), 3000);
      }
      
      setAlerts(newAlerts);
    } catch (err) {
      console.error("Failed to load alerts.", err);
    }
  };

  const [persistentAlert, setPersistentAlert] = useState(() => localStorage.getItem('budgetAlertPersistent'));

  const checkBudgetStatus = async () => {
    if (!selectedAccountId) return;
    try {
        const res = await fetch(`http://localhost:8000/api/dashboard-summary/?account_id=${selectedAccountId}&month=${selectedMonth}&year=${selectedYear}`);
        const data = await res.json();
        if (data.total_expense > data.monthly_budget && data.monthly_budget > 0) {
            const msg = `Budget threshold exceeded for this month! Spent ₹${data.total_expense.toLocaleString()} / ₹${data.monthly_budget.toLocaleString()}`;
            setPersistentAlert(msg);
            localStorage.setItem('budgetAlertPersistent', msg);
        } else {
            setPersistentAlert(null);
            localStorage.removeItem('budgetAlertPersistent');
        }
    } catch (err) {}
  };

  useEffect(() => { 
    if (user) {
        loadAlerts(); 
        checkBudgetStatus();
    }
  }, [refreshCount, selectedMonth, selectedYear, selectedAccountId, user]);

  const handleDataAdded = () => {
    setRefreshCount(prev => prev + 1);
  };

  const currentAccount = accounts.find(a => a.account_id == selectedAccountId) || {};

  if (!user) {
      if (authView === 'register') {
          return <Register onRegisterSuccess={() => setAuthView('login')} onNavigateToLogin={() => setAuthView('login')} />;
      }
      return <Login 
        onLogin={(id, name, accs) => {
            setUser({ id, username: name });
            setAccounts(accs);
            if (accs.length > 0) setSelectedAccountId(accs[0].account_id);
            setActiveTab('transaction_management'); // Landing page
        }} 
        onNavigateToRegister={() => setAuthView('register')} 
      />;
  }

  const menuItems = [
    { id: 'transaction_management', label: '🗄️ Data Entry' },
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'analytics', label: '📈 Analytics' },
    { id: 'alerts', label: (
        <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
            ⚠️ Alerts {alerts.length > 0 && <span style={{width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--accent-red)'}}></span>}
        </div>
    ) },
    { id: 'logout', label: '🚪 Logout' }
  ];

  return (
    <div style={{ display: 'flex', width: '100%', minHeight: '100vh', backgroundColor: 'var(--bg-dark)' }}>
      {/* Sidebar Navigation */}
      <aside style={{ width: '240px', backgroundColor: 'var(--bg-sidebar)', borderRight: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
        <div style={{ padding: '30px 20px', marginBottom: '10px' }}>
          <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600' }}>
            <span style={{ color: 'var(--accent-blue)' }}>✦</span> FintechOS
          </h2>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', flex: 1, padding: '0 15px' }}>
            {menuItems.map(item => (
                <button 
                    key={item.id}
                    onClick={() => {
                        if (item.id === 'logout') {
                            setUser(null);
                            setAccounts([]);
                            setSelectedAccountId(null);
                            setAuthView('login');
                        } else {
                            setActiveTab(item.id);
                        }
                    }} 
                    style={{ 
                        textAlign: 'left', 
                        padding: '12px 16px', 
                        borderRadius: '8px', 
                        border: 'none', 
                        cursor: 'pointer', 
                        backgroundColor: activeTab === item.id ? 'var(--accent-hover)' : 'transparent', 
                        color: activeTab === item.id ? 'var(--text-main)' : 'var(--text-muted)', 
                        fontWeight: activeTab === item.id ? '600' : '500', 
                        transition: 'all 0.2s', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '12px',
                        fontSize: '15px'
                    }}
                >
                    {item.label}
                </button>
            ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        
        {/* Top Header Bar */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', borderBottom: '1px solid var(--border-light)', backgroundColor: 'rgba(11, 15, 42, 0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 5 }}>
          
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            {/* Account Switcher */}
            <span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: '500', textTransform: 'uppercase' }}>Workspace</span>
            <select value={selectedAccountId || ''} onChange={(e) => setSelectedAccountId(e.target.value)} className="select-dark" style={{ border: '1px solid var(--border-light)', backgroundColor: 'var(--card-dark)', fontSize: '13px', fontWeight: 'bold' }}>
                {accounts.map(acc => (
                    <option key={acc.account_id} value={acc.account_id}>
                        {acc.account_type === 'BUSINESS' ? '🏢' : '👤'} {acc.account_name}
                    </option>
                ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date Filter</span>
            <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="select-dark" style={{ border: '1px solid var(--border-light)', backgroundColor: 'var(--card-dark)', fontSize: '13px' }}>
                <option value="all">All Time</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('default', { month: 'long' })}</option>
                ))}
            </select>
            <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="select-dark" style={{ border: '1px solid var(--border-light)', backgroundColor: 'var(--card-dark)', fontSize: '13px' }}>
                <option value="all">All Time</option>
                {[2024, 2025, 2026, 2027].map(y => (
                    <option key={y} value={y}>{y}</option>
                ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }}>{user.username.toUpperCase()}</div>
              <div style={{ fontSize: '11px', color: 'var(--accent-purple)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>{currentAccount.account_type} PRO</div>
            </div>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--grad-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold', color: 'white', boxShadow: '0 0 10px rgba(0, 198, 255, 0.4)' }}>
              {user.username.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Persistent Budget Alert Banner */}
        {persistentAlert && (
            <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ padding: '10px 20px', borderRadius: '12px', backgroundColor: 'rgba(255, 0, 0, 0.15)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 0, 0, 0.3)', color: '#ff4d4d', fontWeight: '600', fontSize: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span>🚨 {persistentAlert}</span>
                </div>
            </div>
        )}

        {/* Dynamic Alert Banner based on backend events */}
        {!persistentAlert && alerts.length > 0 && (
            <div style={{ position: 'absolute', top: '70px', right: '30px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ padding: '10px 15px', borderRadius: '8px', backgroundColor: alerts[0].alert_type === 'EXCEEDED' ? 'var(--accent-red)' : '#FFD700', color: alerts[0].alert_type === 'EXCEEDED' ? 'white' : 'black', fontWeight: '500', fontSize: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <span>{alerts[0].message}</span>
                    <button onClick={async () => { await fetch('http://localhost:8000/api/mark-alerts-read/', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({account_id: selectedAccountId})}); loadAlerts(); }} style={{background: 'transparent', border: 'none', color: 'inherit', fontWeight: 'bold', cursor: 'pointer', opacity: 0.7}}>✕</button>
                </div>
            </div>
        )}

        {/* Popup for Exceeded */}
        {popupAlert && (
            <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, backgroundColor: 'var(--accent-red)', color: 'white', padding: '15px 30px', borderRadius: '12px', fontWeight: 'bold', boxShadow: '0 10px 30px rgba(255, 77, 157, 0.4)', animation: 'fadeIn 0.3s ease-out' }}>
                🚨 {popupAlert}
            </div>
        )}

        {/* Tab Content */}
        <div style={{ padding: '20px 30px 30px 30px' }}>
          {activeTab === 'dashboard' && <Dashboard refreshTrigger={refreshCount} selectedMonth={selectedMonth} selectedYear={selectedYear} alerts={alerts} accountId={selectedAccountId} />}
          {activeTab === 'analytics' && <Analytics accountId={selectedAccountId} selectedMonth={selectedMonth} selectedYear={selectedYear} />}
          {activeTab === 'alerts' && <AlertsPage accountId={selectedAccountId} />}

          {activeTab === 'transaction_management' && (
              <TransactionManagement onDataAdded={handleDataAdded} selectedMonth={selectedMonth} selectedYear={selectedYear} accountId={selectedAccountId} />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
