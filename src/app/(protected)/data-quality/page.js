'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBanking } from '@/hooks/useBanking';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { subDays, format } from 'date-fns';
import {
    CheckCircle2, Target, RefreshCw, Ruler,
    Wand2, CheckSquare, AlertTriangle, ArrowRight, Activity
} from 'lucide-react';

export default function DataQualityPage() {
    const { user } = useAuth();
    const { transactions } = useBanking(user?.id);
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);

    const total = transactions.length;
    const missingField = transactions.filter(t => !t.amount || !t.date || !t.merchant || !t.category).length;
    const duplicates = total - new Set(transactions.map(t => t.id)).size;
    const negatives = transactions.filter(t => t.amount < 0).length;
    const outliers = transactions.filter(t => t.amount > 1000000).length;
    const invalidIFSC = transactions.filter(t => t.mode === 'NEFT' && t.ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(t.ifsc)).length;
    const zeroes = transactions.filter(t => t.amount === 0).length;
    const totalIssues = missingField + duplicates + negatives + outliers + invalidIFSC + zeroes;

    const completeness = parseFloat(((1 - missingField / total) * 100).toFixed(1));
    const accuracy = parseFloat(((1 - (negatives + zeroes) / total) * 100).toFixed(1));
    const consistency = parseFloat(((1 - duplicates / total) * 100).toFixed(1));
    const validity = parseFloat(((1 - (outliers + invalidIFSC) / total) * 100).toFixed(1));
    const overall = parseFloat(((completeness + accuracy + consistency + validity) / 4).toFixed(1));

    const trendData = Array.from({ length: 30 }, (_, i) => {
        const d = subDays(new Date(), 29 - i);
        const dayStr = format(d, 'yyyy-MM-dd');
        const dayTxns = transactions.filter(t => t.date?.startsWith(dayStr));
        const issues = dayTxns.filter(t => !t.amount || t.amount < 0 || t.amount === 0).length;
        const score = dayTxns.length ? parseFloat(((1 - issues / dayTxns.length) * 100).toFixed(1)) : 98;
        return { day: format(d, 'MMM d'), score };
    });

    const issueData = [
        { name: 'Missing Fields', value: missingField, color: '#EF4444' },
        { name: 'Duplicates', value: duplicates, color: '#F59E0B' },
        { name: 'Zero Amount', value: zeroes, color: '#8B5CF6' },
        { name: 'Outliers', value: outliers, color: '#3B82F6' },
        { name: 'Invalid IFSC', value: invalidIFSC, color: '#EC4899' },
        { name: 'Negatives', value: negatives, color: '#10B981' },
    ].filter(d => d.value > 0);

    const KPI_CARDS = [
        { label: 'Completeness', value: completeness, desc: 'Fields present & non-null', color: 'var(--success)', bg: 'var(--success-bg)', Icon: CheckCircle2 },
        { label: 'Accuracy', value: accuracy, desc: 'Valid, non-zero amounts', color: 'var(--info)', bg: 'var(--info-bg)', Icon: Target },
        { label: 'Consistency', value: consistency, desc: 'No duplicate records', color: 'var(--warning)', bg: 'var(--warning-bg)', Icon: RefreshCw },
        { label: 'Validity', value: validity, desc: 'Within expected ranges', color: 'var(--primary)', bg: 'var(--primary-50)', Icon: Ruler },
    ];

    const ALERTS = [
        ...(duplicates > 0 ? [{ severity: 'HIGH', msg: `${duplicates} duplicate transaction IDs detected`, cat: 'Consistency' }] : []),
        ...(negatives > 0 ? [{ severity: 'HIGH', msg: `${negatives} transactions with negative amounts`, cat: 'Accuracy' }] : []),
        ...(zeroes > 0 ? [{ severity: 'MEDIUM', msg: `${zeroes} transactions with zero amount`, cat: 'Accuracy' }] : []),
        ...(outliers > 0 ? [{ severity: 'MEDIUM', msg: `${outliers} transactions with extremely high amounts (>₹10L)`, cat: 'Validity' }] : []),
        ...(missingField > 0 ? [{ severity: 'LOW', msg: `${missingField} records with missing required fields`, cat: 'Completeness' }] : []),
        ...(invalidIFSC > 0 ? [{ severity: 'LOW', msg: `${invalidIFSC} NEFT transactions with invalid IFSC format`, cat: 'Validity' }] : []),
        ...(!totalIssues ? [{ severity: 'OK', msg: 'No issues detected — dataset is clean!', cat: 'All' }] : []),
    ];

    if (!mounted) return null;

    return (
        <div className="animate-fade-in-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
                <div>
                    <h1 className="page-title">Data Quality Overview</h1>
                    <p className="page-subtitle">Real-time enterprise quality metrics computed from your {total} transactions</p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                    <a href="/data-cleaner" className="btn btn-ghost btn-sm" style={{ fontWeight: 600 }}>
                        <Wand2 size={16} /> Data Cleaner
                    </a>
                    <a href="/data-verifier" className="btn btn-primary btn-sm">
                        <CheckSquare size={16} /> Data Verifier
                    </a>
                </div>
            </div>

            <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-800) 100%)', color: 'white', marginBottom: 28, padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '32px 36px', display: 'flex', alignItems: 'center', gap: 40, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
                    <div style={{ minWidth: 200 }}>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, fontWeight: 600 }}>Overall Quality Score</div>
                        <div style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.02em' }}>{overall}<span style={{ fontSize: '2.5rem', opacity: 0.8 }}>%</span></div>
                        <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: overall >= 95 ? 'var(--success)' : overall >= 85 ? 'var(--warning)' : 'var(--danger)' }} />
                            {overall >= 95 ? 'Excellent Health' : overall >= 85 ? 'Good Health' : 'Needs Attention'} — {totalIssues} issue{totalIssues !== 1 ? 's' : ''} active
                        </div>
                    </div>
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, minWidth: 0, paddingLeft: 40, borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
                        {KPI_CARDS.map(k => (
                            <div key={k.label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius)', padding: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <div style={{ marginBottom: 16, color: 'rgba(255,255,255,0.8)' }}><k.Icon size={20} /></div>
                                <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{k.value}%</div>
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-4 stagger" style={{ marginBottom: 28 }}>
                {KPI_CARDS.map(k => (
                    <div key={k.label} className="card" style={{ padding: '24px 20px' }}>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius)', background: k.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: k.color }}><k.Icon size={22} strokeWidth={2.5} /></div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{k.label}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>{k.desc}</div>
                            </div>
                        </div>
                        <div style={{ fontSize: '2.2rem', fontWeight: 800, color: k.color, lineHeight: 1, marginBottom: 12, letterSpacing: '-0.02em' }}>{k.value}%</div>
                        <div className="progress-track" style={{ height: 6 }}>
                            <div className="progress-fill" style={{ width: `${k.value}%`, background: k.color }} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-2" style={{ marginBottom: 28 }}>
                <div className="card">
                    <div className="card-header" style={{ marginBottom: 24 }}>
                        <div>
                            <div className="card-title" style={{ margin: 0 }}>Quality Score Trend</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>30-day historical analysis</div>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                        <LineChart data={trendData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" vertical={false} />
                            <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} interval={6} dy={10} />
                            <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} unit="%" dx={-10} />
                            <Tooltip formatter={(v) => [`${v}%`, 'Quality Score']} contentStyle={{ fontSize: '0.8rem', borderRadius: 8, border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }} cursor={{ stroke: 'var(--gray-300)', strokeDasharray: '4 4' }} />
                            <Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: 'var(--primary)', strokeWidth: 0 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="card">
                    <div className="card-header" style={{ marginBottom: 24 }}>
                        <div>
                            <div className="card-title" style={{ margin: 0 }}>Issue Distribution</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Categorized breakdown of identified problems</div>
                        </div>
                    </div>
                    {issueData.length > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <ResponsiveContainer width="50%" height={240}>
                                <PieChart>
                                    <Pie data={issueData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} stroke="none">
                                        {issueData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                    </Pie>
                                    <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ fontSize: '0.8rem', borderRadius: 8, border: '1px solid var(--border)' }} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ flex: 1, paddingLeft: 16 }}>
                                {issueData.map(d => (
                                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color }} />
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-sub)', fontWeight: 500 }}>{d.name}</span>
                                        </div>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>{d.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state" style={{ height: 240 }}>
                            <div className="empty-state-icon" style={{ marginBottom: 16 }}><CheckCircle2 size={32} color="var(--success)" /></div>
                            <div className="empty-state-title">Dataset is pristine</div>
                            <div className="empty-state-desc">No quality issues identified in the current ledger</div>
                        </div>
                    )}
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="card-header" style={{ padding: '20px 24px', margin: 0, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <AlertTriangle size={18} color="var(--danger)" />
                        <h3 className="card-title" style={{ margin: 0 }}>System Alerts & Remediation</h3>
                    </div>
                </div>
                <div style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {ALERTS.map((a, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', borderRadius: 'var(--radius)', background: a.severity === 'HIGH' ? 'var(--danger-bg)' : a.severity === 'MEDIUM' ? 'var(--warning-bg)' : a.severity === 'LOW' ? 'var(--info-bg)' : 'var(--success-bg)', border: `1px solid ${a.severity === 'HIGH' ? 'var(--danger-border)' : a.severity === 'MEDIUM' ? 'var(--warning-border)' : a.severity === 'LOW' ? 'var(--info-border)' : 'var(--success-border)'}` }}>
                                <span className={`badge badge-${a.severity === 'HIGH' ? 'danger' : a.severity === 'MEDIUM' ? 'warning' : a.severity === 'LOW' ? 'info' : 'success'}`} style={{ width: 70, textAlign: 'center' }}>
                                    {a.severity}
                                </span>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}>{a.msg}</div>
                                </div>
                                <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>{a.cat}</span>
                                {a.severity !== 'OK' && (
                                    <a href="/data-cleaner" className="btn btn-sm" style={{ background: 'white', border: '1px solid var(--border)', color: 'var(--text-main)' }}>
                                        Remediate <ArrowRight size={14} />
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
