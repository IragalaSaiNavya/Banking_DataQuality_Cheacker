'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBanking } from '@/hooks/useBanking';
import toast from 'react-hot-toast';
import { BENEFICIARIES } from '@/data/sampleData';
import { format } from 'date-fns';
import {
    Zap, Building, Rocket, ShieldAlert, CheckCircle2,
    Smartphone, ArrowRight, User
} from 'lucide-react';

function formatINR(n) {
    return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const MODE_INFO = {
    IMPS: { label: 'IMPS', desc: 'Instant Payment — Available 24×7', limit: '₹5,00,000', time: 'Instant', Icon: Zap },
    NEFT: { label: 'NEFT', desc: 'National Electronic Fund Transfer', limit: '₹10,00,000', time: 'Within 2 hrs', Icon: Building },
    RTGS: { label: 'RTGS', desc: 'Real-Time Gross Settlement (Min ₹2L)', limit: '₹2,00,00,000', time: 'Instant (Gross)', Icon: Rocket },
};

export default function TransferPage() {
    const { user } = useAuth();
    const { accounts, transfer } = useBanking(user?.id);
    const [mounted, setMounted] = useState(false);
    const [mode, setMode] = useState('IMPS');
    const [step, setStep] = useState(1);
    const [form, setForm] = useState({ fromAccount: '', toAccount: '', ifsc: '', toName: '', bankName: '', amount: '', remarks: '' });
    const [errors, setErrors] = useState({});
    const [otp, setOtp] = useState('');
    const [otpError, setOtpError] = useState('');
    const [loading, setLoading] = useState(false);
    const [receipt, setReceipt] = useState(null);
    const [activeTab, setActiveTab] = useState('new');

    useEffect(() => {
        setMounted(true);
        if (accounts[0]) {
            setForm(f => f.fromAccount ? f : { ...f, fromAccount: accounts[0].id });
        }
    }, [accounts]);

    const selectBeneficiary = (b) => {
        setForm(f => ({ ...f, toAccount: b.account, ifsc: b.ifsc, toName: b.name, bankName: b.bank }));
        setActiveTab('new');
    };

    const validate = () => {
        const e = {};
        if (!form.fromAccount) e.fromAccount = 'Select source account';
        if (!form.toAccount || form.toAccount.length < 9) e.toAccount = 'Enter valid account number';
        if (!form.ifsc || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc)) e.ifsc = 'IFSC format: 4 letters + 0 + 6 alphanumerics';
        if (!form.toName.trim()) e.toName = 'Beneficiary name is required';
        if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) e.amount = 'Enter a valid amount';
        if (mode === 'RTGS' && Number(form.amount) < 200000) e.amount = 'RTGS minimum is ₹2,00,000';
        return e;
    };

    const handleProceed = (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        toast.success('Secure OTP dispatched');
        setStep(2);
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        if (otp !== '123456') { setOtpError('Authentication Failed. Use 123456 for demo.'); return; }
        setLoading(true);
        try {
            const account = accounts.find(a => a.id === form.fromAccount);
            const txn = transfer(form.fromAccount, {
                toAccount: form.toAccount, ifsc: form.ifsc,
                toName: form.toName, amount: Number(form.amount),
                mode, description: `${mode} Transfer to ${form.toName}`,
                remarks: form.remarks,
            });
            setReceipt({ ...txn, toName: form.toName, bankName: form.bankName, fromAccount: account.maskedNumber });
            setStep(3);
            toast.success(`₹${Number(form.amount).toLocaleString('en-IN')} remittance successful`);
        } catch (err) {
            toast.error(err.message);
            setStep(1);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setForm({ fromAccount: accounts[0]?.id || '', toAccount: '', ifsc: '', toName: '', bankName: '', amount: '', remarks: '' });
        setOtp(''); setOtpError(''); setErrors({}); setStep(1); setReceipt(null);
    };

    if (!mounted) return null;

    const modeDetails = MODE_INFO[mode];

    return (
        <div className="animate-fade-in-up">
            <div style={{ marginBottom: 32 }}>
                <h1 className="page-title">Pay & Transfer</h1>
                <p className="page-subtitle">Initiate secure fund transfers through NEFT, RTGS, and IMPS networks</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' }}>
                <div>
                    <div className="card" style={{ marginBottom: 24, padding: '24px 32px' }}>
                        <div style={{ display: 'flex', gap: 0, alignItems: 'center' }}>
                            {['Remittance Details', 'Authentication', 'Acknowledgment'].map((s, i) => (
                                <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < 2 ? 1 : 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: step > i ? 'var(--success)' : step === i + 1 ? 'var(--primary)' : 'var(--gray-200)', color: step >= i + 1 ? 'white' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 600, flexShrink: 0 }}>
                                            {step > i + 1 ? <CheckCircle2 size={18} /> : i + 1}
                                        </div>
                                        <span style={{ fontSize: '0.95rem', fontWeight: step === i + 1 ? 600 : 400, color: step >= i + 1 ? 'var(--text-main)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{s}</span>
                                    </div>
                                    {i < 2 && <div style={{ flex: 1, height: 2, background: step > i + 1 ? 'var(--success)' : 'var(--gray-200)', margin: '0 24px' }} />}
                                </div>
                            ))}
                        </div>
                    </div>

                    {step === 1 && (
                        <div className="card" style={{ padding: '32px' }}>
                            <div style={{ marginBottom: 32 }}>
                                <div className="form-label" style={{ marginBottom: 16 }}>Network Selection</div>
                                <div style={{ display: 'flex', gap: 16 }}>
                                    {Object.entries(MODE_INFO).map(([k, v]) => (
                                        <button key={k} type="button"
                                            style={{ flex: 1, padding: '20px 16px', border: `1px solid ${mode === k ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '4px', background: mode === k ? 'var(--primary-50)' : 'white', cursor: 'pointer', transition: 'all var(--t)', textAlign: 'center' }}
                                            onClick={() => setMode(k)}>
                                            <div style={{ color: mode === k ? 'var(--primary)' : 'var(--text-muted)', marginBottom: 12, display: 'flex', justifyContent: 'center' }}>
                                                <v.Icon size={28} />
                                            </div>
                                            <div style={{ fontWeight: 600, fontSize: '1rem', color: mode === k ? 'var(--primary)' : 'var(--text-main)' }}>{v.label}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)', marginTop: 4 }}>{v.time}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="tabs" style={{ marginBottom: 24 }}>
                                <button className={`tab-btn ${activeTab === 'new' ? 'active' : ''}`} onClick={() => setActiveTab('new')}>One-Time Transfer</button>
                                <button className={`tab-btn ${activeTab === 'ben' ? 'active' : ''}`} onClick={() => setActiveTab('ben')}>Registered Beneficiaries</button>
                            </div>

                            {activeTab === 'ben' ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    {BENEFICIARIES.map(b => (
                                        <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '20px', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', transition: 'all var(--t)', background: 'var(--surface)' }} onClick={() => selectBeneficiary(b)}>
                                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--gray-100)', color: 'var(--text-sub)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '1rem', flexShrink: 0 }}>
                                                <User size={24} />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-main)' }}>{b.name}</div>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginTop: 4 }}>{b.bank} · A/C ends with {b.account.slice(-4)} · {b.ifsc}</div>
                                            </div>
                                            <span className="badge badge-neutral">{b.type}</span>
                                            <button className="btn btn-outline btn-sm">Select Payee</button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <form onSubmit={handleProceed} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                    <div className="form-group">
                                        <label className="form-label">Debit Account</label>
                                        <select className={`form-select ${errors.fromAccount ? 'error' : ''}`} value={form.fromAccount} onChange={e => setForm(f => ({ ...f, fromAccount: e.target.value }))}>
                                            {accounts.map(a => <option key={a.id} value={a.id}>{a.type} — {a.maskedNumber} (Avl: {formatINR(a.balance)})</option>)}
                                        </select>
                                        {errors.fromAccount && <span className="form-error">{errors.fromAccount}</span>}
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                                        <div className="form-group">
                                            <label className="form-label">Payee Account Number</label>
                                            <input className={`form-input ${errors.toAccount ? 'error' : ''}`} placeholder="Enter digits exactly" value={form.toAccount} onChange={e => setForm(f => ({ ...f, toAccount: e.target.value.replace(/\D/, '') }))} />
                                            {errors.toAccount && <span className="form-error">{errors.toAccount}</span>}
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Bank IFSC</label>
                                            <input className={`form-input ${errors.ifsc ? 'error' : ''}`} placeholder="e.g. UTIB0000001" value={form.ifsc} onChange={e => setForm(f => ({ ...f, ifsc: e.target.value.toUpperCase() }))} maxLength={11} />
                                            {errors.ifsc && <span className="form-error">{errors.ifsc}</span>}
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                                        <div className="form-group">
                                            <label className="form-label">Payee Name as per Bank</label>
                                            <input className={`form-input ${errors.toName ? 'error' : ''}`} placeholder="Legal name" value={form.toName} onChange={e => setForm(f => ({ ...f, toName: e.target.value }))} />
                                            {errors.toName && <span className="form-error">{errors.toName}</span>}
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Entity / Bank Name</label>
                                            <input className="form-input" placeholder="(Optional)" value={form.bankName} onChange={e => setForm(f => ({ ...f, bankName: e.target.value }))} />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Remittance Value (₹)</label>
                                        <div className="input-group">
                                            <span className="input-prefix" style={{ fontWeight: 600 }}>₹</span>
                                            <input type="number" className={`form-input has-prefix ${errors.amount ? 'error' : ''}`} placeholder={mode === 'RTGS' ? 'Min. 2,00,000' : '0.00'} min="1" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                                        </div>
                                        {errors.amount && <span className="form-error">{errors.amount}</span>}
                                        <span className="form-hint" style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <ShieldAlert size={14} /> {modeDetails.limit} maximum limit under current profile
                                        </span>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Transaction Remarks</label>
                                        <input className="form-input" placeholder="e.g. Invoice #2049, Rent..." value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} />
                                    </div>

                                    <div style={{ marginTop: 16, paddingTop: 24, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
                                        <button type="submit" className="btn btn-primary btn-lg" style={{ padding: '16px 32px' }}>
                                            Initiate Transfer <ArrowRight size={18} />
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}

                    {step === 2 && (
                        <div className="card" style={{ textAlign: 'center', maxWidth: 500, margin: '0 auto', padding: '48px 40px' }}>
                            <div style={{ background: 'var(--gray-100)', width: 72, height: 72, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-main)', margin: '0 auto 24px', border: '1px solid var(--border)' }}>
                                <Smartphone size={36} />
                            </div>
                            <h3 style={{ marginBottom: 12, fontSize: '1.4rem', fontWeight: 300 }}>Two-Factor Authentication</h3>
                            <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem', marginBottom: 32, lineHeight: 1.6 }}>
                                A secure 6-digit One Time Password (OTP) has been dispatched to your registered mobile ending in ****8982.
                            </p>

                            <div style={{ background: 'var(--gray-50)', border: '1px solid var(--border)', borderRadius: '4px', padding: '20px 24px', marginBottom: 32, textAlign: 'left' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 600 }}>Authorization Summary</div>
                                <div style={{ fontWeight: 300, fontSize: '1.5rem', color: 'var(--text-main)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>{formatINR(Number(form.amount))}</span>
                                    <span style={{ fontSize: '1rem', color: 'var(--primary)', fontWeight: 600 }}>{mode}</span>
                                </div>
                                <div style={{ fontSize: '0.95rem', color: 'var(--text-sub)', marginTop: 8 }}>Payee: {form.toName}</div>
                            </div>

                            <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                <div className="form-group" style={{ textAlign: 'left' }}>
                                    <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        Secure OTP
                                        <span style={{ fontSize: '0.85rem', color: 'var(--info)', cursor: 'pointer' }}>Resend</span>
                                    </label>
                                    <input className={`form-input ${otpError ? 'error' : ''}`} placeholder="· · · · · ·" maxLength={6} value={otp} onChange={e => { setOtp(e.target.value); setOtpError(''); }} style={{ fontSize: '1.75rem', letterSpacing: '0.5em', textAlign: 'center', padding: '16px', fontWeight: 300 }} autoFocus />
                                    {otpError ? <span className="form-error" style={{ textAlign: 'center', marginTop: 8 }}>{otpError}</span> : <span className="form-hint" style={{ textAlign: 'center', marginTop: 8 }}>Use 123456 as token for simulator</span>}
                                </div>
                                <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                                    <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setStep(1)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading || otp.length < 6}>
                                        {loading ? <><span className="spinner" /> Authorizing</> : <><CheckCircle2 size={18} /> Authorize Remittance</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {step === 3 && receipt && (
                        <div className="card" style={{ maxWidth: 500, margin: '0 auto', padding: '48px 40px' }}>
                            <div style={{ textAlign: 'center', marginBottom: 40 }}>
                                <div style={{ width: 80, height: 80, background: 'var(--success)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                                    <CheckCircle2 size={48} />
                                </div>
                                <h3 style={{ color: 'var(--success)', marginBottom: 12, fontSize: '1.5rem', fontWeight: 300 }}>Remittance Complete</h3>
                                <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Your instruction has been processed successfully by the clearing network.</p>
                            </div>

                            <div style={{ border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', marginBottom: 32 }}>
                                {[
                                    ['Reference No.', receipt.id],
                                    ['Timestamp', receipt.date],
                                    ['Principal Amount', formatINR(receipt.amount)],
                                    ['Channel', mode],
                                    ['Payee Entity', receipt.toName],
                                    ['Destination A/C', receipt.toAccount],
                                    ['IFSC/Routing', receipt.ifsc],
                                    ['Clearance', 'SUCCESS'],
                                ].map(([k, v], idx, arr) => (
                                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: idx === arr.length - 1 ? 'none' : '1px solid var(--border)', fontSize: '0.95rem' }}>
                                        <span style={{ color: 'var(--text-sub)' }}>{k}</span>
                                        <span style={{ color: k === 'Clearance' ? 'var(--success)' : 'var(--text-main)', fontWeight: k === 'Principal Amount' ? 600 : 400 }}>{v}</span>
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'flex', gap: 16 }}>
                                <button className="btn btn-outline btn-full" onClick={resetForm}>New Transfer</button>
                                <button className="btn btn-primary btn-full" onClick={() => window.location.href = '/transactions'}>Download Advice</button>
                            </div>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 20 }}>Network Policies</div>
                        {Object.entries(MODE_INFO).map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
                                <div style={{ color: 'var(--primary)', marginTop: 4 }}><v.Icon size={20} /></div>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>{v.label} Limits</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)', marginTop: 6, lineHeight: 1.5 }}>Max: {v.limit}<br />SLA: {v.time}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="card" style={{ background: 'var(--gray-50)', border: '1px solid var(--primary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 600, fontSize: '0.95rem', color: 'var(--primary)', marginBottom: 16 }}>
                            <ShieldAlert size={20} /> Security Advisory
                        </div>
                        {['NexaBank personnel will never request your passwords or OTP over phone.', 'Confirm payee identity before initiating large transfers via RTGS.', 'Transfers authorized via OTP are irrevocable under standard SLA.'].map((t, idx) => (
                            <div key={idx} style={{ fontSize: '0.85rem', color: 'var(--text-main)', padding: '8px 0', display: 'flex', alignItems: 'flex-start', gap: 12, lineHeight: 1.5 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', marginTop: 8, flexShrink: 0 }} />
                                {t}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
