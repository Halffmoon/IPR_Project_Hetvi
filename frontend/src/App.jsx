import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Web3Provider, useWeb3 } from './context/Web3Context';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AddDocument from './pages/AddDocument';
import MyDocuments from './pages/MyDocuments';
import DocumentDetail from './pages/DocumentDetail';
import Approvals from './pages/Approvals';

function ProtectedLayout({ children }) {
  const { isConnected } = useWeb3();
  if (!isConnected) return <Navigate to="/" replace />;
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        {children}
      </div>
    </div>
  );
}

function AppRoutes() {
  const { isConnected } = useWeb3();
  return (
    <Routes>
      <Route
        path="/"
        element={isConnected ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route path="/dashboard" element={
        <ProtectedLayout><Dashboard /></ProtectedLayout>
      } />
      <Route path="/documents" element={
        <ProtectedLayout><MyDocuments /></ProtectedLayout>
      } />
      <Route path="/documents/:id" element={
        <ProtectedLayout><DocumentDetail /></ProtectedLayout>
      } />
      <Route path="/add-document" element={
        <ProtectedLayout><AddDocument /></ProtectedLayout>
      } />
      <Route path="/approvals" element={
        <ProtectedLayout><Approvals /></ProtectedLayout>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Web3Provider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Web3Provider>
  );
}
