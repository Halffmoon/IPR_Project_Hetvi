import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { formatAddress } from '../utils/demoStore';

const navItems = [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/documents', icon: '📄', label: 'My Documents' },
    { to: '/add-document', icon: '➕', label: 'Add Document' },
    { to: '/approvals', icon: '✅', label: 'Pending Approvals' },
];

export default function Sidebar() {
    const { account, disconnect, isDemoMode, userName } = useWeb3();
    const navigate = useNavigate();

    const handleLogout = () => {
        disconnect();
        navigate('/');
    };

    const displayName = userName || formatAddress(account);

    return (
        <aside className="sidebar">
            {/* Logo */}
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon">🔗</div>
                <div className="sidebar-logo-text">
                    BlockDMS
                    <span>Secure Document Vault</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
                <div className="nav-section-title">Main Menu</div>
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                    >
                        <span className="nav-item-icon">{item.icon}</span>
                        {item.label}
                    </NavLink>
                ))}

                <div className="nav-section-title" style={{ marginTop: 16 }}>Account</div>
                <NavLink to="/profile" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                    <span className="nav-item-icon">👤</span>
                    Profile
                </NavLink>
            </nav>

            {/* Wallet Footer */}
            <div className="sidebar-footer">
                {isDemoMode && (
                    <div style={{
                        background: 'rgba(255,107,0,0.15)',
                        border: '1px solid rgba(255,107,0,0.3)',
                        borderRadius: 8,
                        padding: '6px 10px',
                        marginBottom: 10,
                        fontSize: '0.7rem',
                        color: '#ffb74d',
                        textAlign: 'center',
                        fontWeight: 600,
                    }}>
                        🎭 DEMO MODE
                    </div>
                )}
                <div className="wallet-info">
                    <div className="wallet-label">Connected Wallet</div>
                    <div className="wallet-address">{formatAddress(account)}</div>
                    {displayName && (
                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
                            {displayName}
                        </div>
                    )}
                </div>
                <button
                    onClick={handleLogout}
                    className="btn btn-ghost"
                    style={{ width: '100%', marginTop: 10, justifyContent: 'center', fontSize: '0.8rem' }}
                >
                    🚪 Disconnect
                </button>
            </div>
        </aside>
    );
}
