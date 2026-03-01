'use client';
import { useState, useCallback } from 'react';

const KEYS = {
    accounts: 'nexabank_accounts',
    txns: 'nexabank_transactions',
};

export function useBanking(userId) {
    const [refreshKey, setRefreshKey] = useState(0);
    const refresh = () => setRefreshKey(k => k + 1);

    const getStore = useCallback(() => {
        if (!userId) return { accounts: [], fds: [] };
        return JSON.parse(localStorage.getItem(`${KEYS.accounts}_${userId}`) || '{"accounts":[],"fds":[]}');
    }, [userId]);

    const saveStore = useCallback((store) => {
        localStorage.setItem(`${KEYS.accounts}_${userId}`, JSON.stringify(store));
    }, [userId]);

    const getTransactions = useCallback(() => {
        if (!userId) return [];
        return JSON.parse(localStorage.getItem(`${KEYS.txns}_${userId}`) || '[]');
    }, [userId]);

    const saveTransactions = useCallback((txns) => {
        localStorage.setItem(`${KEYS.txns}_${userId}`, JSON.stringify(txns));
    }, [userId]);

    const deposit = useCallback((accountId, amount, description = 'Cash Deposit') => {
        const store = getStore();
        const txns = getTransactions();
        const acct = store.accounts.find(a => a.id === accountId);
        if (!acct) throw new Error('Account not found');
        if (amount <= 0) throw new Error('Amount must be greater than 0');
        if (amount > 1000000) throw new Error('Maximum deposit limit is ₹10,00,000 per transaction');

        acct.balance = parseFloat((acct.balance + amount).toFixed(2));
        const newTxn = {
            id: 'TXN' + Date.now(),
            date: new Date().toISOString().replace('T', ' ').slice(0, 19),
            type: 'CREDIT', amount,
            balance: acct.balance,
            category: 'Deposit',
            merchant: 'Branch/ATM Deposit',
            mode: 'Cash', status: 'SUCCESS',
            description, account: acct.number,
            toAccount: null, ifsc: null, city: 'Branch',
        };
        saveStore(store);
        saveTransactions([newTxn, ...txns]);
        refresh();
        return newTxn;
    }, [getStore, getTransactions, saveStore, saveTransactions]);

    const withdraw = useCallback((accountId, amount, description = 'ATM Withdrawal') => {
        const store = getStore();
        const txns = getTransactions();
        const acct = store.accounts.find(a => a.id === accountId);
        if (!acct) throw new Error('Account not found');
        if (amount <= 0) throw new Error('Amount must be greater than 0');
        if (amount > acct.balance - acct.minBalance) throw new Error(`Insufficient balance. Minimum balance of ₹${acct.minBalance.toLocaleString('en-IN')} must be maintained.`);
        if (amount > 200000) throw new Error('Maximum withdrawal limit is ₹2,00,000 per transaction');

        acct.balance = parseFloat((acct.balance - amount).toFixed(2));
        const newTxn = {
            id: 'TXN' + Date.now(),
            date: new Date().toISOString().replace('T', ' ').slice(0, 19),
            type: 'DEBIT', amount,
            balance: acct.balance,
            category: 'ATM Withdrawal',
            merchant: 'ATM Withdrawal',
            mode: 'ATM', status: 'SUCCESS',
            description, account: acct.number,
            toAccount: null, ifsc: null, city: 'ATM',
        };
        saveStore(store);
        saveTransactions([newTxn, ...txns]);
        refresh();
        return newTxn;
    }, [getStore, getTransactions, saveStore, saveTransactions]);

    const transfer = useCallback((accountId, { toAccount, ifsc, toName, amount, mode, description, remarks }) => {
        const store = getStore();
        const txns = getTransactions();
        const acct = store.accounts.find(a => a.id === accountId);
        if (!acct) throw new Error('Account not found');
        if (amount <= 0) throw new Error('Amount must be greater than 0');
        if (amount > acct.balance - acct.minBalance) throw new Error('Insufficient balance');

        const limits = { IMPS: 500000, NEFT: 1000000, RTGS: 20000000 };
        if (mode === 'RTGS' && amount < 200000) throw new Error('RTGS minimum transfer is ₹2,00,000');
        if (amount > (limits[mode] || 500000)) throw new Error(`${mode} limit exceeded`);

        acct.balance = parseFloat((acct.balance - amount).toFixed(2));
        const newTxn = {
            id: 'TXN' + Date.now(),
            date: new Date().toISOString().replace('T', ' ').slice(0, 19),
            type: 'DEBIT', amount,
            balance: acct.balance,
            category: 'Transfer',
            merchant: toName || 'Beneficiary',
            mode, status: 'SUCCESS',
            description: description || `${mode} Transfer to ${toName}`,
            remarks,
            account: acct.number,
            toAccount, ifsc, city: 'Online',
        };
        saveStore(store);
        saveTransactions([newTxn, ...txns]);
        refresh();
        return newTxn;
    }, [getStore, getTransactions, saveStore, saveTransactions]);

    const { accounts, fds } = getStore();
    const transactions = getTransactions();

    return { accounts, fds, transactions, deposit, withdraw, transfer, refresh: refreshKey };
}
