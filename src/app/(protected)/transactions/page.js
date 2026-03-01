'use client';
import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBanking } from '@/hooks/useBanking';
import { format } from 'date-fns';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import {
    Download, RefreshCw, ListFilter, TrendingUp, TrendingDown,
    Search as SearchIcon, ArrowUp, ArrowDown
} from 'lucide-react';

function formatINR(n) {
    return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const PAGE_SIZE = 20;
const CATEGORIES = ['All', 'Shopping', 'Food & Dining', 'Utilities', 'Salary', 'Transfer', 'ATM Withdrawal', 'UPI', 'Insurance', 'Investment', 'EMI', 'Travel', 'Medical', 'Subscription', 'Rent', 'Deposit'];
const MODES = ['All', 'UPI', 'NEFT', 'IMPS', 'RTGS', 'NACH', 'ATM', 'POS', 'Net Banking', 'Cash'];

export default function TransactionsPage() {
    const { user } = useAuth();
    const { transactions } = useBanking(user?.id);
    const [mounted, setMounted] = useState(false);
    const [search, setSearch] = useState('');
    const [type, setType] = useState('All');
    const [category, setCat] = useState('All');
    const [mode, setMode] = useState('All');
    const [status, setStatus] = useState('All');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [minAmt, setMinAmt] = useState('');
    const [maxAmt, setMaxAmt] = useState('');
    const [page, setPage] = useState(1);
    const [sort, setSort] = useState({ field: 'date', dir: 'desc' });

    useEffect(() => { setMounted(true); }, []);

    const filtered = useMemo(() => {
        let out = [...transactions];
        if (search) out = out.filter(t => t.merchant?.toLowerCase().includes(search.toLowerCase()) || t.id?.includes(search) || t.description?.toLowerCase().includes(search.toLowerCase()));
        if (type !== 'All') out = out.filter(t => t.type === type);
        if (category !== 'All') out = out.filter(t => t.category === category);
        if (mode !== 'All') out = out.filter(t => t.mode === mode);
        if (status !== 'All') out = out.filter(t => t.status === status);
        if (dateFrom) out = out.filter(t => t.date >= dateFrom);
        if (dateTo) out = out.filter(t => t.date <= dateTo + ' 23:59:59');
        if (minAmt) out = out.filter(t => t.amount >= parseFloat(minAmt));
        if (maxAmt) out = out.filter(t => t.amount <= parseFloat(maxAmt));

        out.sort((a, b) => {
            let av = a[sort.field], bv = b[sort.field];
            if (sort.field === 'amount') { av = Number(av); bv = Number(bv); }
            if (av < bv) return sort.dir === 'asc' ? -1 : 1;
            if (av > bv) return sort.dir === 'asc' ? 1 : -1;
            return 0;
        });
        return out;
    }, [transactions, search, type, category, mode, status, dateFrom, dateTo, minAmt, maxAmt, sort]);

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleSort = (f) => setSort(s => ({ field: f, dir: s.field === f && s.dir === 'desc' ? 'asc' : 'desc' }));

    const sortIcon = (f) => {
        if (sort.field !== f) return null;
        return sort.dir === 'asc' ? <ArrowUp size={14} style={{ display: 'inline', marginLeft: 4 }} /> : <ArrowDown size={14} style={{ display: 'inline', marginLeft: 4 }} />;
    };

    const exportCSV = () => {
        const csv = Papa.unparse(filtered.map(t => ({
            'Transaction ID': t.id, 'Date': t.date, 'Type': t.type,
            'Amount (₹)': t.amount, 'Balance (₹)': t.balance,
            'Category': t.category, 'Merchant': t.merchant, 'Mode': t.mode,
            'Status': t.status, 'Description': t.description, 'City': t.city,
        })));
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `NexaBank_Statement_${format(new Date(), 'yyyyMMdd')}.csv`;
        a.click(); URL.revokeObjectURL(url);
        toast.success(`Exported ${filtered.length} transactions`);
    };

    const resetFilters = () => { setSearch(''); setType('All'); setCat('All'); setMode('All'); setStatus('All'); setDateFrom(''); setDateTo(''); setMinAmt(''); setMaxAmt(''); setPage(1); };

    if (!mounted) return null;

    const totalCredit = filtered.filter(t => t.type === 'CREDIT' && t.status === 'SUCCESS').reduce((s, t) => s + t.amount, 0);
    const totalDebit = filtered.filter(t => t.type === 'DEBIT' && t.status === 'SUCCESS').reduce((s, t) => s + t.amount, 0);

    return (
        <div className="animate-fade-in-up">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32, gap: 16, flexWrap: 'wrap' }}>
                <div>
                    <h1 className="page-title">Statements</h1>
                    <p className="page-subtitle">Comprehensive account statement with advanced filtering</p>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                    <button className="btn btn-ghost" onClick={resetFilters}>
                        <RefreshCw size={18} /> Reset Filters
                    </button>
                    <button className="btn btn-primary" onClick={exportCSV}>
                        <Download size={18} /> Download Statement
                    </button>
                </div>
            </div>

            <div className="grid grid-3 stagger" style={{ marginBottom: 32 }}>
                {[
                    { label: 'Filtered Transactions', value: filtered.length, Icon: ListFilter, color: 'var(--info)' },
                    { label: 'Total Inflow (Credits)', value: formatINR(totalCredit), Icon: TrendingUp, color: 'var(--success)' },
                    { label: 'Total Outflow (Debits)', value: formatINR(totalDebit), Icon: TrendingDown, color: 'var(--danger)' },
                ].map((s, i) => (
                    <div key={i} className="card" style={{ padding: '24px', display: 'flex', gap: 16, alignItems: 'center' }}>
                        <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--gray-100)', color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <s.Icon size={24} />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>{s.label}</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 300, color: 'var(--text-main)' }}>{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card" style={{ marginBottom: 32, padding: '32px' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 400, color: 'var(--text-main)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ListFilter size={20} /> Advanced Filters
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 24, marginBottom: 24 }}>
                    <div className="form-group">
                        <label className="form-label">Search Keyword</label>
                        <div className="input-group">
                            <span className="input-prefix"><SearchIcon size={16} /></span>
                            <input className="form-input has-prefix" placeholder="Merchant, ID, Ref..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Transaction Type</label>
                        <select className="form-select" value={type} onChange={e => { setType(e.target.value); setPage(1); }}>
                            {['All', 'CREDIT', 'DEBIT'].map(v => <option key={v}>{v}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Category Classification</label>
                        <select className="form-select" value={category} onChange={e => { setCat(e.target.value); setPage(1); }}>
                            {CATEGORIES.map(v => <option key={v}>{v}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Payment Mode</label>
                        <select className="form-select" value={mode} onChange={e => { setMode(e.target.value); setPage(1); }}>
                            {MODES.map(v => <option key={v}>{v}</option>)}
                        </select>
                    </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr', gap: 24 }}>
                    <div className="form-group">
                        <label className="form-label">Approval Status</label>
                        <select className="form-select" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
                            {['All', 'SUCCESS', 'PENDING', 'FAILED'].map(v => <option key={v}>{v}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Start Date</label>
                        <input type="date" className="form-input" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">End Date</label>
                        <input type="date" className="form-input" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Min Flow (₹)</label>
                        <input type="number" className="form-input" placeholder="0.00" value={minAmt} onChange={e => { setMinAmt(e.target.value); setPage(1); }} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Max Flow (₹)</label>
                        <input type="number" className="form-input" placeholder="Any" value={maxAmt} onChange={e => { setMaxAmt(e.target.value); setPage(1); }} />
                    </div>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th style={{ cursor: 'pointer', paddingLeft: 32 }} onClick={() => handleSort('id')}>Ref ID{sortIcon('id')}</th>
                                <th>Entity / Description</th>
                                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('date')}>Timestamp{sortIcon('date')}</th>
                                <th>Category</th>
                                <th>Channel</th>
                                <th>Status</th>
                                <th style={{ cursor: 'pointer', textAlign: 'right' }} onClick={() => handleSort('amount')}>Amount{sortIcon('amount')}</th>
                                <th style={{ textAlign: 'right', paddingRight: 32 }}>Ending Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={8}>
                                        <div className="empty-state" style={{ padding: '60px 0', textAlign: 'center' }}>
                                            <div className="empty-state-icon" style={{ marginBottom: 16 }}><SearchIcon size={48} color="var(--gray-300)" style={{ margin: '0 auto' }} /></div>
                                            <div className="empty-state-title" style={{ fontSize: '1.25rem', fontWeight: 300 }}>No records matched your criteria</div>
                                            <div className="empty-state-desc" style={{ color: 'var(--text-sub)' }}>Try clearing filters or adjusting your search parameters</div>
                                            <button className="btn btn-outline" style={{ marginTop: 24 }} onClick={resetFilters}>Clear Filters</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginated.map(t => (
                                <tr key={t.id}>
                                    <td style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-muted)', paddingLeft: 32 }}>{t.id}</td>
                                    <td>
                                        <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>{t.merchant}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '250px' }}>{t.description}</div>
                                    </td>
                                    <td style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                                        <div style={{ fontWeight: 600 }}>{t.date?.slice(0, 10)}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>{t.date?.slice(11, 16).replace('T', ' ')}</div>
                                    </td>
                                    <td><span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>{t.category}</span></td>
                                    <td><span className="badge badge-info" style={{ fontSize: '0.75rem' }}>{t.mode}</span></td>
                                    <td>
                                        <span className={`badge ${t.status === 'SUCCESS' ? 'badge-success' : t.status === 'PENDING' ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.75rem' }}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'right', fontWeight: 600, fontSize: '1.05rem', color: t.type === 'CREDIT' ? 'var(--success)' : 'var(--text-main)' }}>
                                        {t.type === 'CREDIT' ? '+' : '−'}{formatINR(t.amount)}
                                    </td>
                                    <td style={{ textAlign: 'right', fontSize: '0.95rem', color: 'var(--text-sub)', paddingRight: 32 }}>{formatINR(t.balance)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {totalPages > 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 32px', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-sub)' }}>
                            Displaying {((page - 1) * PAGE_SIZE) + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} entries
                        </span>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(1)}>First</button>
                            <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                                return p <= totalPages ? (
                                    <button key={p} className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setPage(p)}>{p}</button>
                                ) : null;
                            })}
                            <button className="btn btn-ghost btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
                            <button className="btn btn-ghost btn-sm" disabled={page === totalPages} onClick={() => setPage(totalPages)}>Last</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
