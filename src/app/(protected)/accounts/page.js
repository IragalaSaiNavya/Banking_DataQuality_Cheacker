'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBanking } from '@/hooks/useBanking';
import { ArrowRightLeft, Landmark, FileText } from 'lucide-react';

function formatINR(n) {
    return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function AccountsPage() {
    const { user } = useAuth();
    const { accounts, fds } = useBanking(user?.id);
    const [mounted, setMounted] = useState(false);
    const [selectedAcct, setSelectedAcct] = useState(null);

    useEffect(() => { setMounted(true); }, []);
    if (!mounted) return null;

    const account = selectedAcct ? accounts.find(a => a.id === selectedAcct) : accounts[0];

    return (
        <div className="animate-fade-in-up">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32 }}>
                <div>
                    <h1 className="page-title">Accounts</h1>
                    <p className="page-subtitle">Manage your Savings, Current, and Fixed Deposit accounts</p>
                </div>
                <button className="btn btn-primary" onClick={() => window.location.href = '/transfer'}>
                    <ArrowRightLeft size={18} /> Pay &amp; Transfer
                </button>
            </div>

            <div className="grid grid-2" style={{ marginBottom: 32 }}>
                {accounts.map(acct => (
                    <div key={acct.id} className="card account-card" style={{ cursor: 'pointer', padding: 0, outline: selectedAcct === acct.id ? '2px solid #000' : 'none', outlineOffset: '2px', transition: 'all 0.2s', border: '1px solid var(--primary-dark)' }} onClick={() => setSelectedAcct(acct.id)}>
                        <div style={{ padding: '32px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                                <div>
                                    <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>{acct.type} Account</div>
                                    <div style={{ fontFamily: 'monospace', fontSize: '1.2rem', color: 'white', marginTop: 4 }}>
                                        {acct.maskedNumber}
                                    </div>
                                </div>
                                <div style={{ background: 'rgba(0,0,0,0.2)', width: 48, height: 48, borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                    <Landmark size={24} />
                                </div>
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 300, color: 'white', marginBottom: 24, letterSpacing: '-0.02em', lineHeight: 1 }}>
                                {formatINR(acct.balance)}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <div style={{ background: 'rgba(0,0,0,0.1)', padding: '16px', borderRadius: '4px' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', marginBottom: 4 }}>Branch IFSC</div>
                                    <div style={{ fontSize: '0.95rem', color: 'white', fontWeight: 600 }}>{acct.ifsc}</div>
                                </div>
                                <div style={{ background: 'rgba(0,0,0,0.1)', padding: '16px', borderRadius: '4px' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', marginBottom: 4 }}>Home Branch</div>
                                    <div style={{ fontSize: '0.95rem', color: 'white', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{acct.branch}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {account && (
                <div className="card" style={{ marginBottom: 32 }}>
                    <div className="card-header" style={{ marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 24 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ width: 48, height: 48, background: 'var(--primary-50)', color: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <FileText size={24} />
                            </div>
                            <div>
                                <h3 className="card-title" style={{ margin: 0 }}>Account Information</h3>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Detailed breakdown for {account.type} - {account.maskedNumber}</div>
                            </div>
                        </div>
                        <span className="badge badge-success">{account.status}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
                        {[
                            ['Account Holder', account.holder],
                            ['Account Number', account.number],
                            ['IFSC Routing Code', account.ifsc],
                            ['Branch Location', account.branch],
                            ['Available Balance', formatINR(account.balance)],
                            ['Minimum Balance Req.', formatINR(account.minBalance)],
                            ['Interest Rate', account.interestRate ? `${account.interestRate}% annualized` : 'N/A'],
                            ['Account Classification', account.type],
                            ['Account Opened On', account.opened],
                        ].map(([l, v]) => (
                            <div key={l} style={{ padding: '16px', background: 'var(--gray-50)', border: '1px solid var(--border)', borderRadius: '4px' }}>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>{l}</div>
                                <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '1.05rem' }}>{v}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="card-header" style={{ padding: '24px 32px', margin: 0, borderBottom: '1px solid var(--border)' }}>
                    <div>
                        <h3 className="card-title" style={{ margin: 0 }}>Term Deposits (FDs)</h3>
                    </div>
                    <span className="badge badge-info">{fds.length} Active Deposits</span>
                </div>
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th style={{ paddingLeft: 32 }}>Deposit ID</th>
                                <th>Principal Value</th>
                                <th>Interest Rate</th>
                                <th>Tenure</th>
                                <th>Maturity Date</th>
                                <th>Maturity Value</th>
                                <th style={{ paddingRight: 32 }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fds.map(fd => (
                                <tr key={fd.id}>
                                    <td style={{ fontWeight: 600, color: 'var(--text-main)', paddingLeft: 32, fontFamily: 'monospace' }}>{fd.id}</td>
                                    <td style={{ fontWeight: 600, fontSize: '1rem' }}>{formatINR(fd.principal)}</td>
                                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>{fd.rate}% p.a.</td>
                                    <td style={{ color: 'var(--text-sub)' }}>{fd.tenure}</td>
                                    <td style={{ color: 'var(--text-sub)' }}>{fd.maturity}</td>
                                    <td style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '1rem' }}>{formatINR(fd.maturityAmount)}</td>
                                    <td style={{ paddingRight: 32 }}>
                                        <span className="badge badge-success">{fd.status}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
