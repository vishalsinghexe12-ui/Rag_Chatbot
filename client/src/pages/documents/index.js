import React from 'react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import DocumentList from '../../components/Documents/DocumentList';

export default function DocumentsPage() {
  return (
    <ProtectedRoute requireRole="admin">
      <AppShell>
        <div className="p-6 sm:p-8 max-w-6xl w-full mx-auto space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              College Knowledge Base Documents
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage, search, inspect, and re-embed college documents across admissions, fees, hostel, and departments.
            </p>
          </div>

          <DocumentList />
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
