import React from 'react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import DocumentUploadForm from '../../components/Documents/DocumentUploadForm';

export default function DocumentUploadPage() {
  return (
    <ProtectedRoute requireRole="admin">
      <AppShell>
        <div className="p-6 sm:p-8 max-w-5xl w-full mx-auto animate-fade-in">
          <DocumentUploadForm />
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
