import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell from '../components/AppShell/AppShell';
import { useAuthStore } from '../store/authStore';
import {
  GraduationCap,
  Lock,
  Mail,
  ArrowRight,
  Shield,
  User,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error, clearError } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      // Error handled in store
    }
  };

  const handleDemoStudent = () => {
    setEmail('student@college.edu');
    setPassword('Student@123456');
    clearError();
  };

  const handleDemoAdmin = () => {
    setEmail('admin@college.edu');
    setPassword('Admin@123456');
    clearError();
  };

  return (
    <AppShell showSidebar={false}>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
        <div
          style={{
            backgroundColor: 'var(--color-bg-secondary)',
            borderColor: 'var(--color-border)',
          }}
          className="w-full max-w-md border rounded-xl p-6 sm:p-8 space-y-6 transition-colors duration-300"
        >
          {/* Header */}
          <div className="text-center space-y-2">
            <div
              style={{
                backgroundColor: 'var(--color-bg-tertiary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-accent)',
              }}
              className="w-12 h-12 rounded-lg border flex items-center justify-center mx-auto"
            >
              <GraduationCap className="w-6 h-6" />
            </div>
            <h2 style={{ color: 'var(--color-text-primary)' }} className="text-2xl font-bold tracking-tight">
              Sign In to CampusAI
            </h2>
            <p style={{ color: 'var(--color-text-secondary)' }} className="text-xs">
              Access your college knowledge chatbot
            </p>
          </div>

          {/* Quick Demo Account Buttons */}
          <div
            style={{
              backgroundColor: 'var(--color-bg-tertiary)',
              borderColor: 'var(--color-border)',
            }}
            className="p-3.5 rounded-lg border space-y-2"
          >
            <p style={{ color: 'var(--color-text-tertiary)' }} className="text-[11px] font-semibold text-center uppercase tracking-wider">
              ⚡ Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDemoStudent}
                style={{
                  backgroundColor: 'var(--color-bg-primary)',
                  borderColor: 'var(--color-border)',
                }}
                className="p-2 rounded-lg border text-left text-xs transition-opacity hover:opacity-80"
              >
                <div style={{ color: 'var(--color-accent)' }} className="flex items-center space-x-1 font-semibold">
                  <User className="w-3 h-3" />
                  <span>Student</span>
                </div>
                <p style={{ color: 'var(--color-text-tertiary)' }} className="text-[10px] truncate">
                  student@college.edu
                </p>
              </button>

              <button
                type="button"
                onClick={handleDemoAdmin}
                style={{
                  backgroundColor: 'var(--color-bg-primary)',
                  borderColor: 'var(--color-border)',
                }}
                className="p-2 rounded-lg border text-left text-xs transition-opacity hover:opacity-80"
              >
                <div style={{ color: 'var(--color-accent)' }} className="flex items-center space-x-1 font-semibold">
                  <Shield className="w-3 h-3" />
                  <span>Admin</span>
                </div>
                <p style={{ color: 'var(--color-text-tertiary)' }} className="text-[10px] truncate">
                  admin@college.edu
                </p>
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              style={{
                backgroundColor: 'var(--color-bg-tertiary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
              className="p-3.5 rounded-lg border text-xs flex items-center space-x-2"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label style={{ color: 'var(--color-text-primary)' }} className="block text-xs font-semibold">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  style={{ color: 'var(--color-text-tertiary)' }}
                  className="w-4 h-4 absolute left-3.5 top-3"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                  style={{
                    backgroundColor: 'var(--color-bg-tertiary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-xs sm:text-sm placeholder-opacity-60 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label style={{ color: 'var(--color-text-primary)' }} className="block text-xs font-semibold">
                Password
              </label>
              <div className="relative">
                <Lock
                  style={{ color: 'var(--color-text-tertiary)' }}
                  className="w-4 h-4 absolute left-3.5 top-3"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    backgroundColor: 'var(--color-bg-tertiary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-xs sm:text-sm placeholder-opacity-60 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'white',
              }}
              className="w-full py-3 rounded-lg font-semibold text-xs transition-all flex items-center justify-center space-x-2 hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer link */}
          <div style={{ color: 'var(--color-text-secondary)' }} className="text-center text-xs">
            Don't have an account?{' '}
            <Link href="/register" style={{ color: 'var(--color-accent)' }} className="font-semibold hover:opacity-80">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
