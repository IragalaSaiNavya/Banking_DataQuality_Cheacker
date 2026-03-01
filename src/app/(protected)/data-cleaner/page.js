'use client';
import { useState, useCallback, useEffect } from 'react';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import { DIRTY_DATASET_CSV } from '@/data/sampleDirtyData';
import {
    Wand2, CheckSquare, UploadCloud, FileText, AlertTriangle,
    CheckCircle2, Download, RefreshCw, Layers
} from 'lucide-react';

function analyzeData(rows) {
    const issues = [];
    const ids = rows.map(r => r.id);

    rows.forEach((row, idx) => {
        const i = idx + 1;
        const dupIdx = ids.indexOf(row.id);
        if (dupIdx !== idx && dupIdx !== -1) issues.push({ row: i, field: 'id', issue: 'Duplicate', severity: 'HIGH', original: row.id, fix: `${row.id}_DUP${i}` });

        ['amount', 'date', 'type', 'status', 'account'].forEach(f => {
            if (!row[f] || String(row[f]).trim() === '') issues.push({ row: i, field: f, issue: 'Missing Value', severity: 'HIGH', original: '', fix: f === 'status' ? 'UNKNOWN' : f === 'amount' ? '0.00' : 'N/A' });
        });

        Object.entries(row).forEach(([k, v]) => {
            if (typeof v === 'string' && v !== v.trim()) issues.push({ row: i, field: k, issue: 'Extra Whitespace', severity: 'LOW', original: v, fix: v.trim() });
        });

        if (row.amount && isNaN(parseFloat(row.amount))) issues.push({ row: i, field: 'amount', issue: 'Non-Numeric Amount', severity: 'HIGH', original: row.amount, fix: '0.00' });
        if (row.amount && parseFloat(row.amount) < 0) issues.push({ row: i, field: 'amount', issue: 'Negative Amount', severity: 'HIGH', original: row.amount, fix: Math.abs(parseFloat(row.amount)).toFixed(2) });
        if (row.amount && parseFloat(row.amount) === 0) issues.push({ row: i, field: 'amount', issue: 'Zero Amount', severity: 'MEDIUM', original: row.amount, fix: '0.01' });
        if (row.amount && parseFloat(row.amount) > 1000000) issues.push({ row: i, field: 'amount', issue: 'Outlier (>₹10L)', severity: 'MEDIUM', original: row.amount, fix: '10000.00' });

        if (row.date) {
            const d = new Date(row.date);
            if (isNaN(d.getTime())) issues.push({ row: i, field: 'date', issue: 'Invalid Date', severity: 'HIGH', original: row.date, fix: new Date().toISOString().slice(0, 10) + ' 00:00:00' });
            else if (d > new Date()) issues.push({ row: i, field: 'date', issue: 'Future Date', severity: 'MEDIUM', original: row.date, fix: new Date().toISOString().slice(0, 10) + ' 00:00:00' });
        }

        if (row.type && !['CREDIT', 'DEBIT'].includes(row.type)) issues.push({ row: i, field: 'type', issue: 'Wrong Case/Value', severity: 'HIGH', original: row.type, fix: row.type.toUpperCase() });
        if (row.ifsc && row.ifsc.trim() && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(row.ifsc.trim())) issues.push({ row: i, field: 'ifsc', issue: 'Invalid IFSC', severity: 'MEDIUM', original: row.ifsc, fix: 'HDFC0001234' });
        if (row.account && row.account.trim() && !/^\d{9,18}$/.test(row.account.trim())) issues.push({ row: i, field: 'account', issue: 'Invalid Account Number', severity: 'MEDIUM', original: row.account, fix: row.account.trim().padStart(10, '0') });
    });
    return issues;
}

function cleanData(rows, issues) {
    const seen = new Set();
    const issueMap = {};
    issues.forEach(issue => {
        const key = `${issue.row}_${issue.field}`;
        issueMap[key] = issue.fix;
    });

    const cleaned = [];
    rows.forEach((row, idx) => {
        let r = { ...row };
        Object.keys(r).forEach(k => {
            const key = `${idx + 1}_${k}`;
            if (issueMap[key] !== undefined) r[k] = issueMap[key];
            if (typeof r[k] === 'string') r[k] = r[k].trim();
        });
        if (seen.has(r.id)) return;
        seen.add(r.id);
        cleaned.push(r);
    });
    return cleaned;
}

export default function DataCleanerPage() {
    const [rows, setRows] = useState([]);
    const [issues, setIssues] = useState([]);
    const [cleaned, setCleaned] = useState([]);
    const [step, setStep] = useState('idle');
    const [fileName, setFileName] = useState('');
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    const parseCsv = useCallback((csvText, name) => {
        const result = Papa.parse(csvText, { header: true, skipEmptyLines: true, transformHeader: h => h.trim() });
        if (result.errors.length) { toast.error('Error parsing CSV: ' + result.errors[0].message); return; }
        setRows(result.data);
        setFileName(name);
        const found = analyzeData(result.data);
        setIssues(found);
        setCleaned([]);
        setStep('analyzed');
        toast.success(`Analyzed ${result.data.length} records`);
    }, []);

    const handleFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => parseCsv(ev.target.result, file.name);
        reader.readAsText(file);
    };

    const loadSample = () => parseCsv(DIRTY_DATASET_CSV, 'sample_dirty_ledger.csv');

    const handleClean = () => {
        const c = cleanData(rows, issues);
        setCleaned(c);
        setStep('cleaned');
        toast.success(`Sanitization complete. Fixed ${issues.length} anomalies.`);
    };

    const downloadCleaned = () => {
        const csv = Papa.unparse(cleaned);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'sanitized_' + (fileName || 'dataset.csv');
        a.click(); URL.revokeObjectURL(url);
        toast.success('Sanitized dataset exported successfully');
    };

    const reset = () => { setRows([]); setIssues([]); setCleaned([]); setStep('idle'); setFileName(''); };

    const highIssues = issues.filter(i => i.severity === 'HIGH').length;
    const medIssues = issues.filter(i => i.severity === 'MEDIUM').length;
    const lowIssues = issues.filter(i => i.severity === 'LOW').length;

    if (!mounted) return null;

    return (
        <div className="animate-fade-in-up">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
                <div>
                    <h1 className="page-title">Dataset Auto-Sanitization</h1>
                    <p className="page-subtitle">Automatically detect and remediate structural and qualitative anomalies in transaction files</p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                    {step !== 'idle' && (
                        <button className="btn btn-ghost" onClick={reset}>
                            <RefreshCw size={15} /> Reset Session
                        </button>
                    )}
                    <a href="/data-verifier" className="btn btn-outline" style={{ background: 'white' }}>
                        <CheckSquare size={15} /> Compliance Verifier
                    </a>
                </div>
            </div>

            {step === 'idle' && (
                <div className="card" style={{ textAlign: 'center', padding: '60px 48px', maxWidth: 800, margin: '0 auto', borderStyle: 'dashed', borderWidth: 2 }}>
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary-50)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                        <UploadCloud size={40} />
                    </div>
                    <h3 style={{ marginBottom: 12, fontSize: '1.4rem' }}>Upload Ledger File</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 32, maxWidth: 480, margin: '0 auto 32px', lineHeight: 1.6 }}>
                        Upload any structured CSV ledger. The engine will heuristically detect omissions, duplications, syntactical errors, and statistical outliers based on banking norms.
                    </p>
                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                        <label className="btn btn-primary btn-lg" style={{ cursor: 'pointer', padding: '14px 32px' }}>
                            <FileText size={18} /> Select CSV Document
                            <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFile} />
                        </label>
                        <button className="btn btn-outline btn-lg" onClick={loadSample} style={{ padding: '14px 32px' }}>
                            <Layers size={18} /> Inject Test Dataset
                        </button>
                    </div>
                    <div style={{ marginTop: 32, padding: '16px 20px', background: 'var(--info-bg)', border: '1px solid var(--info-border)', borderRadius: 'var(--radius)', fontSize: '0.85rem', color: 'var(--text-sub)', textAlign: 'left', display: 'flex', gap: 12 }}>
                        <AlertTriangle size={20} color="var(--info)" style={{ flexShrink: 0 }} />
                        <div>
                            <strong style={{ color: 'var(--info)', display: 'block', marginBottom: 4 }}>Note on Test Dataset</strong>
                            The injectible dataset contains 40 rows deliberately populated with 20 structural and logical errors (e.g., negative amounts, missing KYC data, duplicate trace IDs) for testing parsing thresholds.
                        </div>
                    </div>
                </div>
            )}

            {(step === 'analyzed' || step === 'cleaned') && (
                <>
                    <div className="grid grid-4 stagger" style={{ marginBottom: 24 }}>
                        {[
                            { label: 'Scanned Records', value: rows.length, Icon: FileText, color: 'var(--info)', bg: 'var(--info-bg)' },
                            { label: 'Anomalies Traced', value: issues.length, Icon: AlertTriangle, color: 'var(--danger)', bg: 'var(--danger-bg)' },
                            { label: 'Critical Errors', value: highIssues, Icon: AlertTriangle, color: 'var(--danger)', bg: 'var(--danger-bg)' },
                            { label: 'Post-Clean Volume', value: step === 'cleaned' ? cleaned.length : '—', Icon: CheckCircle2, color: 'var(--success)', bg: 'var(--success-bg)' },
                        ].map(s => (
                            <div key={s.label} className="card" style={{ padding: '20px', display: 'flex', gap: 16, alignItems: 'center' }}>
                                <div style={{ width: 48, height: 48, borderRadius: 'var(--radius)', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, flexShrink: 0 }}>
                                    <s.Icon size={24} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{s.label}</div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>{s.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="card" style={{ marginBottom: 28, padding: 0, overflow: 'hidden' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid var(--border)', padding: '20px 24px', margin: 0 }}>
                            <div>
                                <div className="card-title" style={{ margin: 0 }}>Diagnostic Log: {fileName}</div>
                                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                                    {[
                                        { label: `High Risk (${highIssues})`, color: 'var(--danger)', bg: 'var(--danger-bg)' },
                                        { label: `Medium Risk (${medIssues})`, color: 'var(--warning)', bg: 'var(--warning-bg)' },
                                        { label: `Low Risk (${lowIssues})`, color: 'var(--info)', bg: 'var(--info-bg)' },
                                    ].map(b => (
                                        <div key={b.label} style={{ padding: '4px 10px', borderRadius: '4px', background: b.bg, color: b.color, fontSize: '0.75rem', fontWeight: 700 }}>{b.label}</div>
                                    ))}
                                    {issues.length === 0 && <span className="badge badge-success">No Anomalies</span>}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12 }}>
                                {step === 'analyzed' && issues.length > 0 && (
                                    <button className="btn btn-primary" onClick={handleClean}>
                                        <Wand2 size={16} /> Auto-Remediate
                                    </button>
                                )}
                                {step === 'cleaned' && (
                                    <button className="btn btn-outline" style={{ background: 'white' }} onClick={downloadCleaned}>
                                        <Download size={16} /> Export Master
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="table-container" style={{ border: 'none', borderRadius: 0, maxHeight: 500 }}>
                            <table className="table">
                                <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 10 }}>
                                    <tr>
                                        <th style={{ paddingLeft: 24 }}>Index</th><th>Attribute</th><th>Anomaly Class</th><th>Impact</th>
                                        <th>Detected State</th><th>Proposed State</th>
                                        {step === 'cleaned' && <th>Verification</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {issues.length === 0 ? (
                                        <tr><td colSpan={7}><div className="empty-state"><div className="empty-state-icon" style={{ marginBottom: 12 }}><CheckCircle2 size={32} color="var(--success)" /></div><div className="empty-state-title">Dataset structurally sound</div></div></td></tr>
                                    ) : issues.map((issue, i) => (
                                        <tr key={i}>
                                            <td style={{ fontWeight: 700, color: 'var(--text-main)', paddingLeft: 24 }}>#{issue.row}</td>
                                            <td><code style={{ background: 'var(--gray-100)', padding: '4px 8px', borderRadius: 4, fontSize: '0.75rem', border: '1px solid var(--gray-200)', color: 'var(--text-sub)' }}>{issue.field}</code></td>
                                            <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>{issue.issue}</td>
                                            <td><span className={`badge badge-${issue.severity === 'HIGH' ? 'danger' : issue.severity === 'MEDIUM' ? 'warning' : 'info'}`} style={{ fontSize: '0.7rem' }}>{issue.severity}</span></td>
                                            <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--danger)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {issue.original || <em style={{ color: 'var(--gray-400)' }}>{"<NULL>"}</em>}
                                            </td>
                                            <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--success)' }}>{issue.fix}</td>
                                            {step === 'cleaned' && <td style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}><CheckCircle2 size={14} /> Resolved</td>}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {step === 'cleaned' && (
                        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                            <div className="card-header" style={{ padding: '20px 24px', margin: 0, borderBottom: '1px solid var(--border)' }}>
                                <div>
                                    <div className="card-title" style={{ margin: 0 }}>Normalized Dataset Matrix</div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Previewing post-remediation schema structure</div>
                                </div>
                                <button className="btn btn-primary btn-sm" onClick={downloadCleaned}>
                                    <Download size={14} /> Export CSV
                                </button>
                            </div>
                            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                                <table className="table" style={{ fontSize: '0.8rem' }}>
                                    <thead><tr>{Object.keys(cleaned[0] || {}).map(k => <th key={k} style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>{k}</th>)}</tr></thead>
                                    <tbody>
                                        {cleaned.slice(0, 15).map((row, i) => (
                                            <tr key={i}>{Object.values(row).map((v, j) => <td key={j} style={{ fontFamily: 'monospace', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</td>)}</tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {cleaned.length > 15 && <div style={{ padding: '12px 24px', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--gray-50)', borderTop: '1px solid var(--border)' }}>Displaying initial 15 of {cleaned.length} records. Complete dataset available via export.</div>}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
