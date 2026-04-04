import React, { useState, useEffect } from 'react';

function AlertsPage({ accountId }) {
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        const fetchAlerts = async () => {
            if (!accountId) return;
            try {
                const res = await fetch(`http://localhost:8000/api/alerts-history?account_id=${accountId}`);
                const data = await res.json();
                if (data.alerts) setAlerts(data.alerts);
            } catch (err) {
                console.error("Failed to fetch alerts history", err);
            }
        };
        fetchAlerts();
    }, [accountId]);

    const thStyle = { padding: '10px 15px', color: 'var(--text-muted)', position: 'sticky', top: 0, backgroundColor: 'var(--card-dark)', zIndex: 1, borderBottom: '1px solid rgba(255,255,255,0.1)' };
    const tdStyle = { padding: '12px 15px', color: 'var(--text-main)' };
    const getZebra = (idx) => idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent';

    return (
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ color: 'var(--accent-pink)', margin: 0, fontSize: '24px' }}>System Alerts History</h2>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                        <tr>
                            <th style={thStyle}>Date & Time</th>
                            <th style={thStyle}>Alert Type</th>
                            <th style={thStyle}>Message</th>
                        </tr>
                    </thead>
                    <tbody>
                        {alerts.length > 0 ? alerts.map((a, idx) => (
                            <tr key={idx} style={{ backgroundColor: getZebra(idx), borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ ...tdStyle, color: 'var(--text-muted)' }}>{new Date(a.date).toLocaleString()}</td>
                                <td style={{ ...tdStyle, color: a.alert_type === 'EXCEEDED' ? 'var(--accent-red)' : '#FFD700', fontWeight: 'bold' }}>
                                    {a.alert_type}
                                </td>
                                <td style={tdStyle}>{a.message}</td>
                            </tr>
                        )) : (
                            <tr><td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No alerts found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AlertsPage;
