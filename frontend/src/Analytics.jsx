import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

function Analytics({ accountId, selectedMonth, selectedYear }) {
  const [summary, setSummary] = useState({ total_income: 0, total_expense: 0, monthly_budget: 0, predicted_expense: 0 });
  const [spending, setSpending] = useState([]);
  const [trend, setTrend] = useState([]);
  const [error, setError] = useState('');

  const CATEGORY_COLORS = {
    'Bills': '#00C6FF',
    'Shopping': '#3A86FF',
    'Food': '#FF4D9D',
    'Transport': '#7B61FF',
    'Entertainment': '#00E0FF',
    'Health': '#FF9F1C',
    'Education': '#2EC4B6'
  };

  const getCategoryColor = (name) => CATEGORY_COLORS[name] || '#8884d8';
  const getCategoryGradient = (name) => {
    const mapping = {
      'Bills': 'gradBills',
      'Shopping': 'gradShopping',
      'Food': 'gradFood',
      'Transport': 'gradTransport',
      'Entertainment': 'gradEntertainment',
      'Health': 'gradHealth',
      'Education': 'gradEducation'
    };
    return `url(#${mapping[name] || 'gradBlue'})`;
  };

  // Neon Gradient Definitions for SVG
  const NeonGradients = () => (
    <svg width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="gradBills" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00C6FF" /><stop offset="100%" stopColor="#0072FF" /></linearGradient>
        <linearGradient id="gradShopping" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3A86FF" /><stop offset="100%" stopColor="#2A2F6A" /></linearGradient>
        <linearGradient id="gradFood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF4D9D" /><stop offset="100%" stopColor="#EA50FE" /></linearGradient>
        <linearGradient id="gradTransport" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7B61FF" /><stop offset="100%" stopColor="#00C6FF" /></linearGradient>
        <linearGradient id="gradEntertainment" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00E0FF" /><stop offset="100%" stopColor="#0072FF" /></linearGradient>
        <linearGradient id="gradHealth" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF9F1C" /><stop offset="100%" stopColor="#FF4D9D" /></linearGradient>
        <linearGradient id="gradEducation" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2EC4B6" /><stop offset="100%" stopColor="#00C6FF" /></linearGradient>

        <linearGradient id="gradPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EA50FE" /><stop offset="100%" stopColor="#7B61FF" /></linearGradient>
        <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00C6FF" /><stop offset="100%" stopColor="#0072FF" /></linearGradient>
        <linearGradient id="gradPurple" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7B61FF" /><stop offset="100%" stopColor="#00C6FF" /></linearGradient>
      </defs>
    </svg>
  );

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      if (!accountId) return;
      try {
        const summaryRes = await fetch(`http://localhost:8000/api/dashboard-summary/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`);
        const summaryData = await summaryRes.json();
        if (summaryData.status !== 'error') setSummary(summaryData);

        const categoryRes = await fetch(`http://localhost:8000/api/category-spending/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`);
        const categoryData = await categoryRes.json();
        if (categoryData.status !== 'error') setSpending(categoryData.spending.map(item => ({ name: item.name, value: parseFloat(item.value) })));

        const trendRes = await fetch(`http://localhost:8000/api/spending-trend/?account_id=${accountId}&year=${selectedYear}`);
        const trendData = await trendRes.json();
        if (trendData.status !== 'error') {
          const formattedTrend = trendData.trend.map(t => ({
            month: new Date(0, t.month - 1).toLocaleString('default', { month: 'short' }),
            total: t.total
          }));
          setTrend(formattedTrend);
        }
      } catch (err) {
        setError('Failed to fetch analytics data.');
      }
    };
    fetchAnalyticsData();
  }, [selectedMonth, selectedYear, accountId]);

  const cardStyle = { flex: 1, minWidth: '200px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' };
  const titleStyle = { fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600', marginBottom: '8px' };
  const amountStyle = { fontSize: '28px', fontWeight: '700', fontFamily: 'var(--font-number)', color: 'var(--text-main)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <NeonGradients />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'var(--text-main)', margin: 0 }}>Analytics Terminal</h2>
      </div>

      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
        <div className="glass-card" style={cardStyle}>
          <span style={titleStyle}>Capital Inflow</span>
          <span style={amountStyle} className="neon-glow-blue">₹{summary.total_income}</span>
        </div>
        <div className="glass-card" style={cardStyle}>
          <span style={titleStyle}>Operational Burn</span>
          <span style={amountStyle} className="neon-glow-pink">₹{summary.total_expense}</span>
        </div>
        <div className="glass-card" style={cardStyle}>
          <span style={titleStyle}>Budget Utilization</span>
          <span style={{ ...amountStyle, color: summary.total_expense > summary.budget ? 'var(--accent-pink)' : 'var(--accent-blue)' }}>
            {((summary.total_expense / (summary.budget || 1)) * 100).toFixed(1)}%
          </span>
        </div>
        <div className="glass-card" style={cardStyle}>
          <span style={titleStyle}>Predictive Liability</span>
          <span style={amountStyle} className="neon-glow-purple">₹{summary.predicted_expense.toFixed(0)}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '20px' }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <span style={{ ...titleStyle, display: 'block', marginBottom: '15px' }}>Sector Allocation</span>
          {spending.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={spending}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  dataKey="value"
                  stroke="none"
                  paddingAngle={0}
                  cornerRadius={0}
                >
                  {spending.map((entry, index) => <Cell key={`cell-${index}`} fill={getCategoryGradient(entry.name)} />)}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`₹${value}`, name]}
                  contentStyle={{
                    backgroundColor: 'rgba(235, 235, 239, 0.9)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    color: '#fff'
                  }}
                />

              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>No data available.</p>}
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <span style={{ ...titleStyle, display: 'block', marginBottom: '15px' }}>Temporal Spend Analysis ({selectedYear})</span>
          {trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={trend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ backgroundColor: 'var(--card-dark)', borderColor: 'var(--border-light)' }} />
                <Bar dataKey="total" fill="#7B61FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>No data available.</p>}
        </div>
      </div>
    </div>
  );
}

export default Analytics;
