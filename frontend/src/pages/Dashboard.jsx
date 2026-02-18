import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { demoStore, formatAddress, formatDate, getStatusBadge } from '../utils/demoStore';

export default function Dashboard() {
    const { account, isDemoMode, userName } = useWeb3();
    const navigate = useNavigate();
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!account) return;
        setTimeout(() => {
            const myDocs = demoStore.getDocuments(account);
            setDocs(myDocs);
            setLoading(false);
        }, 600);
    }, [account]);

    const totalDocs = docs.length;
    const pendingApprovals = docs.filter(d => !d.completed && d.approvers.some(a => a.toLowerCase() === account?.toLowerCase())).length;
    const completed = docs.filter(d => d.completed).length;
    const myUploads = docs.filter(d => d.owner.toLowerCase() === account?.toLowerCase()).length;

    const stats = [
        { label: 'Total Documents', value: totalDocs, icon: '📄', cls: 'blue' },
        { label: 'Pending Approvals', value: pendingApprovals, icon: '⏳', cls: 'orange' },
        { label: 'Completed', value: completed, icon: '✅', cls: 'green' },
        { label: 'My Uploads', value: myUploads, icon: '📤', cls: 'purple' },
    ];

    const recentDocs = [...docs].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

    return (
        <div className="page-content">
            {/* Welcome Banner */}
            <div style={{
                background: 'linear-gradient(135deg, #003580 0%, #1a4fa0 100%)',
                borderRadius: 16,
                padding: '28px 32px',
                marginBottom: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: 'white',
                boxShadow: '0 4px 20px rgba(0,53,128,0.25)',
            }}>
                <div>
                    <h2 style={{ color: 'white', fontSize: '1.4rem', marginBottom: 6 }}>
                        Welcome back, {userName || formatAddress(account)} 👋
                    </h2>
                    <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.875rem' }}>
                        Manage your blockchain-secured documents from one place
                    </p>
                </div>
                <button
                    className="btn btn-accent btn-lg"
                    onClick={() => navigate('/add-document')}
                >
                    ➕ Add Document
                </button>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                {stats.map(s => (
                    <div key={s.label} className="stat-card">
                        <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
                        <div>
                            <div className="stat-value">{loading ? '—' : s.value}</div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Documents */}
            <div className="table-container">
                <div className="table-header">
                    <h3>📋 Recent Documents</h3>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/documents')}>
                        View All →
                    </button>
                </div>
                {loading ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--gray-400)' }}>
                        <div className="spinner spinner-dark" style={{ margin: '0 auto 12px' }} />
                        Loading documents...
                    </div>
                ) : recentDocs.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📭</div>
                        <h3>No documents yet</h3>
                        <p>Upload your first document to get started</p>
                        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/add-document')}>
                            ➕ Add First Document
                        </button>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Document</th>
                                <th>Doc No.</th>
                                <th>Owner</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentDocs.map(doc => {
                                const status = getStatusBadge(doc);
                                return (
                                    <tr key={doc.id} onClick={() => navigate(`/documents/${doc.id}`)}>
                                        <td>
                                            <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>📄 {doc.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 2 }}>
                                                {doc.description.slice(0, 40)}...
                                            </div>
                                        </td>
                                        <td><code style={{ fontSize: '0.78rem', background: 'var(--gray-100)', padding: '2px 6px', borderRadius: 4 }}>{doc.documentNo}</code></td>
                                        <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{formatAddress(doc.owner)}</td>
                                        <td><span className={`badge ${status.cls}`}>{status.label}</span></td>
                                        <td style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>{formatDate(doc.timestamp)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 24 }}>
                {[
                    { icon: '➕', title: 'Upload Document', desc: 'Add a new document to blockchain', action: () => navigate('/add-document'), color: '#003580' },
                    { icon: '✅', title: 'Pending Approvals', desc: `${pendingApprovals} documents awaiting your approval`, action: () => navigate('/approvals'), color: '#FF6B00' },
                    { icon: '📂', title: 'My Documents', desc: 'View all your documents', action: () => navigate('/documents'), color: '#1a9e5c' },
                ].map(q => (
                    <div
                        key={q.title}
                        onClick={q.action}
                        style={{
                            background: 'white',
                            border: '1px solid var(--gray-200)',
                            borderRadius: 12,
                            padding: '20px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 14,
                        }}
                        onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                        onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
                    >
                        <div style={{
                            width: 44, height: 44,
                            background: q.color + '15',
                            borderRadius: 10,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.3rem', flexShrink: 0,
                        }}>{q.icon}</div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-800)' }}>{q.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: 2 }}>{q.desc}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
