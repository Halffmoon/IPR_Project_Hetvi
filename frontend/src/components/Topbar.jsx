import React from 'react';
import { useLocation } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { formatAddress } from '../utils/demoStore';

const pageTitles = {
    '/dashboard': 'Dashboard',
    '/documents': 'My Documents',
    '/add-document': 'Add New Document',
    '/approvals': 'Pending Approvals',
    '/profile': 'My Profile',
};

export default function Topbar() {
    const { account, isDemoMode, userName } = useWeb3();
    const location = useLocation();
    const title = pageTitles[location.pathname] || 'BlockDMS';
    const initials = (userName || formatAddress(account) || 'U').slice(0, 2).toUpperCase();

    return (
        <header className="topbar">
            <div>
                <div className="topbar-title">{title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 2 }}>
                    {isDemoMode ? '🎭 Demo Mode' : `Chain ID: 1337`}
                </div>
            </div>
            <div className="topbar-right">
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--gray-700)' }}>
                        {userName || 'Wallet User'}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', fontFamily: 'monospace' }}>
                        {formatAddress(account)}
                    </div>
                </div>
                <div className="topbar-avatar">{initials}</div>
            </div>
        </header>
    );
}
