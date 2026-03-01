'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import styles from './Sidebar.module.css';
import {
    LayoutDashboard, CreditCard, List, ArrowLeftRight,
    BarChart2, Eraser, CheckSquare, User, LogOut, ChevronLeft, ChevronRight,
    Building2, Menu
} from 'lucide-react';

const NAV = [
    { href: '/dashboard', Icon: LayoutDashboard, label: 'Dashboard', group: 'Personal Banking' },
    { href: '/accounts', Icon: CreditCard, label: 'Accounts', group: 'Personal Banking' },
    { href: '/transactions', Icon: List, label: 'Statements', group: 'Personal Banking' },
    { href: '/transfer', Icon: ArrowLeftRight, label: 'Pay & Transfer', group: 'Personal Banking' },
    { href: '/data-quality', Icon: BarChart2, label: 'DQ Overview', group: 'Quality Controls' },
    { href: '/data-cleaner', Icon: Eraser, label: 'Data Cleaning', group: 'Quality Controls' },
    { href: '/data-verifier', Icon: CheckSquare, label: 'Compliance', group: 'Quality Controls' },
    { href: '/profile', Icon: User, label: 'Profile & Settings', group: 'Account' },
];

export default function Sidebar({ pathname }) {
    const { logout, user } = useAuth();
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        router.replace('/login');
    };

    const groups = [...new Set(NAV.map(n => n.group))];

    return (
        <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
            {/* Logo area */}
            <div className={styles.logoArea}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className={styles.iconBox}>
                        <Building2 size={24} color="#FFF" />
                    </div>
                    {!collapsed && (
                        <div className={styles.brandTitle}>
                            NEXA<span style={{ fontWeight: 300 }}>BANK</span>
                        </div>
                    )}
                </div>
                <button className={styles.menuToggle} onClick={() => setCollapsed(c => !c)}>
                    <Menu size={20} color="#FFF" />
                </button>
            </div>

            {/* Navigation */}
            <nav className={styles.navContainer}>
                {groups.map(group => (
                    <div key={group} className={styles.navGroup}>
                        {!collapsed && <div className={styles.groupLabel}>{group}</div>}
                        {NAV.filter(n => n.group === group).map(item => {
                            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                            return (
                                <Link key={item.href} href={item.href}
                                    className={`${styles.navItem} ${active ? styles.active : ''}`}
                                    title={collapsed ? item.label : undefined}>
                                    <item.Icon size={20} className={styles.navIcon} strokeWidth={active ? 2.5 : 2} />
                                    {!collapsed && <span className={styles.navText}>{item.label}</span>}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            {/* Bottom Account Action */}
            <div className={styles.bottomSection}>
                <button onClick={handleLogout} className={styles.logoutBtn} title="Sign Out">
                    <LogOut size={20} />
                    {!collapsed && <span>Sign Out</span>}
                </button>
            </div>
        </aside>
    );
}
