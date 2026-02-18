import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

const Web3Context = createContext(null);

// Demo mode: simulated accounts for testing without MetaMask
const DEMO_ACCOUNTS = [
    '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
];

export function Web3Provider({ children }) {
    const [account, setAccount] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [contract, setContract] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState(null);
    const [isDemoMode, setIsDemoMode] = useState(false);
    const [chainId, setChainId] = useState(null);
    const [userName, setUserName] = useState('');

    // Load contract ABI + address (fetch at runtime from /public to avoid Vite build-time errors)
    const loadContract = useCallback(async (signerOrProvider) => {
        try {
            const res = await fetch('/contracts/DocumentRegistry.json');
            if (!res.ok) return null;
            const data = await res.json();
            const { address, abi } = data;
            if (!address || !abi) return null;
            return new ethers.Contract(address, abi, signerOrProvider);
        } catch {
            return null;
        }
    }, []);

    // Connect with MetaMask
    const connectWallet = useCallback(async () => {
        setIsConnecting(true);
        setError(null);
        try {
            if (!window.ethereum) {
                throw new Error('MetaMask not found. Please install MetaMask or use Demo Mode.');
            }
            const web3Provider = new ethers.BrowserProvider(window.ethereum);
            await web3Provider.send('eth_requestAccounts', []);
            const web3Signer = await web3Provider.getSigner();
            const address = await web3Signer.getAddress();
            const network = await web3Provider.getNetwork();

            setProvider(web3Provider);
            setSigner(web3Signer);
            setAccount(address);
            setChainId(Number(network.chainId));
            setIsDemoMode(false);

            const contractInstance = await loadContract(web3Signer);
            setContract(contractInstance);

            // Persist session
            localStorage.setItem('dms_account', address);
            localStorage.setItem('dms_demo', 'false');

            return address;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setIsConnecting(false);
        }
    }, [loadContract]);

    // Demo mode login
    const connectDemo = useCallback((selectedAccount = DEMO_ACCOUNTS[0], name = 'Demo User') => {
        setAccount(selectedAccount);
        setIsDemoMode(true);
        setUserName(name);
        setChainId(1337);
        localStorage.setItem('dms_account', selectedAccount);
        localStorage.setItem('dms_demo', 'true');
        localStorage.setItem('dms_username', name);
    }, []);

    const disconnect = useCallback(() => {
        setAccount(null);
        setProvider(null);
        setSigner(null);
        setContract(null);
        setIsDemoMode(false);
        setUserName('');
        localStorage.removeItem('dms_account');
        localStorage.removeItem('dms_demo');
        localStorage.removeItem('dms_username');
    }, []);

    // Restore session on mount
    useEffect(() => {
        const savedAccount = localStorage.getItem('dms_account');
        const savedDemo = localStorage.getItem('dms_demo');
        const savedName = localStorage.getItem('dms_username');

        if (savedAccount && savedDemo === 'true') {
            setAccount(savedAccount);
            setIsDemoMode(true);
            setChainId(1337);
            if (savedName) setUserName(savedName);
        } else if (savedAccount && window.ethereum) {
            // Try to reconnect silently
            connectWallet().catch(() => { });
        }
    }, []);

    // Listen for account/chain changes
    useEffect(() => {
        if (!window.ethereum) return;
        const handleAccountsChanged = (accounts) => {
            if (accounts.length === 0) disconnect();
            else setAccount(accounts[0]);
        };
        const handleChainChanged = () => window.location.reload();
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);
        return () => {
            window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            window.ethereum.removeListener('chainChanged', handleChainChanged);
        };
    }, [disconnect]);

    const value = {
        account,
        provider,
        signer,
        contract,
        isConnecting,
        error,
        isDemoMode,
        chainId,
        userName,
        setUserName,
        connectWallet,
        connectDemo,
        disconnect,
        DEMO_ACCOUNTS,
        isConnected: !!account,
    };

    return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
}

export function useWeb3() {
    const ctx = useContext(Web3Context);
    if (!ctx) throw new Error('useWeb3 must be used inside Web3Provider');
    return ctx;
}

export default Web3Context;
