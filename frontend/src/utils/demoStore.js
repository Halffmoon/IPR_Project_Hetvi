// Mock data store for demo mode
// In production, all data comes from the blockchain

export const generateIPFSHash = (fileName) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let hash = 'Qm';
    for (let i = 0; i < 44; i++) {
        hash += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return hash;
};

export const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
};

export const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(
        typeof timestamp === 'bigint' ? Number(timestamp) * 1000 : timestamp
    );
    return date.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });
};

export const getStatusBadge = (doc) => {
    if (doc.completed) return { label: 'Completed', cls: 'badge-completed' };
    const pct = doc.approvalCount / doc.approvers.length;
    if (pct === 0) return { label: 'Pending', cls: 'badge-pending' };
    return { label: 'In Review', cls: 'badge-warning' };
};

// Local demo document store
let _demoDocuments = [
    {
        id: 1,
        name: 'Aadhaar Card',
        description: 'Government issued identity document with biometric data',
        documentNo: 'AADH-2024-001',
        ipfsHash: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
        owner: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        approvers: ['0x70997970C51812dc3A010C7d01b50e0d17dc79C8'],
        approvalCount: 1,
        completed: true,
        timestamp: Date.now() - 86400000 * 3,
    },
    {
        id: 2,
        name: 'Property Deed',
        description: 'Land registration document for Plot No. 42, Sector 7',
        documentNo: 'PROP-2024-042',
        ipfsHash: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
        owner: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        approvers: [
            '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
            '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
        ],
        approvalCount: 1,
        completed: false,
        timestamp: Date.now() - 86400000,
    },
    {
        id: 3,
        name: 'Educational Certificate',
        description: 'Bachelor of Technology degree from IIT Bombay, 2023',
        documentNo: 'EDU-IIT-2023-789',
        ipfsHash: 'QmT5NvUtoM5nWFfrQdVrFtvgfKFmG7Bze5uHLVQhZNeWiq',
        owner: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
        approvers: ['0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'],
        approvalCount: 0,
        completed: false,
        timestamp: Date.now() - 3600000 * 5,
    },
];

let _nextId = 4;

export const demoStore = {
    getDocuments: (account) => {
        return _demoDocuments.filter(
            (d) =>
                d.owner.toLowerCase() === account.toLowerCase() ||
                d.approvers.some((a) => a.toLowerCase() === account.toLowerCase())
        );
    },

    getDocument: (id) => _demoDocuments.find((d) => d.id === id),

    addDocument: (doc) => {
        const newDoc = { ...doc, id: _nextId++ };
        _demoDocuments.push(newDoc);
        return newDoc;
    },

    approveDocument: (docId, approver) => {
        const doc = _demoDocuments.find((d) => d.id === docId);
        if (!doc) return false;
        doc.approvalCount++;
        if (doc.approvalCount >= doc.approvers.length) {
            doc.completed = true;
        }
        return true;
    },

    hasApproved: (docId, approver) => {
        // Simple check - in real app this comes from blockchain
        const doc = _demoDocuments.find((d) => d.id === docId);
        if (!doc) return false;
        // For demo: if approvalCount > 0 and this is the first approver, they approved
        return doc.approvalCount > 0 && doc.approvers[0]?.toLowerCase() === approver.toLowerCase();
    },
};
