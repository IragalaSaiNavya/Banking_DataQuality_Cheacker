'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';

export default function ProtectedLayout({ children }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!loading && !user) router.replace('/login');
    }, [user, loading, router]);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '12px' }}>🏦</div>
                    <span className="spinner dark" style={{ width: 28, height: 28 }} />
                </div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="app-shell">
            <Sidebar pathname={pathname} />
            <div className="page-content">
                <Topbar user={user} />
                <main className="page-body">{children}</main>
            </div>
        </div>
    );
}
