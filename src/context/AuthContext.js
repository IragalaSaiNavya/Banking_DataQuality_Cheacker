'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const KEYS = {
    users: 'nexabank_users',
    session: 'nexabank_session',
    accounts: 'nexabank_accounts',
    txns: 'nexabank_transactions',
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const users = JSON.parse(localStorage.getItem(KEYS.users) || '[]');
            if (users.length === 0) {
                const demoUser = { id: crypto.randomUUID(), fullName: 'Demo User', email: 'demo@nexabank.in', mobile: '9999999999', password: 'Demo@1234', createdAt: new Date().toISOString() };
                localStorage.setItem(KEYS.users, JSON.stringify([demoUser]));
                (async () => {
                    const { SAMPLE_ACCOUNTS, SAMPLE_TRANSACTIONS, SAMPLE_FIXED_DEPOSITS } = await import('@/data/sampleData');
                    const seededAccounts = SAMPLE_ACCOUNTS.map(a => ({ ...a, holder: 'Demo User' }));
                    localStorage.setItem(`${KEYS.accounts}_${demoUser.id}`, JSON.stringify({ accounts: seededAccounts, fds: SAMPLE_FIXED_DEPOSITS }));
                    localStorage.setItem(`${KEYS.txns}_${demoUser.id}`, JSON.stringify(SAMPLE_TRANSACTIONS));
                })();
            }

            const stored = localStorage.getItem(KEYS.session);
            if (stored) setUser(JSON.parse(stored));
        } catch { }
        setLoading(false);
    }, []);

    const login = useCallback(async (email, password) => {
        const users = JSON.parse(localStorage.getItem(KEYS.users) || '[]');
        const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        if (!found) throw new Error('Invalid email or password.');
        const { password: _, ...safe } = found;
        localStorage.setItem(KEYS.session, JSON.stringify(safe));
        setUser(safe);
        return safe;
    }, []);

    const register = useCallback(async ({ fullName, email, mobile, password }) => {
        const users = JSON.parse(localStorage.getItem(KEYS.users) || '[]');
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
            throw new Error('An account with this email already exists.');
        }
        const newUser = { id: crypto.randomUUID(), fullName, email, mobile, password, createdAt: new Date().toISOString() };
        users.push(newUser);
        localStorage.setItem(KEYS.users, JSON.stringify(users));

        // Seed accounts & transactions
        const { SAMPLE_ACCOUNTS, SAMPLE_TRANSACTIONS, SAMPLE_FIXED_DEPOSITS } = await import('@/data/sampleData');
        const seededAccounts = SAMPLE_ACCOUNTS.map(a => ({ ...a, holder: fullName }));
        localStorage.setItem(`${KEYS.accounts}_${newUser.id}`, JSON.stringify({ accounts: seededAccounts, fds: SAMPLE_FIXED_DEPOSITS }));
        localStorage.setItem(`${KEYS.txns}_${newUser.id}`, JSON.stringify(SAMPLE_TRANSACTIONS));

        const { password: _, ...safe } = newUser;
        localStorage.setItem(KEYS.session, JSON.stringify(safe));
        setUser(safe);
        return safe;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(KEYS.session);
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
