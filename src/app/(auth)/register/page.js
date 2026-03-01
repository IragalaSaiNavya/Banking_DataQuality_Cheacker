'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import styles from '../login/auth.module.css';
import { User, Mail, Phone, Lock, Eye, EyeOff, Building2, ShieldCheck, CreditCard, BarChart2 } from 'lucide-react';

export default function RegisterPage() {
    const { register } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '', confirm: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPwd, setShowPwd] = useState(false);

    const getStrength = (p) => {
        let s = 0;
        if (p.length >= 8) s++;
        if (/[A-Z]/.test(p)) s++;
        if (/[0-9]/.test(p)) s++;
        if (/[^A-Za-z0-9]/.test(p)) s++;
        return s;
    };

    const validate = () => {
        const e = {};
        if (!form.fullName.trim()) e.fullName = 'Full name is required';
        if (!form.email) e.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
        if (!form.mobile) e.mobile = 'Mobile number is required';
        else if (!/^\d{10}$/.test(form.mobile)) e.mobile = 'Enter a valid 10-digit mobile number';
        if (!form.password) e.password = 'Password is required';
        else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
        if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
        return e;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setLoading(true);
        try {
            await register({ fullName: form.fullName, email: form.email, mobile: form.mobile, password: form.password });
            toast.success('Account opened successfully! Welcome to NexaBank.');
            router.push('/dashboard');
        } catch (err) {
            toast.error(err.message);
            setErrors({ general: err.message });
        } finally { setLoading(false); }
    };

    const strength = getStrength(form.password);
    const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthColors = ['', '#DC2626', '#D97706', '#0369A1', '#15803D'];

    return (
        <div className={styles.authPage}>
            <div className={styles.leftPanel}>
                <div className={styles.brandSection}>
                    <div className={styles.logo}>
                        <div className={styles.logoIcon}><Building2 size={24} color="white" /></div>
                        <span className={styles.logoText}>NexaBank</span>
                    </div>
                    <h1 className={styles.heroTitle}>Open Your Account in Minutes</h1>
                    <p className={styles.heroSub}>Join customers who trust NexaBank for everyday banking. Instant account opening, zero paperwork, and 250+ sample transactions loaded automatically.</p>
                    <div className={styles.featureList}>
                        {[
                            { Icon: CreditCard, text: 'Zero Balance Savings Account' },
                            { Icon: BarChart2, text: '250+ Sample Transactions Loaded' },
                            { Icon: ShieldCheck, text: 'RBI Compliant, DICGC Insured' },
                        ].map((f, i) => (
                            <div key={i} className={styles.featureItem}>
                                <div className={styles.featureIconWrap}><f.Icon size={15} /></div>
                                <span>{f.text}</span>
                            </div>
                        ))}
                    </div>
                    <div className={styles.trustBadges}>
                        <span className={styles.trustBadge}>256-bit SSL</span>
                        <span className={styles.trustBadge}>RBI Compliant</span>
                        <span className={styles.trustBadge}>DICGC Insured</span>
                    </div>
                </div>
            </div>

            <div className={styles.rightPanel}>
                <div className={styles.formCard}>
                    <div className={styles.bankStrip} />
                    <div className={styles.formHeader}>
                        <h2 className={styles.formTitle}>Open Account</h2>
                        <p className={styles.formSub}>Fill in the details below to get started instantly.</p>
                    </div>

                    {errors.general && <div className="alert alert-danger" style={{ marginBottom: '18px' }}>{errors.general}</div>}

                    <form onSubmit={handleSubmit} className={styles.form} noValidate>
                        <div className="form-group">
                            <label className="form-label">Full Name (as per Aadhaar)</label>
                            <div className="input-group">
                                <span className="input-prefix"><User size={15} /></span>
                                <input type="text" className={`form-input has-prefix ${errors.fullName ? 'error' : ''}`}
                                    placeholder="Akhilesh Reddy" value={form.fullName}
                                    onChange={e => { setForm(f => ({ ...f, fullName: e.target.value })); setErrors({}); }} />
                            </div>
                            {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <div className="input-group">
                                <span className="input-prefix"><Mail size={15} /></span>
                                <input type="email" className={`form-input has-prefix ${errors.email ? 'error' : ''}`}
                                    placeholder="your@email.com" value={form.email}
                                    onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors({}); }} />
                            </div>
                            {errors.email && <span className="form-error">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Mobile Number</label>
                            <div className="input-group">
                                <span className="input-prefix"><Phone size={15} /></span>
                                <input type="tel" className={`form-input has-prefix ${errors.mobile ? 'error' : ''}`}
                                    placeholder="10-digit mobile number" maxLength={10} value={form.mobile}
                                    onChange={e => { setForm(f => ({ ...f, mobile: e.target.value.replace(/\D/, '') })); setErrors({}); }} />
                            </div>
                            {errors.mobile && <span className="form-error">{errors.mobile}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Set Password</label>
                            <div className="input-group">
                                <span className="input-prefix"><Lock size={15} /></span>
                                <input type={showPwd ? 'text' : 'password'}
                                    className={`form-input has-prefix ${errors.password ? 'error' : ''}`}
                                    style={{ paddingRight: '42px' }} placeholder="Min. 8 characters"
                                    value={form.password}
                                    onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors({}); }} />
                                <button type="button" className={styles.pwdToggle} onClick={() => setShowPwd(s => !s)}>
                                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                            {form.password && (
                                <div style={{ marginTop: '8px' }}>
                                    <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} style={{ flex: 1, height: '4px', borderRadius: '4px', background: i <= strength ? strengthColors[strength] : 'var(--gray-200)', transition: 'background 0.3s' }} />
                                        ))}
                                    </div>
                                    <span style={{ fontSize: '0.72rem', color: strengthColors[strength] }}>{strengthLabels[strength]}</span>
                                </div>
                            )}
                            {errors.password && <span className="form-error">{errors.password}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Confirm Password</label>
                            <div className="input-group">
                                <span className="input-prefix"><Lock size={15} /></span>
                                <input type="password" className={`form-input has-prefix ${errors.confirm ? 'error' : ''}`}
                                    placeholder="Re-enter your password" value={form.confirm}
                                    onChange={e => { setForm(f => ({ ...f, confirm: e.target.value })); setErrors({}); }} />
                            </div>
                            {errors.confirm && <span className="form-error">{errors.confirm}</span>}
                        </div>

                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            By opening an account, you agree to our <a href="#" style={{ color: 'var(--primary)' }}>Terms &amp; Conditions</a> and{' '}
                            <a href="#" style={{ color: 'var(--primary)' }}>Privacy Policy</a>.
                        </p>

                        <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                            {loading ? <><span className="spinner" /> Creating Account...</> : 'Open Account Instantly'}
                        </button>
                    </form>

                    <div className={styles.divider}><span>Already a customer?</span></div>
                    <div style={{ textAlign: 'center' }}>
                        <a href="/login" style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '0.875rem' }}>
                            Login to Net Banking
                        </a>
                    </div>
                    <div className={styles.secureNote}>
                        <ShieldCheck size={13} />
                        <span>Your data is secured with bank-grade 256-bit SSL encryption.</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
