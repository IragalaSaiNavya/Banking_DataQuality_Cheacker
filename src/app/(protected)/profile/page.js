'use client';
import { useAuth } from '@/context/AuthContext';
import { useBanking } from '@/hooks/useBanking';
import { useEffect, useState } from 'react';
import {
    CheckCircle2, CreditCard, Landmark, ShieldAlert, LogOut,
    User, Briefcase, MapPin, Phone, Mail, Building
} from 'lucide-react';

function formatINR(n) { return '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }); }

export default function ProfilePage() {
    const { user, logout } = useAuth();
    const { accounts, transactions } = useBanking(user?.id);
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);
    if (!mounted || !user) return null;

    const initials = user.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const joined = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';
    const totalBal = accounts.reduce((s, a) => s + a.balance, 0);

    return (
        <div className="animate-fade-in-up">
            <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 className="page-title">Personal Profile</h1>
                    <p className="page-subtitle">Manage your banking identity and view linked relationships</p>
                </div>
                <div className="badge badge-success" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                    <CheckCircle2 size={16} style={{ marginRight: 6 }} /> Fully KYC Compliant
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 28, alignItems: 'start' }}>
                {/* Left: Profile Card */}
                <div>
                    <div className="card" style={{ textAlign: 'center', padding: '40px 24px', marginBottom: 24, background: 'linear-gradient(180deg, var(--surface) 0%, var(--gray-50) 100%)' }}>
                        <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, margin: '0 auto 20px', boxShadow: '0 12px 24px rgba(0,0,0,0.1)', border: '4px solid white', position: 'relative' }}>
                            {initials}
                            <div style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--success)', width: 20, height: 20, borderRadius: '50%', border: '3px solid white' }} />
                        </div>
                        <h3 className="card-title" style={{ marginBottom: 4 }}>{user.fullName}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 20 }}>{user.email}</p>

                        <div style={{ marginTop: 24, padding: '16px', background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4, fontWeight: 600 }}>C-KYC Identifier</div>
                                <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)', letterSpacing: '0.1em' }}>NXB-{user.id?.slice(0, 8).toUpperCase()}</div>
                            </div>
                            <User size={24} color="var(--primary-light)" />
                        </div>
                    </div>

                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid var(--border)' }}>
                            <div className="card-title" style={{ margin: 0 }}>Banking Snapshot</div>
                        </div>
                        <div style={{ padding: '8px 24px' }}>
                            {[
                                { label: 'Aggregate Balance', value: formatINR(totalBal), color: 'var(--primary)', isBold: true },
                                { label: 'Active Facilities', value: `${accounts.length} Accounts`, color: 'var(--text-main)' },
                                { label: 'Total Transactions', value: transactions.length, color: 'var(--text-main)' },
                                { label: 'Customer Since', value: joined, color: 'var(--text-sub)' },
                            ].map(s => (
                                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--gray-100)', fontSize: '0.875rem' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>{s.label}</span>
                                    <span style={{ fontWeight: s.isBold ? 800 : 600, color: s.color }}>{s.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div className="card">
                        <div className="card-header" style={{ marginBottom: 20 }}>
                            <div className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <User size={18} color="var(--primary)" /> Demographics
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            {[
                                { l: 'Legal Name', v: user.fullName, Icon: User },
                                { l: 'Registered Email', v: user.email, Icon: Mail },
                                { l: 'Mobile Number', v: user.mobile || 'Not provided', Icon: Phone },
                                { l: 'Date of Birth', v: 'XX/XX/XXXX', Icon: User },
                                { l: 'Permanent Account Number (PAN)', v: 'XXXXX0000X', Icon: Briefcase },
                                { l: 'Aadhaar ID', v: 'XXXX XXXX XXXX', Icon: ShieldAlert },
                                { l: 'Nationality', v: 'Indian', Icon: MapPin },
                                { l: 'Occupation / Entity', v: 'Professional', Icon: Building },
                            ].map((item) => (
                                <div key={item.l} style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'center' }}>
                                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', flexShrink: 0, border: '1px solid var(--gray-200)' }}>
                                        <item.Icon size={16} />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>{item.l}</div>
                                        <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.v}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div className="card-header" style={{ padding: '24px', margin: 0, borderBottom: '1px solid var(--border)' }}>
                            <div className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <Landmark size={18} color="var(--primary)" /> Linked Facilities
                            </div>
                        </div>
                        <div>
                            {accounts.map(a => (
                                <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px', borderBottom: '1px solid var(--gray-100)', transition: 'background 0.2s' }} className="hover-bg-gray-50">
                                    <div style={{ width: 44, height: 44, borderRadius: 'var(--radius)', background: 'var(--primary-50)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <CreditCard size={20} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: 4 }}>{a.type} A/C — {a.maskedNumber}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>IFSC: {a.ifsc} • Branch: {a.branch}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem', marginBottom: 4 }}>{formatINR(a.balance)}</div>
                                        <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>{a.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ background: 'var(--danger-bg)', borderColor: 'var(--danger-border)', padding: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                            <div>
                                <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <ShieldAlert size={18} /> Session Management
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-sub)', maxWidth: 400, lineHeight: 1.5 }}>
                                    Terminating your session ensures no unauthorized access to your financial data. Unsaved modifications will be automatically discarded.
                                </div>
                            </div>
                            <button className="btn btn-danger" onClick={logout} style={{ padding: '12px 24px' }}>
                                <LogOut size={16} /> Secure Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
