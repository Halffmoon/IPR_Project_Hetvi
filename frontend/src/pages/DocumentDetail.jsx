import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { demoStore, formatAddress, formatDate, getStatusBadge } from '../utils/demoStore';

export default function DocumentDetail() {
    const { id } = useParams();
    const { account, isDemoMode, contract } = useWeb3();
    const navigate = useNavigate();
    const [doc, setDoc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [approving, setApproving] = useState(false);
    const [approved, setApproved] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setTimeout(() => {
            const found = demoStore.getDocument(Number(id));
            setDoc(found);
            if (found && account) {
                setApproved(demoStore.hasApproved(Number(id), account));
            }
            setLoading(false);
        }, 400);
    }, [id, account]);

    const isOwner = doc?.owner?.toLowerCase() === account?.toLowerCase();
    const isApprover = doc?.approvers?.some(a => a.toLowerCase() === account?.toLowerCase());
    const canApprove = isApprover && !approved && !doc?.completed;
    const approvalPct = doc ? Math.round((doc.approvalCount / doc.approvers.length) * 100) : 0;

    const handleApprove = async () => {
        setApproving(true);
        setError('');
        try {
            if (isDemoMode || !contract) {
                await new Promise(r => setTimeout(r, 2000));
                demoStore.approveDocument(Number(id), account);
                const updated = demoStore.getDocument(Number(id));
                setDoc({ ...updated });
                setApproved(true);
            } else {
                const tx = await contract.approveDocument(Number(id));
                await tx.wait();
                setApproved(true);
            }
        } catch (err) {
            setError(err.message || 'Approval failed');
        } finally {
            setApproving(false);
        }
    };

    if (loading) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
                <div style={{ textAlign: 'center', color: 'var(--gray-400)' }}>
                    <div className="spinner spinner-dark" style={{ margin: '0 auto 16px', width: 36, height: 36, borderWidth: 3 }} />
                    Loading document from blockchain...
                </div>
            </div>
        );
    }

    if (!doc) {
        return (
            <div className="page-content">
                <div className="empty-state">
                    <div className="empty-state-icon">❌</div>
                    <h3>Document Not Found</h3>
                    <p>This document doesn't exist or you don't have access</p>
                    <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/documents')}>
                        ← Back to Documents
                    </button>
                </div>
            </div>
        );
    }

    const status = getStatusBadge(doc);

    return (
        <div className="page-content">
            {/* Back */}
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/documents')} style={{ marginBottom: 20 }}>
                ← Back to Documents
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
                {/* Main Info */}
                <div>
                    {/* Header Card */}
                    <div style={{
                        background: 'linear-gradient(135deg, #003580, #1a4fa0)',
                        borderRadius: 16,
                        padding: '28px',
                        color: 'white',
                        marginBottom: 20,
                    }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                <div style={{
                                    width: 52, height: 52,
                                    background: 'rgba(255,255,255,0.15)',
                                    borderRadius: 12,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1.6rem',
                                }}>📄</div>
                                <div>
                                    <h2 style={{ color: 'white', fontSize: '1.3rem', marginBottom: 4 }}>{doc.name}</h2>
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)' }}>#{doc.documentNo}</div>
                                </div>
                            </div>
                            <span className={`badge ${status.cls}`} style={{ flexShrink: 0 }}>{status.label}</span>
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                            {doc.description || 'No description provided'}
                        </p>
                    </div>

                    {/* Metadata */}
                    <div style={{ background: 'white', borderRadius: 16, padding: '24px', border: '1px solid var(--gray-200)', marginBottom: 20 }}>
                        <h4 style={{ marginBottom: 16, color: 'var(--gray-700)' }}>📋 Document Metadata</h4>
                        <div style={{ display: 'grid', gap: 14 }}>
                            {[
                                ['Document ID', `#${doc.id}`],
                                ['Document Number', doc.documentNo],
                                ['Owner', formatAddress(doc.owner) + (isOwner ? ' (You)' : '')],
                                ['Uploaded', formatDate(doc.timestamp)],
                                ['Total Approvers', `${doc.approvers.length} user${doc.approvers.length !== 1 ? 's' : ''}`],
                                ['Approvals Received', `${doc.approvalCount} / ${doc.approvers.length}`],
                            ].map(([k, v]) => (
                                <div key={k} style={{ display: 'flex', borderBottom: '1px solid var(--gray-100)', paddingBottom: 12 }}>
                                    <div style={{ width: 160, fontSize: '0.8rem', fontWeight: 700, color: 'var(--gray-500)', flexShrink: 0 }}>{k}</div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-800)' }}>{v}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* IPFS Hash */}
                    <div style={{ background: 'white', borderRadius: 16, padding: '24px', border: '1px solid var(--gray-200)', marginBottom: 20 }}>
                        <h4 style={{ marginBottom: 12 }}>🌐 IPFS Storage</h4>
                        <div className="hash-display">{doc.ipfsHash}</div>
                        <a
                            href={`https://ipfs.io/ipfs/${doc.ipfsHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm"
                            style={{ marginTop: 12 }}
                        >
                            🔗 View on IPFS Gateway
                        </a>
                    </div>
                </div>

                {/* Right Panel */}
                <div>
                    {/* Approval Action */}
                    {canApprove && (
                        <div style={{
                            background: 'white',
                            borderRadius: 16,
                            padding: '24px',
                            border: '2px solid var(--accent)',
                            marginBottom: 20,
                            boxShadow: '0 4px 20px rgba(255,107,0,0.15)',
                        }}>
                            <h4 style={{ marginBottom: 8, color: 'var(--accent)' }}>⏳ Action Required</h4>
                            <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: 16 }}>
                                Your approval is needed for this document to be finalized on the blockchain.
                            </p>
                            {error && <div className="alert alert-danger" style={{ marginBottom: 12 }}>{error}</div>}
                            <button
                                className="btn btn-success btn-lg"
                                style={{ width: '100%', justifyContent: 'center' }}
                                onClick={handleApprove}
                                disabled={approving}
                            >
                                {approving ? (
                                    <><div className="spinner" /> Signing Transaction...</>
                                ) : '✅ Approve Document'}
                            </button>
                        </div>
                    )}

                    {approved && (
                        <div className="alert alert-success" style={{ marginBottom: 20 }}>
                            ✅ You have approved this document
                        </div>
                    )}

                    {doc.completed && (
                        <div style={{
                            background: 'linear-gradient(135deg, #1a9e5c, #4caf50)',
                            borderRadius: 16,
                            padding: '20px',
                            color: 'white',
                            textAlign: 'center',
                            marginBottom: 20,
                        }}>
                            <div style={{ fontSize: '2rem', marginBottom: 8 }}>🎉</div>
                            <div style={{ fontWeight: 700, marginBottom: 4 }}>Fully Approved!</div>
                            <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>This document is permanently recorded on the blockchain</div>
                        </div>
                    )}

                    {/* Approval Progress */}
                    <div style={{ background: 'white', borderRadius: 16, padding: '24px', border: '1px solid var(--gray-200)', marginBottom: 20 }}>
                        <h4 style={{ marginBottom: 16 }}>👥 Approval Status</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--gray-500)', marginBottom: 6 }}>
                            <span>Progress</span>
                            <span style={{ fontWeight: 700, color: doc.completed ? 'var(--success)' : 'var(--primary)' }}>
                                {approvalPct}%
                            </span>
                        </div>
                        <div className="progress-bar-container" style={{ height: 10, marginBottom: 16 }}>
                            <div
                                className={`progress-bar-fill${doc.completed ? ' complete' : ''}`}
                                style={{ width: `${approvalPct}%` }}
                            />
                        </div>
                        <div className="approver-list">
                            {doc.approvers.map((addr, i) => {
                                const hasApproved = i < doc.approvalCount;
                                return (
                                    <div key={addr} className="approver-item">
                                        <div>
                                            <div className="approver-addr">{formatAddress(addr)}</div>
                                            {addr.toLowerCase() === account?.toLowerCase() && (
                                                <div style={{ fontSize: '0.65rem', color: 'var(--primary)', fontWeight: 600 }}>You</div>
                                            )}
                                        </div>
                                        <span className={`badge ${hasApproved ? 'badge-approved' : 'badge-pending'}`}>
                                            {hasApproved ? '✓ Approved' : '⏳ Pending'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Blockchain Info */}
                    <div style={{ background: 'var(--gray-900)', borderRadius: 16, padding: '20px' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#4ade80', marginBottom: 12, letterSpacing: 1 }}>
                            ⛓ BLOCKCHAIN RECORD
                        </div>
                        {[
                            ['Network', 'Hardhat Local (1337)'],
                            ['Contract', '0xDMS...Registry'],
                            ['Doc ID', `#${doc.id}`],
                            ['Status', doc.completed ? 'FINALIZED' : 'PENDING'],
                        ].map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                <span style={{ fontSize: '0.72rem', color: '#6b7a99' }}>{k}</span>
                                <span style={{ fontSize: '0.72rem', color: '#e2e6f0', fontFamily: 'monospace' }}>{v}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
