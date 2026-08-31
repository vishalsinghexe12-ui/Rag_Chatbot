import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import SourceModal from '../Chat/SourceModal';
import { useAuthStore } from '../../store/authStore';

const AppShell = ({ children, showSidebar = true }) => {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {isAuthenticated && showSidebar && <Sidebar />}
        <main className="flex-1 flex flex-col overflow-y-auto min-w-0 bg-gradient-to-b from-slate-950 via-slate-900/30 to-slate-950">
          {children}
        </main>
      </div>

      {/* Global Source Inspection Modal */}
      <SourceModal />
    </div>
  );
};

export default AppShell;
