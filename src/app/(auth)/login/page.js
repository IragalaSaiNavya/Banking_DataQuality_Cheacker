'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import styles from './auth.module.css';
import { Mail, Lock, Eye, EyeOff, Building2, ShieldCheck, Zap, BarChart2 } from 'lucide-react';

export default function LoginPage() {
    const { login } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPwd, setShowPwd] = useState(false);

    const validate = () => {
        const e = {};
        if (!form.email) e.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
        if (!form.password) e.password = 'Password is required';
        return e;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setLoading(true);
        try {
            await login(form.email, form.password);
            toast.success('Welcome back!');
            router.push('/dashboard');
        } catch (err) {
            toast.error(err.message);
            setErrors({ general: err.message });
        } finally { setLoading(false); }
    };

    const setDemo = () => { setForm({ email: 'demo@nexabank.in', password: 'Demo@1234' }); setErrors({}); };

    return (
        <div className={styles.authPage}>
            <div className={styles.leftPanel}>
                <div className={styles.brandSection}>
                    <div className={styles.logo}>
                        <div className={styles.logoIcon}><Building2 size={24} color="white" /></div>
                        <span className={styles.logoText}>NexaBank</span>
                    </div>
                    <h1 className={styles.heroTitle}>Smarter Banking.<br />Cleaner Data.<br />Better Decisions.</h1>
                    <p className={styles.heroSub}>India&apos;s most intelligent banking platform — combining real-time transaction management with enterprise-grade data quality monitoring.</p>
                    <div className={styles.featureList}>
                        {[
                            { Icon: Zap, text: 'NEFT / RTGS / IMPS Transfers' },
                            { Icon: BarChart2, text: 'Real-Time Data Quality Monitoring' },
                            { Icon: ShieldCheck, text: 'RBI &amp; SEBI Compliant Security' },
                        ].map((f, i) => (
                            <div key={i} className={styles.featureItem}>
                                <div className={styles.featureIconWrap}><f.Icon size={15} /></div>
                                <span dangerouslySetInnerHTML={{ __html: f.text }} />
                            </div>
                        ))}
                    </div>
                    <div className={styles.trustBadges}>
                        <span className={styles.trustBadge}>256-bit SSL</span>
                        <span className={styles.trustBadge}>RBI Compliant</span>
                        <span className={styles.trustBadge}>IMPS 24x7</span>
                    </div>
                </div>
            </div>

            <div className={styles.rightPanel}>
                <div className={styles.formCard}>
                    <div className={styles.bankStrip} />
                    <div className={styles.formHeader}>
                        <h2 className={styles.formTitle}>Net Banking Login</h2>
                        <p className={styles.formSub}>Enter your customer credentials to access your account.</p>
                    </div>

                    {errors.general && (
                        <div className="alert alert-danger" style={{ marginBottom: '20px' }}>
                            {errors.general}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className={styles.form} noValidate>
                        <div className="form-group">
                            <label className="form-label">Email / Customer ID</label>
                            <div className="input-group">
                                <span className="input-prefix"><Mail size={15} /></span>
                                <input type="email" className={`form-input has-prefix ${errors.email ? 'error' : ''}`}
                                    placeholder="your@email.com" value={form.email}
                                    onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors({}); }} />
                            </div>
                            {errors.email && <span className="form-error">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password / MPIN</label>
                            <div className="input-group">
                                <span className="input-prefix"><Lock size={15} /></span>
                                <input type={showPwd ? 'text' : 'password'}
                                    className={`form-input has-prefix ${errors.password ? 'error' : ''}`}
                                    style={{ paddingRight: '42px' }} placeholder="Enter your password"
                                    value={form.password}
                                    onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors({}); }} />
                                <button type="button" className={styles.pwdToggle} onClick={() => setShowPwd(s => !s)}>
                                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                            {errors.password && <span className="form-error">{errors.password}</span>}
                        </div>

                        <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: '8px' }}>
                            {loading ? <><span className="spinner" /> Signing in...</> : 'Login to Net Banking'}
                        </button>
                    </form>

                    <div className={styles.demoBox}>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                            New here? Use the demo account to explore all features:
                        </p>
                        <button className="btn btn-ghost btn-sm btn-full" onClick={setDemo}>Use Demo Account</button>
                    </div>

                    <div className={styles.divider}><span>or</span></div>
                    <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            New customer?{' '}
                            <a href="/register" style={{ color: 'var(--primary)', fontWeight: '600' }}>Open Account</a>
                        </span>
                    </div>
                    <div className={styles.secureNote}>
                        <ShieldCheck size={13} />
                        <span>Secured with 256-bit SSL encryption. Your data is safe.</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
