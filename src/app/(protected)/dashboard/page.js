'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBanking } from '@/hooks/useBanking';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, subDays, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import styles from './dashboard.module.css';
import {
    Download, ArrowRightLeft, TrendingUp, TrendingDown, Clock,
    Activity, FileText, Plus, Minus, CreditCard, ChevronRight, Check
} from 'lucide-react';

function formatINR(n) {
    return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function QuickActionModal({ type, account, onClose, onSubmit }) {
    const [amount, setAmount] = useState('');
    const [desc, setDesc] = useState('');
    const [loading, setLoading] = useState(false);

    const isDeposit = type === 'deposit';
    const title = isDeposit ? 'Deposit Money' : 'Withdraw Money';
    const btnColor = isDeposit ? 'success' : 'primary';
    const BtnIcon = Check;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!amount || isNaN(amount) || Number(amount) <= 0) { toast.error('Enter a valid amount'); return; }
        setLoading(true);
        try { await onSubmit(Number(amount), desc || undefined); onClose(); }
        catch (err) { toast.error(err.message); }
        finally { setLoading(false); }
    };

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
                <div className="modal-header">
                    <h3 className="modal-title">{title}</h3>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">Selected Account</label>
                            <div style={{ padding: '12px 16px', background: 'var(--gray-50)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)', textTransform: 'uppercase', marginBottom: 4, fontWeight: 600 }}>{account.type}</div>
                                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>{account.maskedNumber}</span>
                                    <span style={{ color: 'var(--primary)' }}>Avl: {formatINR(account.balance)}</span>
                                </div>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Amount (₹)</label>
                            <div className="input-group">
                                <span className="input-prefix" style={{ fontWeight: 600, color: 'var(--text-main)' }}>₹</span>
                                <input type="number" className="form-input has-prefix" placeholder="0.00" min="1" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} autoFocus />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Remarks / Note (Optional)</label>
                            <input type="text" className="form-input" placeholder="e.g. Salary, Rent, etc." value={desc} onChange={e => setDesc(e.target.value)} />
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
                        <button type="submit" className={`btn btn-${btnColor}`} disabled={loading}>
                            {loading ? <><span className="spinner" /> Processing...</> : <><BtnIcon size={18} /> Confirm {isDeposit ? 'Deposit' : 'Withdrawal'}</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    const { user } = useAuth();
    const { accounts, transactions, deposit, withdraw } = useBanking(user?.id);
    const [modal, setModal] = useState(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    const primary = accounts[0];
    const recent = transactions.slice(0, 8);

    const chartData = Array.from({ length: 7 }, (_, i) => {
        const d = subDays(new Date(), 6 - i);
        const dayStr = format(d, 'yyyy-MM-dd');
        const credits = transactions.filter(t => t.date?.startsWith(dayStr) && t.type === 'CREDIT' && t.status === 'SUCCESS').reduce((s, t) => s + t.amount, 0);
        const debits = transactions.filter(t => t.date?.startsWith(dayStr) && t.type === 'DEBIT' && t.status === 'SUCCESS').reduce((s, t) => s + t.amount, 0);
        return { day: format(d, 'EEE'), credits, debits };
    });

    const catMap = {};
    transactions.filter(t => t.type === 'DEBIT' && t.status === 'SUCCESS').forEach(t => {
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    const catData = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, value]) => ({ name, value: Math.round(value) }));

    const totalCredit = transactions.filter(t => t.type === 'CREDIT' && t.status === 'SUCCESS').reduce((s, t) => s + t.amount, 0);
    const totalDebit = transactions.filter(t => t.type === 'DEBIT' && t.status === 'SUCCESS').reduce((s, t) => s + t.amount, 0);
    const pending = transactions.filter(t => t.status === 'PENDING').length;

    const handleAction = async (amount, desc) => {
        if (modal.type === 'deposit') { const r = deposit(modal.accountId, amount, desc); toast.success(`₹${amount.toLocaleString('en-IN')} deposited!`); return r; }
        if (modal.type === 'withdraw') { const r = withdraw(modal.accountId, amount, desc); toast.success(`₹${amount.toLocaleString('en-IN')} withdrawn!`); return r; }
    };

    if (!mounted || !primary) return <div style={{ padding: 60, display: 'flex', justifyContent: 'center' }}><span className="spinner dark" style={{ width: 32, height: 32 }} /></div>;

    return (
        <div className="animate-fade-in-up">
            <div className={styles.pageHead} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
                <div>
                    <h1 className="page-title">Personal Dashboard</h1>
                    <p className="page-subtitle">Welcome back, {user?.fullName?.split(' ')[0]} — {format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                    <button className="btn btn-outline" onClick={() => window.location.href = '/transactions'}>
                        <FileText size={18} /> Statements
                    </button>
                    <button className="btn btn-primary" onClick={() => window.location.href = '/transfer'}>
                        <ArrowRightLeft size={18} /> Pay &amp; Transfer
                    </button>
                </div>
            </div>

            <div className={`grid grid-2 ${styles.accountGrid}`} style={{ marginBottom: 32 }}>
                {accounts.map(acct => (
                    <div key={acct.id} className="card account-card" style={{ padding: 0 }}>
                        <div style={{ padding: '32px 32px 24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
                                <div>
                                    <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{acct.type} Account</div>
                                    <div style={{ fontSize: '1.1rem', color: 'white', fontWeight: 400, letterSpacing: '0.05em', fontFamily: 'monospace' }}>{acct.maskedNumber}</div>
                                </div>
                                <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '4px', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    {acct.status}
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', marginBottom: 4 }}>Available Balance</div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 300, color: 'white', letterSpacing: '-0.02em', lineHeight: 1 }}>
                                    {formatINR(acct.balance)}
                                </div>
                            </div>
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.1)', padding: '16px 32px', display: 'flex', gap: 16, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <button className="btn btn-sm" style={{ background: 'white', color: 'var(--primary)', border: 'none', flex: 1 }} onClick={() => setModal({ type: 'deposit', accountId: acct.id })}>
                                <Plus size={16} /> Deposit
                            </button>
                            <button className="btn btn-sm" style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: 'white', flex: 1 }} onClick={() => setModal({ type: 'withdraw', accountId: acct.id })}>
                                <Minus size={16} /> Withdraw
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-4 stagger" style={{ marginBottom: 32 }}>
                {[
                    { icon: TrendingUp, label: 'Credit Flow (30d)', value: formatINR(totalCredit), bg: 'var(--success-bg)', color: 'var(--success)' },
                    { icon: TrendingDown, label: 'Debit Flow (30d)', value: formatINR(totalDebit), bg: 'var(--danger-bg)', color: 'var(--danger)' },
                    { icon: Clock, label: 'Pending Clearances', value: pending, bg: 'var(--warning-bg)', color: 'var(--warning)' },
                    { icon: Activity, label: 'Total Transactions', value: transactions.length, bg: 'var(--info-bg)', color: 'var(--info)' },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                            <s.icon size={24} strokeWidth={2} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div className="stat-label">{s.label}</div>
                            <div className="stat-value">{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-2" style={{ marginBottom: 32, alignItems: 'start' }}>
                <div className="card">
                    <div className="card-header">
                        <div className="card-title" style={{ margin: 0 }}>Cash Flow Trend</div>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                        <AreaChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" vertical={false} />
                            <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--text-sub)' }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} dy={10} />
                            <YAxis tick={{ fontSize: 12, fill: 'var(--text-sub)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`} dx={-10} />
                            <Tooltip formatter={(v, n) => [formatINR(v), n === 'credits' ? 'Credits' : 'Debits']} contentStyle={{ fontSize: '0.9rem', borderRadius: 4, border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }} cursor={{ stroke: 'var(--gray-300)', strokeWidth: 1 }} />
                            <Area type="monotone" dataKey="credits" stroke="var(--success)" fill="var(--success-bg)" strokeWidth={2} dot={false} />
                            <Area type="monotone" dataKey="debits" stroke="var(--danger)" fill="var(--danger-bg)" strokeWidth={2} dot={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="card">
                    <div className="card-header">
                        <div className="card-title" style={{ margin: 0 }}>Top Spending Categories</div>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={catData} margin={{ top: 0, right: 16, bottom: 0, left: 0 }} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" horizontal={false} />
                            <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text-sub)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                            <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-main)', fontWeight: 600 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} width={100} />
                            <Tooltip formatter={(v) => [formatINR(v), 'Expense']} contentStyle={{ fontSize: '0.9rem', borderRadius: 4, border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }} cursor={{ fill: 'var(--gray-50)' }} />
                            <Bar dataKey="value" fill="var(--primary)" maxBarSize={32} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="card-header" style={{ padding: '24px 32px', margin: 0, borderBottom: '1px solid var(--border)' }}>
                    <div className="card-title" style={{ margin: 0 }}>Recent Activity</div>
                    <a href="/transactions" className="btn btn-ghost btn-sm">
                        View Statement <ChevronRight size={16} />
                    </a>
                </div>
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th style={{ paddingLeft: 32 }}>Description</th>
                                <th>Category</th>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right', paddingRight: 32 }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recent.map(t => (
                                <tr key={t.id}>
                                    <td style={{ paddingLeft: 32 }}>
                                        <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>{t.merchant}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ref: {t.id}</div>
                                    </td>
                                    <td>{t.category}</td>
                                    <td>{t.date?.slice(0, 10)}</td>
                                    <td>{t.mode}</td>
                                    <td>
                                        <span className={`badge ${t.status === 'SUCCESS' ? 'badge-success' : t.status === 'PENDING' ? 'badge-warning' : 'badge-danger'}`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'right', paddingRight: 32, fontWeight: 600, fontSize: '1.05rem', color: t.type === 'CREDIT' ? 'var(--success)' : 'var(--text-main)' }}>
                                        {t.type === 'CREDIT' ? '+' : '−'}{formatINR(t.amount)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {modal && (
                <QuickActionModal
                    type={modal.type}
                    account={accounts.find(a => a.id === modal.accountId)}
                    onClose={() => setModal(null)}
                    onSubmit={handleAction}
                />
            )}
        </div>
    );
}
