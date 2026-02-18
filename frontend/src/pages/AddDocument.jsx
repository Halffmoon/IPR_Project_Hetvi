import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { demoStore, generateIPFSHash } from '../utils/demoStore';

const STEPS = ['Document Info', 'Select Approvers', 'Confirm & Submit'];

export default function AddDocument() {
    const { account, isDemoMode, contract } = useWeb3();
    const navigate = useNavigate();

    const [step, setStep] = useState(0);
    const [form, setForm] = useState({ name: '', description: '', documentNo: '', file: null });
    const [approvers, setApprovers] = useState(['']);
    const [status, setStatus] = useState(null); // null | 'uploading' | 'mining' | 'success' | 'error'
    const [txHash, setTxHash] = useState('');
    const [ipfsHash, setIpfsHash] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const handleFormChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) setForm(f => ({ ...f, file }));
    };

    const addApprover = () => setApprovers(a => [...a, '']);
    const removeApprover = (i) => setApprovers(a => a.filter((_, idx) => idx !== i));
    const updateApprover = (i, val) => setApprovers(a => a.map((v, idx) => idx === i ? val : v));

    const validateStep0 = () => form.name.trim() && form.documentNo.trim();
    const validateStep1 = () => approvers.some(a => a.trim().startsWith('0x') && a.trim().length === 42);

    const handleSubmit = async () => {
        setStatus('uploading');
        setErrorMsg('');

        try {
            // Step 1: Simulate IPFS upload
            await new Promise(r => setTimeout(r, 1500));
            const hash = generateIPFSHash(form.file?.name || form.name);
            setIpfsHash(hash);

            setStatus('mining');

            const validApprovers = approvers.filter(a => a.trim().startsWith('0x') && a.trim().length === 42);

            if (isDemoMode || !contract) {
                // Demo mode
                await new Promise(r => setTimeout(r, 2000));
                const newDoc = demoStore.addDocument({
                    name: form.name,
                    description: form.description,
                    documentNo: form.documentNo,
                    ipfsHash: hash,
                    owner: account,
                    approvers: validApprovers,
                    approvalCount: 0,
                    completed: false,
                    timestamp: Date.now(),
                });
                setTxHash('0x' + Math.random().toString(16).slice(2).padEnd(64, '0'));
                setStatus('success');
            } else {
                // Real blockchain
                const tx = await contract.createDocument(
                    form.name,
                    form.description,
                    form.documentNo,
                    hash,
                    validApprovers
                );
                setTxHash(tx.hash);
                await tx.wait();
                setStatus('success');
            }
        } catch (err) {
            setErrorMsg(err.message || 'Transaction failed');
            setStatus('error');
        }
    };

    if (status === 'success') {
        return (
            <div className="page-content">
                <div style={{
                    maxWidth: 560,
                    margin: '40px auto',
                    background: 'white',
                    borderRadius: 20,
                    padding: '48px',
                    textAlign: 'center',
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid var(--gray-200)',
                }}>
                    <div style={{ fontSize: '4rem', marginBottom: 16 }}>🎉</div>
                    <h2 style={{ color: 'var(--success)', marginBottom: 8 }}>Document Submitted!</h2>
                    <p style={{ color: 'var(--gray-500)', marginBottom: 24 }}>
                        Your document has been uploaded to IPFS and the blockchain transaction has been initiated.
                        Waiting for approvals from selected users.
                    </p>

                    <div className="alert alert-info" style={{ textAlign: 'left', marginBottom: 20 }}>
                        <div>
                            <strong>📋 Transaction Status:</strong><br />
                            Transaction has been initiated. Waiting for approvals.
                        </div>
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gray-500)', marginBottom: 6, textAlign: 'left' }}>
                            IPFS HASH
                        </div>
                        <div className="hash-display">{ipfsHash}</div>
                    </div>

                    {txHash && (
                        <div style={{ marginBottom: 24 }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gray-500)', marginBottom: 6, textAlign: 'left' }}>
                                TRANSACTION HASH
                            </div>
                            <div className="hash-display">{txHash}</div>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                        <button className="btn btn-outline" onClick={() => navigate('/documents')}>
                            📂 View My Documents
                        </button>
                        <button className="btn btn-primary" onClick={() => {
                            setStatus(null); setStep(0);
                            setForm({ name: '', description: '', documentNo: '', file: null });
                            setApprovers(['']); setTxHash(''); setIpfsHash('');
                        }}>
                            ➕ Add Another
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-content">
            <div className="page-header">
                <h1>➕ Add New Document</h1>
                <p>Upload a document to IPFS and register it on the blockchain</p>
            </div>

            {/* Stepper */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, gap: 0 }}>
                {STEPS.map((s, i) => (
                    <React.Fragment key={s}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                                width: 32, height: 32,
                                borderRadius: '50%',
                                background: i <= step ? 'var(--primary)' : 'var(--gray-200)',
                                color: i <= step ? 'white' : 'var(--gray-400)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: 700, fontSize: '0.85rem',
                                transition: 'all 0.3s',
                            }}>
                                {i < step ? '✓' : i + 1}
                            </div>
                            <span style={{
                                fontSize: '0.85rem',
                                fontWeight: i === step ? 700 : 500,
                                color: i === step ? 'var(--primary)' : i < step ? 'var(--success)' : 'var(--gray-400)',
                            }}>{s}</span>
                        </div>
                        {i < STEPS.length - 1 && (
                            <div style={{
                                flex: 1, height: 2,
                                background: i < step ? 'var(--primary)' : 'var(--gray-200)',
                                margin: '0 12px',
                                transition: 'all 0.3s',
                            }} />
                        )}
                    </React.Fragment>
                ))}
            </div>

            <div style={{ maxWidth: 640, background: 'white', borderRadius: 16, padding: '32px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--gray-200)' }}>

                {/* Step 0: Document Info */}
                {step === 0 && (
                    <>
                        <h3 style={{ marginBottom: 24 }}>📄 Document Information</h3>
                        <div className="form-group">
                            <label className="form-label">Document Name <span className="required">*</span></label>
                            <input className="form-control" name="name" placeholder="e.g. Aadhaar Card, Property Deed" value={form.name} onChange={handleFormChange} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Document Number <span className="required">*</span></label>
                            <input className="form-control" name="documentNo" placeholder="e.g. AADH-2024-001" value={form.documentNo} onChange={handleFormChange} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea className="form-control" name="description" placeholder="Brief description of this document..." value={form.description} onChange={handleFormChange} rows={3} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Upload File</label>
                            <div
                                className="upload-zone"
                                onClick={() => document.getElementById('file-input').click()}
                            >
                                <input id="file-input" type="file" style={{ display: 'none' }} onChange={handleFileChange} />
                                <div className="upload-zone-icon">📁</div>
                                {form.file ? (
                                    <div>
                                        <div style={{ fontWeight: 600, color: 'var(--primary)' }}>✅ {form.file.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 4 }}>
                                            {(form.file.size / 1024).toFixed(1)} KB
                                        </div>
                                    </div>
                                ) : (
                                    <div className="upload-zone-text">
                                        <strong>Click to upload</strong> or drag and drop<br />
                                        <span style={{ fontSize: '0.75rem' }}>PDF, DOC, PNG, JPG up to 50MB</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {/* Step 1: Approvers */}
                {step === 1 && (
                    <>
                        <h3 style={{ marginBottom: 8 }}>👥 Select Approvers</h3>
                        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: 24 }}>
                            Add Ethereum addresses of users who must approve this document. All approvers must sign before the document is finalized.
                        </p>
                        {approvers.map((addr, i) => (
                            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                                <input
                                    className="form-control"
                                    placeholder="0x... Ethereum address"
                                    value={addr}
                                    onChange={e => updateApprover(i, e.target.value)}
                                    style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
                                />
                                {approvers.length > 1 && (
                                    <button className="btn btn-danger btn-sm" onClick={() => removeApprover(i)} style={{ flexShrink: 0 }}>✕</button>
                                )}
                            </div>
                        ))}
                        <button className="btn btn-ghost btn-sm" onClick={addApprover} style={{ marginBottom: 20 }}>
                            ➕ Add Another Approver
                        </button>
                        <div className="alert alert-info">
                            <div>
                                <strong>ℹ️ How approval works:</strong><br />
                                Each approver will receive a notification and must call <code>approveDocument()</code> on the smart contract.
                                The document is finalized only when <strong>all approvers</strong> have signed.
                            </div>
                        </div>
                    </>
                )}

                {/* Step 2: Confirm */}
                {step === 2 && (
                    <>
                        <h3 style={{ marginBottom: 20 }}>🔍 Confirm & Submit</h3>
                        <div style={{ background: 'var(--gray-50)', borderRadius: 12, padding: '20px', marginBottom: 20, border: '1px solid var(--gray-200)' }}>
                            <div style={{ display: 'grid', gap: 12 }}>
                                {[
                                    ['Document Name', form.name],
                                    ['Document No.', form.documentNo],
                                    ['Description', form.description || '—'],
                                    ['File', form.file?.name || 'No file selected'],
                                    ['Approvers', approvers.filter(a => a.trim()).join(', ') || '—'],
                                ].map(([k, v]) => (
                                    <div key={k} style={{ display: 'flex', gap: 12 }}>
                                        <div style={{ width: 130, fontSize: '0.8rem', fontWeight: 700, color: 'var(--gray-500)', flexShrink: 0 }}>{k}</div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--gray-800)', wordBreak: 'break-all' }}>{v}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="alert alert-warning">
                            ⚠️ Once submitted, this transaction cannot be reversed. The document will be permanently recorded on the blockchain.
                        </div>

                        {status === 'uploading' && (
                            <div className="alert alert-info">
                                <div className="spinner" style={{ borderTopColor: '#1565c0', borderColor: 'rgba(21,101,192,0.2)' }} />
                                <div>Uploading to IPFS... Generating content hash...</div>
                            </div>
                        )}
                        {status === 'mining' && (
                            <div className="alert alert-info">
                                <div className="spinner" style={{ borderTopColor: '#1565c0', borderColor: 'rgba(21,101,192,0.2)' }} />
                                <div>
                                    <strong>Transaction initiated.</strong><br />
                                    Waiting for blockchain confirmation...
                                </div>
                            </div>
                        )}
                        {status === 'error' && (
                            <div className="alert alert-danger">⚠️ {errorMsg}</div>
                        )}
                    </>
                )}

                {/* Navigation Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--gray-100)' }}>
                    <button
                        className="btn btn-ghost"
                        onClick={() => step === 0 ? navigate('/dashboard') : setStep(s => s - 1)}
                        disabled={status === 'uploading' || status === 'mining'}
                    >
                        ← {step === 0 ? 'Cancel' : 'Back'}
                    </button>
                    {step < 2 ? (
                        <button
                            className="btn btn-primary"
                            onClick={() => setStep(s => s + 1)}
                            disabled={step === 0 ? !validateStep0() : !validateStep1()}
                        >
                            Next →
                        </button>
                    ) : (
                        <button
                            className="btn btn-accent btn-lg"
                            onClick={handleSubmit}
                            disabled={status === 'uploading' || status === 'mining'}
                        >
                            {status === 'uploading' || status === 'mining' ? (
                                <><div className="spinner" /> Processing...</>
                            ) : '🚀 Submit to Blockchain'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
