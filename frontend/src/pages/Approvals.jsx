import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { demoStore, formatAddress, formatDate } from '../utils/demoStore';

export default function Approvals() {
    const { account, isDemoMode } = useWeb3();
    const navigate = useNavigate();
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!account) return;
        setTimeout(() => {
            const all = demoStore.getDocuments(account);
            // Only docs where I'm an approver and haven't approved yet and not completed
            const pending = all.filter(d =>
                d.approvers.some(a => a.toLowerCase() === account.toLowerCase()) &&
                !d.completed &&
                !demoStore.hasApproved(d.id, account)
            );
            setDocs(pending);
            setLoading(false);
        }, 500);
    }, [account]);

    return (
        <div className="page-content">
            <div className="page-header">
                <h1>✅ Pending Approvals</h1>
                <p>Documents waiting for your signature on the blockchain</p>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--gray-400)' }}>
                    <div className="spinner spinner-dark" style={{ margin: '0 auto 16px', width: 32, height: 32, borderWidth: 3 }} />
                    Checking blockchain for pending approvals...
                </div>
            ) : docs.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">🎉</div>
                    <h3>All caught up!</h3>
                    <p>No documents are waiting for your approval</p>
                    <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => navigate('/documents')}>
                        View All Documents
                    </button>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {docs.map(doc => {
                        const approvalPct = Math.round((doc.approvalCount / doc.approvers.length) * 100);
                        return (
                            <div key={doc.id} style={{
                                background: 'white',
                                borderRadius: 16,
                                border: '1.5px solid var(--accent)',
                                boxShadow: '0 4px 16px rgba(255,107,0,0.1)',
                                overflow: 'hidden',
                            }}>
                                <div style={{
                                    background: 'linear-gradient(90deg, #fff8f0, #fff)',
                                    padding: '16px 24px',
                                    borderBottom: '1px solid #ffe0c0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                }}>
                                    <div style={{ fontSize: '1.5rem' }}>⏳</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, color: 'var(--gray-800)' }}>{doc.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>#{doc.documentNo} · Uploaded by {formatAddress(doc.owner)}</div>
                                    </div>
                                    <span className="badge badge-pending">Awaiting Your Signature</span>
                                </div>
                                <div style={{ padding: '20px 24px' }}>
                                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: 16 }}>
                                        {doc.description || 'No description provided'}
                                    </p>
                                    <div style={{ display: 'flex', gap: 24, marginBottom: 16, flexWrap: 'wrap' }}>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                                            📅 {formatDate(doc.timestamp)}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                                            👥 {doc.approvalCount}/{doc.approvers.length} approvals received
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: 20 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: 4 }}>
                                            <span>Approval Progress</span>
                                            <span>{approvalPct}%</span>
                                        </div>
                                        <div className="progress-bar-container">
                                            <div className="progress-bar-fill" style={{ width: `${approvalPct}%` }} />
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 12 }}>
                                        <button
                                            className="btn btn-success"
                                            onClick={() => navigate(`/documents/${doc.id}`)}
                                        >
                                            ✅ Review & Approve
                                        </button>
                                        <button
                                            className="btn btn-ghost"
                                            onClick={() => navigate(`/documents/${doc.id}`)}
                                        >
                                            👁 View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
