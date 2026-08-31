import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell from '../components/AppShell/AppShell';
import { useAuthStore } from '../store/authStore';
import {
  GraduationCap,
  Lock,
  Mail,
  User,
  Building,
  ArrowRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';

const departments = [
  'General',
  'Computer Science',
  'Information Technology',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'MBA',
];

export default function Register() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const { register, isLoading, error } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register({ name, email, password, department, role: 'student' });
      router.push('/dashboard');
    } catch (err) {
      // Handled in store
    }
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
              Create Student Account
            </h2>
            <p style={{ color: 'var(--color-text-secondary)' }} className="text-xs">
              Join CampusAI and access college knowledge
            </p>
          </div>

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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label style={{ color: 'var(--color-text-primary)' }} className="block text-xs font-semibold">
                Full Name
              </label>
              <div className="relative">
                <User
                  style={{ color: 'var(--color-text-tertiary)' }}
                  className="w-4 h-4 absolute left-3.5 top-3"
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Johnson"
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
                College Email Address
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
                  placeholder="alex@college.edu"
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
                Department
              </label>
              <div className="relative">
                <Building
                  style={{ color: 'var(--color-text-tertiary)' }}
                  className="w-4 h-4 absolute left-3.5 top-3"
                />
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  style={{
                    backgroundColor: 'var(--color-bg-tertiary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-xs sm:text-sm focus:outline-none transition-colors"
                >
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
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
                  minLength={6}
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
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div style={{ color: 'var(--color-text-secondary)' }} className="text-center text-xs">
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--color-accent)' }} className="font-semibold hover:opacity-80">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
