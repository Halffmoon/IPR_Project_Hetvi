# 📄 BlockDMS — Blockchain Document Management System

A decentralized Document Management System built with **Solidity + React**, inspired by DigiLocker.

---

## 🗂 Project Structure

```
hetvi_IPR_blockchain/
├── blockchain/              # Hardhat + Solidity
│   ├── contracts/
│   │   └── DocumentRegistry.sol
│   ├── scripts/
│   │   └── deploy.js
│   └── hardhat.config.js
└── frontend/                # React + Vite
    └── src/
        ├── context/Web3Context.jsx
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── Dashboard.jsx
        │   ├── AddDocument.jsx
        │   ├── MyDocuments.jsx
        │   ├── DocumentDetail.jsx
        │   └── Approvals.jsx
        └── components/
            ├── Sidebar.jsx
            └── Topbar.jsx
```

---

## 🚀 Quick Start

### Option A: Demo Mode (No MetaMask needed)
```bash
cd frontend
npm run dev
# Open http://localhost:5173
# Click "Enter Demo Mode" on the login page
```

### Option B: Full Blockchain Mode

**Terminal 1 — Start local blockchain:**
```bash
cd blockchain
npx hardhat node
```

**Terminal 2 — Deploy contract:**
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```

**Terminal 3 — Start frontend:**
```bash
cd frontend
npm run dev
```

Then configure MetaMask:
- Network: `localhost:8545`
- Chain ID: `1337`
- Import a Hardhat test account using its private key

---

## 🔹 Smart Contract Functions

| Function | Description |
|---|---|
| `createDocument(name, desc, docNo, ipfsHash, approvers[])` | Register new document |
| `approveDocument(docId)` | Sign off as approver |
| `getDocument(docId)` | Fetch document (participants only) |
| `getMyDocumentIds()` | Get all doc IDs for caller |
| `hasAddressApproved(docId, addr)` | Check approval status |

---

## 🔹 Technology Stack

| Layer | Technology |
|---|---|
| Smart Contracts | Solidity 0.8.19 |
| Local Blockchain | Hardhat |
| File Storage | IPFS (simulated) |
| Frontend | React + Vite |
| Web3 | Ethers.js v6 |
| Wallet | MetaMask |

---

## 🔒 Security Features

- Immutable blockchain storage
- Wallet-based authentication
- Role-based access (owner vs approver)
- Multi-user consent required
- Tamper-proof IPFS content hash
- Transparent audit trail via events
