'use client';
import { useState, useCallback, useEffect } from 'react';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import { DIRTY_DATASET_CSV, VALIDATION_RULES } from '@/data/sampleDirtyData';
import {
    CheckSquare, Wand2, UploadCloud, FileText,
    Download, ShieldCheck, AlertCircle, CheckCircle2, XCircle, Search, Layers
} from 'lucide-react';

function validateRow(row, idx, allRows) {
    const results = [];
    const addResult = (ruleId, field, status, reason, original) => {
        results.push({ row: idx + 1, ruleId, field, status, reason, original });
    };

    const ids = allRows.map(r => r.id);

    VALIDATION_RULES.forEach(rule => {
        const value = row[rule.field]?.toString().trim() ?? '';

        switch (rule.id) {
            case 'R001':
                if (ids.indexOf(row.id) !== idx) addResult(rule.id, rule.field, 'FAIL', 'Duplicate trace ID detected', row.id);
                else addResult(rule.id, rule.field, 'PASS', 'Unique sequence', row.id);
                break;
            case 'R002':
                if (!row.date) { addResult(rule.id, rule.field, 'FAIL', 'Timestamp missing', ''); break; }
                const d = new Date(row.date);
                if (isNaN(d.getTime())) addResult(rule.id, rule.field, 'FAIL', 'Invalid timestamp formatting', row.date);
                else if (d > new Date()) addResult(rule.id, rule.field, 'WARN', 'Future-dated ledger entry', row.date);
                else addResult(rule.id, rule.field, 'PASS', 'Timestamp validated', row.date);
                break;
            case 'R003':
                if (!row.amount && row.amount !== 0) { addResult(rule.id, rule.field, 'FAIL', 'Principal amount missing', ''); break; }
                const amt = parseFloat(row.amount);
                if (isNaN(amt)) addResult(rule.id, rule.field, 'FAIL', 'Invalid numeric character', row.amount);
                else if (amt <= 0) addResult(rule.id, rule.field, 'FAIL', amt === 0 ? 'Zero denomination' : 'Negative denomination', row.amount);
                else addResult(rule.id, rule.field, 'PASS', 'Valid denomination', row.amount);
                break;
            case 'R004':
                const a = parseFloat(row.amount);
                if (!isNaN(a) && a > 1000000) addResult(rule.id, rule.field, 'WARN', `Volume outlier: ₹${a.toLocaleString('en-IN')}`, row.amount);
                else if (!isNaN(a)) addResult(rule.id, rule.field, 'PASS', 'Within standard deviations', row.amount);
                break;
            case 'R005':
                if (!['CREDIT', 'DEBIT'].includes(row.type?.toUpperCase())) addResult(rule.id, rule.field, 'FAIL', `Invalid classification: "${row.type}"`, row.type);
                else addResult(rule.id, rule.field, 'PASS', 'Standard classification', row.type);
                break;
            case 'R006':
                if (!row.status || row.status.trim() === '') addResult(rule.id, rule.field, 'FAIL', 'Clearance status missing', '');
                else addResult(rule.id, rule.field, 'PASS', 'Clearance mapped', row.status);
                break;
            case 'R007':
                if (!row.account || row.account.trim() === '') { addResult(rule.id, rule.field, 'FAIL', 'A/C indentifier missing', ''); break; }
                if (!/^\d{9,18}$/.test(row.account.trim())) addResult(rule.id, rule.field, 'FAIL', `Invalid A/C format: ${row.account}`, row.account);
                else addResult(rule.id, rule.field, 'PASS', 'A/C schema validated', row.account);
                break;
            case 'R008':
                if (!row.ifsc || row.ifsc.trim() === '') { addResult(rule.id, rule.field, 'WARN', 'Routing code omitted', ''); break; }
                if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(row.ifsc.trim())) addResult(rule.id, rule.field, 'FAIL', `Invalid Routing: ${row.ifsc}`, row.ifsc);
                else addResult(rule.id, rule.field, 'PASS', 'Routing code verified', row.ifsc);
                break;
            case 'R009':
                if (!row.date || row.date.trim() === '') addResult(rule.id, rule.field, 'FAIL', 'Required timestamp lacking', '');
                break;
            case 'R010':
                if (!row.amount && row.amount !== 0) addResult(rule.id, rule.field, 'FAIL', 'Required principal lacking', '');
                break;
        }
    });
    return results;
}

export default function DataVerifierPage() {
    const [rows, setRows] = useState([]);
    const [results, setRes] = useState([]);
    const [filter, setFilter] = useState('All');
    const [fileName, setFn] = useState('');
    const [mounted, setMnt] = useState(false);

    useEffect(() => { setMnt(true); }, []);

    const runValidation = useCallback((data, name) => {
        const allResults = data.flatMap((row, idx) => validateRow(row, idx, data));
        setRows(data); setRes(allResults); setFn(name);
        toast.success(`Verification cycle complete for ${data.length} records`);
    }, []);

    const handleFile = (e) => {
        const file = e.target.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            const r = Papa.parse(ev.target.result, { header: true, skipEmptyLines: true, transformHeader: h => h.trim() });
            if (r.errors.length) { toast.error('Format parsing sequence failed'); return; }
            runValidation(r.data, file.name);
        };
        reader.readAsText(file);
    };

    const loadAndValidateSample = () => {
        const r = Papa.parse(DIRTY_DATASET_CSV, { header: true, skipEmptyLines: true, transformHeader: h => h.trim() });
        runValidation(r.data, 'sample_dirty_ledger.csv');
    };

    const exportReport = () => {
        const filtered = results.filter(r => filter === 'All' || r.status === filter);
        const csv = Papa.unparse(filtered.map(r => ({
            'Row Index': r.row, 'Policy ID': r.ruleId, 'Target Attr': r.field,
            'Clearance': r.status, 'Diagnostic Note': r.reason, 'Ingested Value': r.original
        })));
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `compliance_report_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click(); URL.revokeObjectURL(url);
        toast.success('Auditor report securely exported');
    };

    const rowResults = rows.map((_, i) => {
        const rowRes = results.filter(r => r.row === i + 1);
        const status = rowRes.some(r => r.status === 'FAIL') ? 'FAIL' : rowRes.some(r => r.status === 'WARN') ? 'WARN' : 'PASS';
        return { ...rows[i], rowNum: i + 1, rowStatus: status, issues: rowRes.filter(r => r.status !== 'PASS') };
    });

    const filteredRows = rowResults.filter(r =>
        (filter === 'All' || r.rowStatus === filter)
    );

    if (!mounted) return null;

    return (
        <div className="animate-fade-in-up">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
                <div>
                    <h1 className="page-title">Compliance Verifier</h1>
                    <p className="page-subtitle">Strict heuristic engine mapping each transaction to {VALIDATION_RULES.length} RBI-mandated data governance rules</p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                    {results.length > 0 && (
                        <button className="btn btn-ghost" onClick={exportReport}>
                            <Download size={15} /> Save Report
                        </button>
                    )}
                    <a href="/data-cleaner" className="btn btn-outline" style={{ background: 'white' }}>
                        <Wand2 size={15} /> Auto-Cleaner
                    </a>
                </div>
            </div>

            <div className="card" style={{ marginBottom: 24, padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                    <ShieldCheck size={20} color="var(--primary)" />
                    <h3 className="card-title" style={{ margin: 0 }}>Active Governance Rules</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
                    {VALIDATION_RULES.map(r => (
                        <div key={r.id} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                            <div style={{ background: 'var(--primary)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700, fontFamily: 'monospace', letterSpacing: '0.05em' }}>
                                {r.id}
                            </div>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: 2 }}>
                                    {r.rule} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>→ attr: {r.field}</span>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)', lineHeight: 1.4 }}>{r.description}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {results.length === 0 && (
                <div className="card" style={{ textAlign: 'center', padding: '60px 48px', maxWidth: 800, margin: '0 auto', borderStyle: 'dashed', borderWidth: 2 }}>
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary-50)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                        <FileText size={40} />
                    </div>
                    <h3 style={{ marginBottom: 12, fontSize: '1.4rem' }}>Ingest Ledger for Verification</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 32, maxWidth: 520, margin: '0 auto 32px', lineHeight: 1.6 }}>
                        Upload your transaction matrix in CSV format. The compliance engine will map every vector against the active governance checklist and produce a deterministic audit report.
                    </p>
                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                        <label className="btn btn-primary btn-lg" style={{ cursor: 'pointer', padding: '14px 32px' }}>
                            <UploadCloud size={18} /> Select CSV Source
                            <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFile} />
                        </label>
                        <button className="btn btn-outline btn-lg" onClick={loadAndValidateSample} style={{ padding: '14px 32px' }}>
                            <Layers size={18} /> Run Included Diagnostic Data
                        </button>
                    </div>
                </div>
            )}

            {results.length > 0 && (
                <>
                    <div className="grid grid-4 stagger" style={{ marginBottom: 28 }}>
                        {[
                            { label: 'Ingested Vectors', value: rows.length, Icon: FileText, color: 'var(--info)', bg: 'var(--info-bg)' },
                            { label: 'Cleared (PASS)', value: rowResults.filter(r => r.rowStatus === 'PASS').length, Icon: CheckCircle2, color: 'var(--success)', bg: 'var(--success-bg)' },
                            { label: 'Flagged (WARN)', value: rowResults.filter(r => r.rowStatus === 'WARN').length, Icon: AlertCircle, color: 'var(--warning)', bg: 'var(--warning-bg)' },
                            { label: 'Violations (FAIL)', value: rowResults.filter(r => r.rowStatus === 'FAIL').length, Icon: XCircle, color: 'var(--danger)', bg: 'var(--danger-bg)' },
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

                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid var(--border)', padding: '20px 24px', margin: 0 }}>
                            <div>
                                <div className="card-title" style={{ margin: 0 }}>Audit Trail — {fileName}</div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>Row-level diagnostic validation breakdown</div>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {['All', 'PASS', 'WARN', 'FAIL'].map(f => (
                                    <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ padding: '6px 16px', fontSize: '0.8rem', fontWeight: 600 }}>{f} Clearance</button>
                                ))}
                            </div>
                        </div>
                        <div className="table-container" style={{ border: 'none', borderRadius: 0, maxHeight: 600 }}>
                            <table className="table">
                                <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 10 }}>
                                    <tr>
                                        <th style={{ paddingLeft: 24 }}>Idx</th><th>Audit State</th><th>Reference ID</th><th>Denom</th><th>Date</th><th>Attr</th><th>A/C Node</th><th>IFSC</th><th>Triggered Diagnostics</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRows.length === 0 ? (
                                        <tr><td colSpan={9}><div className="empty-state" style={{ padding: '48px' }}><div className="empty-state-icon" style={{ marginBottom: 12 }}><Search size={32} color="var(--gray-300)" /></div><div className="empty-state-title">No vectors satisfy filter criteria</div></div></td></tr>
                                    ) : filteredRows.slice(0, 30).map((row, i) => (
                                        <tr key={i}>
                                            <td style={{ fontWeight: 700, color: 'var(--text-main)', paddingLeft: 24 }}>#{row.rowNum}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    {row.rowStatus === 'PASS' ? <CheckCircle2 size={14} color="var(--success)" /> : row.rowStatus === 'WARN' ? <AlertCircle size={14} color="var(--warning)" /> : <XCircle size={14} color="var(--danger)" />}
                                                    <span className={`badge ${row.rowStatus === 'PASS' ? 'badge-success' : row.rowStatus === 'WARN' ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.65rem' }}>
                                                        {row.rowStatus}
                                                    </span>
                                                </div>
                                            </td>
                                            <td style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--text-sub)' }}>{row.id}</td>
                                            <td style={{ fontWeight: 600, color: parseFloat(row.amount) > 0 ? 'var(--success)' : 'var(--danger)', fontSize: '0.85rem' }}>{row.amount}</td>
                                            <td style={{ fontSize: '0.78rem', color: 'var(--text-sub)' }}>{row.date?.slice(0, 10)}</td>
                                            <td><span className="badge badge-primary" style={{ fontSize: '0.68rem', backgroundColor: 'var(--primary-50)' }}>{row.type}</span></td>
                                            <td style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--text-sub)' }}>{row.account}</td>
                                            <td style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--text-sub)' }}>{row.ifsc}</td>
                                            <td>
                                                {row.issues.length === 0 ? (
                                                    <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)', fontStyle: 'italic' }}>Compliant</span>
                                                ) : row.issues.map((issue, j) => (
                                                    <div key={j} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'flex-start', gap: 8, padding: '4px 0', borderBottom: j !== row.issues.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                                                        <span className={`badge badge-${issue.status === 'FAIL' ? 'danger' : 'warning'}`} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>{issue.ruleId}</span>
                                                        <span style={{ color: 'var(--text-main)', lineHeight: 1.3 }}>{issue.reason}</span>
                                                    </div>
                                                ))}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {filteredRows.length > 30 && (
                            <div style={{ padding: '12px 24px', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--gray-50)', borderTop: '1px solid var(--border)' }}>
                                Showing 30 of {filteredRows.length} flagged records. Compile auditor report for full diagnostic matrix.
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
