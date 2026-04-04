import React, { useState, useEffect } from 'react';
import { 
    PieChart, Pie, Cell, Tooltip, 
    BarChart, Bar, 
    LineChart, Line, 
    AreaChart, Area,
    XAxis, YAxis, ResponsiveContainer 
} from 'recharts';

function Dashboard({ refreshTrigger, selectedMonth, selectedYear, accountId }) {
  const [summary, setSummary] = useState(null);
  const [taxInfo, setTaxInfo] = useState(null);
  const [categorySpending, setCategorySpending] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [incExpTrend, setIncExpTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const COLORS = ['#00D0FF', '#1A4FDE', '#E52E9B', '#8F3FE8', '#D32A85', '#24A19C'];

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!accountId) return;
      setLoading(true);
      setError('');
      try {
        const catRes = await fetch(`http://localhost:8000/api/category-spending/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`);
        const catData = await catRes.json();
        if (catData.spending) setCategorySpending(catData.spending.map(item => ({ name: item.name, value: parseFloat(item.value) })));

        const trendRes = await fetch(`http://localhost:8000/api/spending-trend/?account_id=${accountId}&year=${selectedYear}`);
        const trendData = await trendRes.json();
        if (trendData.trend) setMonthlyTrend(trendData.trend.map(t => ({ month: new Date(0, t.month - 1).toLocaleString('default', { month: 'short' }), total: t.total, predicted: t.total + (t.total * 0.1) })));

        const ieRes = await fetch(`http://localhost:8000/api/income-expense-trend/?account_id=${accountId}`);
        const ieData = await ieRes.json();
        if (ieData.trend) setIncExpTrend(ieData.trend);

        const [basicRes, advRes, taxRes] = await Promise.all([
          fetch(`http://localhost:8000/api/dashboard-summary/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`),
          fetch(`http://localhost:8000/api/advanced-analytics/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`),
          fetch(`http://localhost:8000/api/tax-info/?account_id=${accountId}&month=${selectedMonth}&year=${selectedYear}`)
        ]);

        const basicData = await basicRes.json();
        const advData = await advRes.json();
        const taxData = await taxRes.json();

        if (advData.status === 'success') {
            setSummary({ ...basicData, ...advData.data });
        } else {
            setError(advData.message || 'Failure loading data.');
        }

        if (taxData.status === 'success') {
            setTaxInfo(taxData);
        }

      } catch (err) {
        setError('Failed to connect to backend engine.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [refreshTrigger, selectedMonth, selectedYear, accountId]);

  if (loading && !summary) return <div style={{ color: 'var(--text-main)', padding: '20px' }}>Loading Analytical Engines...</div>;
  if (error) return <div style={{ color: 'var(--accent-red)', padding: '20px' }}>System Error: {error}</div>;
  if (!summary) return null;

  // KPIs
  const taxDue = taxInfo ? taxInfo.tax_due : 0;
  const savings = summary.total_income - summary.total_expense - taxDue;
  const isAllTime = selectedMonth === 'all';
  const budgetUsagePercent = summary.monthly_budget > 0 ? Math.min((summary.total_expense / summary.monthly_budget) * 100, 100).toFixed(1) : 0;
  const isBudgetExceeded = summary.total_expense > summary.monthly_budget && summary.monthly_budget > 0;
  
  const healthColor = summary.health_score > 70 ? 'var(--accent-green)' : summary.health_score > 40 ? 'var(--accent-purple)' : 'var(--accent-red)';
  const dummySparkData = Array.from({length: 10}, () => ({ v: Math.floor(Math.random() * 10) + 2 }));
  const gaugeData = [
    { name: 'Used', value: Math.min(summary.total_expense, summary.monthly_budget || 1) },
    { name: 'Remaining', value: Math.max((summary.monthly_budget || 1) - summary.total_expense, 0) }
  ];
  const gaugeColors = ['var(--accent-red)', 'rgba(255,255,255,0.05)'];

  const cardStyle = { padding: '15px', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' };
  const titleStyle = { fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px', zIndex: 2 };
  const valStyle = { fontSize: '24px', fontWeight: '700', zIndex: 2 };
  
  const heatmapMax = summary.daily_spending ? Math.max(...summary.daily_spending.map(d => d.amount)) : 0;

  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius * 1.15;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    if (percent < 0.05) return null;
    return (
      <text x={x} y={y} fill="#fff" fontSize={10} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">{name} {(percent * 100).toFixed(0)}%</text>
    );
  };

  return (
    <div style={{ height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column', gap: '15px', overflowY: 'auto' }}>
      
      {/* ROW 1: Massive 7-Col KPI Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '15px', height: '110px', flexShrink: 0 }}>
        
        <div className="glass-card" style={cardStyle}>
            <span style={titleStyle}>Total Income</span>
            <span style={{ ...valStyle, color: 'var(--accent-green)' }}>₹{summary.total_income}</span>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40px', opacity: 0.2, zIndex: 1 }}>
                <ResponsiveContainer width="100%" height="100%"><BarChart data={dummySparkData}><Bar dataKey="v" fill="var(--accent-green)" /></BarChart></ResponsiveContainer>
            </div>
        </div>

        <div className="glass-card" style={cardStyle}>
            <span style={titleStyle}>Total Expense</span>
            <span style={{ ...valStyle, color: 'var(--accent-red)' }}>₹{summary.total_expense.toFixed(0)}</span>
            <div style={{ position: 'absolute', bottom: 0, left: '-5px', right: 0, height: '40px', opacity: 0.3, zIndex: 1 }}>
                <ResponsiveContainer width="100%" height="100%"><LineChart data={summary.daily_spending}><Line type="monotone" dataKey="amount" stroke="var(--accent-red)" strokeWidth={2} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer>
            </div>
        </div>

        <div className="glass-card" style={cardStyle}>
            <span style={{...titleStyle, color: 'var(--accent-red)'}}>Tax Liability</span>
            <span style={{ ...valStyle, color: 'var(--accent-red)' }}>₹{taxDue.toFixed(0)}</span>
            <div style={{ width: '100%', height: '4px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '2px', marginTop: 'auto', zIndex: 2 }}>
                <div style={{ height: '100%', backgroundColor: taxDue > 0 ? 'var(--accent-red)' : 'var(--accent-green)', borderRadius: '2px', width: `100%` }}></div>
            </div>
        </div>

        <div className="glass-card" style={cardStyle}>
            <span style={{...titleStyle, color: 'var(--accent-cyan)'}}>Net Savings</span>
            <span style={{ ...valStyle, color: savings >= 0 ? 'var(--accent-cyan)' : 'var(--accent-red)' }}>₹{savings.toFixed(0)}</span>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40px', opacity: 0.2, zIndex: 1 }}>
                <ResponsiveContainer width="100%" height="100%"><BarChart data={dummySparkData}><Bar dataKey="v" fill="var(--accent-cyan)" /></BarChart></ResponsiveContainer>
            </div>
        </div>

        <div className="glass-card" style={cardStyle}>
            <span style={titleStyle}>{isAllTime ? 'Total Budget Limits' : 'Monthly Budget'}</span>
            <span style={{ ...valStyle, color: 'var(--text-main)' }}>₹{summary.monthly_budget}</span>
            <div style={{ width: '100%', height: '4px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '2px', marginTop: 'auto', zIndex: 2 }}>
                <div style={{ height: '100%', backgroundColor: 'var(--text-main)', borderRadius: '2px', width: `${budgetUsagePercent}%` }}></div>
            </div>
        </div>

        <div className="glass-card" style={{ ...cardStyle, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={titleStyle}>Budget Status</span>
                <span style={{ ...valStyle, fontSize: '18px', color: isBudgetExceeded ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                    {isBudgetExceeded ? 'EXCEEDED' : `₹${summary.remaining_budget} Rem`}
                </span>
            </div>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: isBudgetExceeded ? 'var(--accent-red)' : 'var(--accent-green)', boxShadow: `0 0 15px ${isBudgetExceeded ? 'var(--accent-red)' : 'var(--accent-green)'}` }}></div>
        </div>

        <div className="glass-card" style={cardStyle}>
            <span style={titleStyle}>AI Prediction</span>
            <span style={{ ...valStyle, color: 'var(--accent-purple)' }}>{isAllTime ? 'N/A' : `₹${summary.predicted_expense.toFixed(0)}`}</span>
            {!isAllTime && (
                <div style={{ position: 'absolute', bottom: 0, left: '-5px', right: 0, height: '40px', opacity: 0.3, zIndex: 1 }}>
                    <ResponsiveContainer width="100%" height="100%"><LineChart data={dummySparkData}><Line type="monotone" dataKey="v" stroke="var(--accent-purple)" strokeWidth={2} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer>
                </div>
            )}
        </div>
      </div>

      {/* ROW 2: Core Quad Matrix containing Area Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', flex: '1 1 0', minHeight: '200px' }}>
        
        <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column' }}>
            <span style={{ ...titleStyle, marginBottom: '0' }}>Category Breakdown</span>
            <div style={{ flex: 1, minHeight: 0, marginTop: '-10px' }}>
                {categorySpending.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie data={categorySpending} cx="50%" cy="50%" innerRadius="40%" outerRadius="65%" paddingAngle={0} dataKey="value" stroke="none" label={renderLabel} labelLine={false}>
                        {categorySpending.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg-dark)', borderColor: 'var(--border-light)', fontSize: '11px' }} formatter={(val) => `₹${val}`} />
                    </PieChart>
                </ResponsiveContainer>
                ) : <span style={{ color: 'var(--text-muted)', fontSize: '11px', padding: '10px' }}>No Data</span>}
            </div>
        </div>

        <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column' }}>
            <span style={{ ...titleStyle, marginBottom: '5px' }}>Income vs Expense</span>
            <div style={{ flex: 1, minHeight: 0 }}>
                {incExpTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={incExpTrend} margin={{ top: 0, right: 0, left: -20, bottom: -10 }}>
                        <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={9} tickLine={false} axisLine={false} />
                        <YAxis stroke="var(--text-muted)" fontSize={9} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: 'var(--bg-dark)', borderColor: 'var(--border-light)', fontSize: '11px' }} />
                        <Area type="monotone" dataKey="income" stroke="var(--accent-green)" fill="var(--accent-green)" fillOpacity={0.2} />
                        <Area type="monotone" dataKey="expense" stroke="var(--accent-red)" fill="var(--accent-red)" fillOpacity={0.4} />
                    </AreaChart>
                </ResponsiveContainer>
                ) : <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>No Data</span>}
            </div>
        </div>

        <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column' }}>
            <span style={{ ...titleStyle, marginBottom: '5px' }}>Monthly Spend Track</span>
            <div style={{ flex: 1, minHeight: 0 }}>
                {monthlyTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyTrend} margin={{ top: 0, right: 0, left: -20, bottom: -10 }}>
                        <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={9} tickLine={false} axisLine={false} />
                        <YAxis stroke="var(--text-muted)" fontSize={9} tickLine={false} axisLine={false} />
                        <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: 'var(--bg-dark)', borderColor: 'var(--border-light)', fontSize: '11px' }} />
                        <Bar dataKey="total" fill="var(--accent-blue)" radius={[2, 2, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
                ) : <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>No Data</span>}
            </div>
        </div>

        <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span style={{ ...titleStyle, width: '100%', marginBottom: '5px' }}>Budget Progress Gauge</span>
            <div style={{ width: '100%', flex: 1, position: 'relative', marginTop: '-10px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={gaugeData} cx="50%" cy="85%" startAngle={180} endAngle={0} innerRadius="70%" outerRadius="100%" dataKey="value" stroke="none" >
                            {gaugeData.map((entry, index) => <Cell key={`cell-${index}`} fill={gaugeColors[index % gaugeColors.length]} />)}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', bottom: '0px', left: '0', right: '0', textAlign: 'center' }}>
                    <span style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--text-main)' }}>{budgetUsagePercent}%</span>
                </div>
            </div>
        </div>

      </div>

      {/* ROW 3: Deep Arrays & Tables */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '15px', flex: '1.2 1 0', minHeight: '220px' }}>
        
        {/* Dense Table */}
        <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <span style={{ ...titleStyle, marginBottom: '12px' }}>Top Outliers Registry</span>
            <div style={{ flex: 1, overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
                    <thead>
                        <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                            <th style={{ padding: '6px 0' }}>Date</th>
                            <th style={{ padding: '6px 0' }}>Category</th>
                            <th style={{ padding: '6px 0' }}>Description</th>
                            <th style={{ padding: '6px 0', textAlign: 'right' }}>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {summary.top_5_expenses?.map((exp, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '8px 0', color: 'var(--text-main)' }}>{exp.date}</td>
                                <td style={{ padding: '8px 0', color: 'var(--accent-blue)' }}>{exp.category}</td>
                                <td style={{ padding: '8px 0', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px' }}>{exp.description || '-'}</td>
                                <td style={{ padding: '8px 0', color: 'var(--accent-red)', fontWeight: '600', textAlign: 'right' }}>₹{exp.amount}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Heatmap Matrix */}
        <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column' }}>
            <span style={{ ...titleStyle, marginBottom: '10px' }}>Daily Spending Density</span>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', alignContent: 'start' }}>
                {summary.daily_spending?.map(d => {
                    const intense = heatmapMax > 0 ? d.amount / heatmapMax : 0.05;
                    return (
                        <div key={d.day} title={`Day ${d.day}: ₹${d.amount}`} style={{ 
                            backgroundColor: intense > 0 ? 'var(--accent-red)' : 'rgba(255,255,255,0.05)', 
                            opacity: intense === 0 ? 1 : 0.3 + (intense * 0.7),
                            height: '22px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', color: 'white'
                        }}>{d.day}</div>
                    )
                })}
            </div>
        </div>

        {/* AI Insight Node */}
        <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column', backgroundColor: 'rgba(11, 25, 44, 0.4)' }}>
            <span style={{ ...titleStyle, marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                Financial Synthesis <div style={{width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-cyan)', boxShadow: '0 0 5px var(--accent-cyan)'}}></div>
            </span>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Financial Health</span>
                    <span style={{ color: healthColor, fontWeight: 'bold' }}>{summary.health_score.toFixed(0)}/100</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Average Daily</span>
                    <span style={{ color: 'var(--text-main)', fontWeight: 'bold' }}>₹{summary.average_daily_spending.toFixed(0)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Heaviest Liability</span>
                    <span style={{ color: 'var(--accent-red)', fontWeight: 'bold' }}>{summary.highest_category}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Total Entries</span>
                    <span style={{ color: 'var(--text-main)', fontWeight: 'bold' }}>{summary.num_transactions} Nodes</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Status Vector</span>
                    <span style={{ color: savings > 0 ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 'bold' }}>{savings > 0 ? 'LIQUID' : 'DEFICIT'}</span>
                </div>
            </div>
        </div>

      </div>

    </div>
  );
}

export default Dashboard;
