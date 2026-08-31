import React from 'react';
import AppShell from '../components/AppShell/AppShell';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import { useAuthStore } from '../store/authStore';
import { User, Mail, Shield, Building, Key, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="p-6 sm:p-8 max-w-4xl w-full mx-auto space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Account & Settings</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage your personal profile, department, and campus preferences
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center space-x-4 pb-6 border-b border-slate-800">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-indigo-500/20">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{user?.name}</h3>
                <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                  <span>{user?.email}</span>
                  <span>•</span>
                  <span className="capitalize text-indigo-400 font-semibold">{user?.role}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                  Assigned Department
                </span>
                <p className="text-slate-200 font-medium text-sm">
                  {user?.department || 'General College'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                  Role Permissions
                </span>
                <p className="text-slate-200 font-medium text-sm capitalize">
                  {user?.role === 'admin'
                    ? 'Full Knowledge & Document Administration'
                    : 'Verified Student Query Access'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                  Account Status
                </span>
                <p className="text-emerald-400 font-medium text-sm flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4" />
                  <span>Active & Verified</span>
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                  Last Active
                </span>
                <p className="text-slate-200 font-medium text-sm">
                  {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Just now'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
