import React, { useState, useEffect } from 'react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AnalyticsOverview from '../../components/Admin/AnalyticsOverview';
import UserList from '../../components/Admin/UserList';
import { getAdminStats } from '../../services/adminApi';
import { BarChart3, Users, FileText, Loader2, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' | 'users'

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <ProtectedRoute requireRole="admin">
      <AppShell>
        <div className="p-6 sm:p-8 max-w-6xl w-full mx-auto space-y-6 animate-fade-in">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Campus Knowledge & Analytics Portal
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Real-time monitoring of vector indexing, student queries, and knowledge health
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={fetchStats}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                title="Refresh Analytics"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>

              <Link
                href="/documents/upload"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-colors"
              >
                Upload Document
              </Link>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>RAG Analytics & Vector Health</span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'users'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Student & Admin Users</span>
            </button>
          </div>

          {/* Tab Content */}
          {isLoading && !stats ? (
            <div className="py-20 text-center text-slate-400 text-xs flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              <span>Loading system metrics...</span>
            </div>
          ) : activeTab === 'analytics' ? (
            <AnalyticsOverview stats={stats} />
          ) : (
            <UserList />
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
