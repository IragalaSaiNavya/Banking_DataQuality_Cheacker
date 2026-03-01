'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import styles from './Topbar.module.css';
import { Bell, ArrowLeftRight, FileText, Shield, ChevronDown } from 'lucide-react';

export default function Topbar({ user }) {
    const { logout } = useAuth();
    const router = useRouter();
    const [notifOpen, setNotifOpen] = useState(false);

    const now = new Date();
    const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';
    const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    const NOTIFS = [
        { type: 'success', msg: 'Salary of Rs. 85,000 credited to your account', time: '2 hrs ago' },
        { type: 'warning', msg: '3 data quality issues detected in latest import', time: '4 hrs ago' },
        { type: 'info', msg: 'Login detected from Bengaluru, Karnataka', time: 'Yesterday' },
        { type: 'warning', msg: 'EMI of Rs. 22,000 due on 5th March 2026', time: 'Yesterday' },
    ];

    const dotColors = { success: 'var(--success)', warning: 'var(--warning)', info: 'var(--accent)' };

    return (
        <header className={styles.topbar}>
            <div className={styles.left}>
                <div className={styles.greeting}>{greeting}, {user?.fullName?.split(' ')[0]}</div>
                <div className={styles.date}>{dateStr}</div>
            </div>

            <div className={styles.right}>
                <div className={styles.quickLinks}>
                    <button className={styles.quickLink} onClick={() => router.push('/transfer')}>
                        <ArrowLeftRight size={14} />
                        Transfer
                    </button>
                    <button className={styles.quickLink} onClick={() => router.push('/transactions')}>
                        <FileText size={14} />
                        Statement
                    </button>
                </div>

                <div className={styles.secureBadge}>
                    <Shield size={13} />
                    <span>Secure Session</span>
                </div>

                <div className={styles.notifWrapper}>
                    <button className={styles.notifBtn} onClick={() => setNotifOpen(o => !o)}>
                        <Bell size={17} />
                        <span className={styles.notifDot} />
                    </button>
                    {notifOpen && (
                        <div className={styles.notifDropdown}>
                            <div className={styles.notifHeader}>
                                <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>Alerts &amp; Notifications</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', cursor: 'pointer' }}>Mark all read</span>
                            </div>
                            {NOTIFS.map((n, i) => (
                                <div key={i} className={styles.notifItem}>
                                    <span className={styles.notifDotSmall} style={{ background: dotColors[n.type] }} />
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-main)', fontWeight: 500, lineHeight: 1.4 }}>{n.msg}</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '3px' }}>{n.time}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button className={styles.avatarBtn} onClick={() => router.push('/profile')}>
                    <span>{user?.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}</span>
                    <ChevronDown size={12} />
                </button>
            </div>
        </header>
    );
}
