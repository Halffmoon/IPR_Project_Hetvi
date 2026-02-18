import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { demoStore, formatAddress, formatDate, getStatusBadge } from '../utils/demoStore';

export default function MyDocuments() {
    const { account } = useWeb3();
    const navigate = useNavigate();
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!account) return;
        setTimeout(() => {
            setDocs(demoStore.getDocuments(account));
            setLoading(false);
        }, 500);
    }, [account]);

    const filtered = docs.filter(d => {
        const status = getStatusBadge(d);
        const matchFilter =
            filter === 'all' ||
            (filter === 'completed' && d.completed) ||
            (filter === 'pending' && !d.completed) ||
            (filter === 'mine' && d.owner.toLowerCase() === account?.toLowerCase());
        const matchSearch =
            !search ||
            d.name.toLowerCase().includes(search.toLowerCase()) ||
            d.documentNo.toLowerCase().includes(search.toLowerCase());
        return matchFilter && matchSearch;
    });

    return (
        <div className="page-content">
            <div className="page-header-row">
                <div>
                    <h1>📂 My Documents</h1>
                    <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
                        All documents you own or are an approver of
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/add-document')}>
                    ➕ Add Document
                </button>
            </div>

            {/* Search + Filter */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
                    <span>🔍</span>
                    <input
                        placeholder="Search by name or document number..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <div className="filter-tabs">
                    {[
                        { key: 'all', label: 'All' },
                        { key: 'mine', label: 'My Uploads' },
                        { key: 'pending', label: 'Pending' },
                        { key: 'completed', label: 'Completed' },
                    ].map(f => (
                        <button
                            key={f.key}
                            className={`filter-tab${filter === f.key ? ' active' : ''}`}
                            onClick={() => setFilter(f.key)}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--gray-400)' }}>
                    <div className="spinner spinner-dark" style={{ margin: '0 auto 16px', width: 32, height: 32, borderWidth: 3 }} />
                    Loading documents from blockchain...
                </div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">📭</div>
                    <h3>{search ? 'No results found' : 'No documents yet'}</h3>
                    <p>{search ? 'Try a different search term' : 'Upload your first document to get started'}</p>
                    {!search && (
                        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/add-document')}>
                            ➕ Add First Document
                        </button>
                    )}
                </div>
            ) : (
                <div className="doc-grid">
                    {filtered.map(doc => {
                        const status = getStatusBadge(doc);
                        const isOwner = doc.owner.toLowerCase() === account?.toLowerCase();
                        const approvalPct = Math.round((doc.approvalCount / doc.approvers.length) * 100);

                        return (
                            <div key={doc.id} className="doc-card" onClick={() => navigate(`/documents/${doc.id}`)}>
                                <div className="doc-card-header">
                                    <div className="doc-icon">📄</div>
                                    <div>
                                        <div className="doc-card-title">{doc.name}</div>
                                        <div className="doc-card-no">#{doc.documentNo}</div>
                                    </div>
                                </div>
                                <div className="doc-card-body">
                                    <div className="doc-meta">
                                        <div className="doc-meta-item">
                                            👤 <strong>{isOwner ? 'You (Owner)' : 'Approver'}</strong>
                                        </div>
                                        <div className="doc-meta-item">
                                            🕐 {formatDate(doc.timestamp)}
                                        </div>
                                        <div className="doc-meta-item">
                                            👥 {doc.approvers.length} approver{doc.approvers.length !== 1 ? 's' : ''}
                                        </div>
                                    </div>

                                    {/* Approval Progress */}
                                    <div className="approval-progress">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: 4 }}>
                                            <span>Approval Progress</span>
                                            <span>{doc.approvalCount}/{doc.approvers.length}</span>
                                        </div>
                                        <div className="progress-bar-container">
                                            <div
                                                className={`progress-bar-fill${doc.completed ? ' complete' : ''}`}
                                                style={{ width: `${approvalPct}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="doc-card-footer">
                                    <span className={`badge ${status.cls}`}>{status.label}</span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>View Details →</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
