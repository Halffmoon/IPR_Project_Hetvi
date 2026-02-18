import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';

export default function LoginPage() {
    const { connectWallet, connectDemo, isConnecting, error, DEMO_ACCOUNTS } = useWeb3();
    const navigate = useNavigate();
    const [tab, setTab] = useState('login'); // 'login' | 'register'
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [demoAccount, setDemoAccount] = useState(DEMO_ACCOUNTS[0]);
    const [localError, setLocalError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleMetaMask = async () => {
        setLocalError('');
        try {
            await connectWallet();
            navigate('/dashboard');
        } catch (err) {
            setLocalError(err.message);
        }
    };

    const handleDemo = () => {
        const displayName = name || 'Demo User';
        connectDemo(demoAccount, displayName);
        navigate('/dashboard');
    };

    const handleRegister = (e) => {
        e.preventDefault();
        if (!name.trim()) { setLocalError('Please enter your name'); return; }
        connectDemo(demoAccount, name);
        navigate('/dashboard');
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            background: 'linear-gradient(135deg, #002060 0%, #003580 50%, #004aad 100%)',
        }}>
            {/* Left Panel */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '60px',
                color: 'white',
                maxWidth: '560px',
            }}>
                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}>
                    <div style={{
                        width: 52, height: 52,
                        background: '#FF6B00',
                        borderRadius: 12,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.6rem',
                        boxShadow: '0 4px 20px rgba(255,107,0,0.4)',
                    }}>🔗</div>
                    <div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>BlockDMS</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.6, letterSpacing: 1 }}>SECURE DOCUMENT VAULT</div>
                    </div>
                </div>

                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.2, marginBottom: 20, color: 'white' }}>
                    Your Documents,<br />
                    <span style={{ color: '#FF6B00' }}>Secured Forever</span>
                </h1>
                <p style={{ fontSize: '1rem', opacity: 0.75, lineHeight: 1.7, marginBottom: 40, color: 'rgba(255,255,255,0.8)' }}>
                    A decentralized document management system powered by blockchain technology.
                    Store, verify, and share documents with immutable security and multi-party approval.
                </p>

                {/* Feature Pills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {['🔒 Immutable Storage', '✅ Multi-user Approval', '🌐 IPFS Powered', '🔑 Wallet Auth'].map(f => (
                        <div key={f} style={{
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: 20,
                            padding: '6px 14px',
                            fontSize: '0.8rem',
                            color: 'rgba(255,255,255,0.85)',
                        }}>{f}</div>
                    ))}
                </div>

                {/* DigiLocker inspiration note */}
                <div style={{
                    marginTop: 48,
                    padding: '14px 18px',
                    background: 'rgba(255,255,255,0.07)',
                    borderRadius: 10,
                    borderLeft: '3px solid #FF6B00',
                    fontSize: '0.8rem',
                    color: 'rgba(255,255,255,0.65)',
                }}>
                    🇮🇳 Inspired by DigiLocker — India's national digital document platform
                </div>
            </div>

            {/* Right Panel - Login Card */}
            <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px',
            }}>
                <div style={{
                    background: 'white',
                    borderRadius: 24,
                    padding: '40px',
                    width: '100%',
                    maxWidth: '440px',
                    boxShadow: '0 25px 80px rgba(0,0,0,0.3)',
                }}>
                    {/* Tabs */}
                    <div style={{
                        display: 'flex',
                        background: '#f0f2f7',
                        borderRadius: 10,
                        padding: 4,
                        marginBottom: 28,
                    }}>
                        {['login', 'register'].map(t => (
                            <button
                                key={t}
                                onClick={() => { setTab(t); setLocalError(''); }}
                                style={{
                                    flex: 1,
                                    padding: '10px',
                                    border: 'none',
                                    borderRadius: 8,
                                    fontWeight: 600,
                                    fontSize: '0.875rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    background: tab === t ? 'white' : 'transparent',
                                    color: tab === t ? '#003580' : '#6b7a99',
                                    boxShadow: tab === t ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                                    fontFamily: 'Inter, sans-serif',
                                }}
                            >
                                {t === 'login' ? '🔑 Login' : '📝 Register'}
                            </button>
                        ))}
                    </div>

                    {tab === 'login' ? (
                        <>
                            <h2 style={{ fontSize: '1.4rem', marginBottom: 6, color: '#1a202c' }}>Welcome Back</h2>
                            <p style={{ fontSize: '0.875rem', color: '#6b7a99', marginBottom: 28 }}>
                                Connect your wallet to access your documents
                            </p>

                            {/* MetaMask Button */}
                            <button
                                onClick={handleMetaMask}
                                disabled={isConnecting}
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    background: '#F6851B',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: 12,
                                    fontWeight: 700,
                                    fontSize: '0.95rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 10,
                                    marginBottom: 16,
                                    boxShadow: '0 4px 16px rgba(246,133,27,0.4)',
                                    fontFamily: 'Inter, sans-serif',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <img
                                    src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
                                    alt="MetaMask"
                                    style={{ width: 24, height: 24 }}
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                                {isConnecting ? 'Connecting...' : 'Connect with MetaMask'}
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
                                <div style={{ flex: 1, height: 1, background: '#e2e6f0' }} />
                                <span style={{ fontSize: '0.75rem', color: '#9aa5be', fontWeight: 600 }}>OR</span>
                                <div style={{ flex: 1, height: 1, background: '#e2e6f0' }} />
                            </div>

                            {/* Demo Mode */}
                            <div style={{
                                background: '#f8f9fc',
                                border: '1.5px dashed #c8d0e0',
                                borderRadius: 12,
                                padding: '18px',
                                marginBottom: 16,
                            }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4a5568', marginBottom: 10 }}>
                                    🎭 Demo Mode (No MetaMask needed)
                                </div>
                                <select
                                    value={demoAccount}
                                    onChange={e => setDemoAccount(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '9px 12px',
                                        border: '1.5px solid #c8d0e0',
                                        borderRadius: 8,
                                        fontSize: '0.78rem',
                                        fontFamily: 'monospace',
                                        marginBottom: 10,
                                        background: 'white',
                                        color: '#2d3748',
                                        outline: 'none',
                                    }}
                                >
                                    {DEMO_ACCOUNTS.map((a, i) => (
                                        <option key={a} value={a}>Account {i + 1}: {a.slice(0, 20)}...</option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleDemo}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        background: '#003580',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: 8,
                                        fontWeight: 600,
                                        fontSize: '0.875rem',
                                        cursor: 'pointer',
                                        fontFamily: 'Inter, sans-serif',
                                    }}
                                >
                                    Enter Demo Mode
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <h2 style={{ fontSize: '1.4rem', marginBottom: 6, color: '#1a202c' }}>Create Account</h2>
                            <p style={{ fontSize: '0.875rem', color: '#6b7a99', marginBottom: 28 }}>
                                Register to start managing your documents on blockchain
                            </p>
                            <form onSubmit={handleRegister}>
                                <div className="form-group">
                                    <label className="form-label">Full Name <span className="required">*</span></label>
                                    <input
                                        className="form-control"
                                        type="text"
                                        placeholder="Enter your full name"
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email Address</label>
                                    <input
                                        className="form-control"
                                        type="email"
                                        placeholder="your@email.com"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Select Demo Wallet</label>
                                    <select
                                        className="form-control"
                                        value={demoAccount}
                                        onChange={e => setDemoAccount(e.target.value)}
                                        style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}
                                    >
                                        {DEMO_ACCOUNTS.map((a, i) => (
                                            <option key={a} value={a}>Account {i + 1}: {a.slice(0, 22)}...</option>
                                        ))}
                                    </select>
                                </div>
                                <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
                                    🚀 Register & Enter
                                </button>
                            </form>
                        </>
                    )}

                    {(localError || error) && (
                        <div className="alert alert-danger" style={{ marginTop: 16 }}>
                            ⚠️ {localError || error}
                        </div>
                    )}

                    <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#9aa5be', marginTop: 20 }}>
                        🔒 Your data is secured by Ethereum blockchain
                    </p>
                </div>
            </div>
        </div>
    );
}
