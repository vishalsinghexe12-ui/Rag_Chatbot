import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuthStore } from '../../store/authStore';
import { useTheme } from '../../context/ThemeContext';
import {
  GraduationCap,
  LogOut,
  BookOpen,
  MessageSquare,
  BarChart3,
  FileText,
  Moon,
  Sun,
} from 'lucide-react';

const Navbar = () => {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header
      style={{
        borderBottom: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-bg-secondary)',
      }}
      className="sticky top-0 z-40 w-full transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href={isAuthenticated ? '/dashboard' : '/'} className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
          <div
            style={{
              backgroundColor: 'var(--color-bg-tertiary)',
              borderRadius: '8px',
            }}
            className="w-10 h-10 flex items-center justify-center"
          >
            <GraduationCap style={{ color: 'var(--color-accent)' }} className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span style={{ color: 'var(--color-text-primary)' }} className="font-semibold text-lg">
                CampusAI
              </span>
              <span
                style={{
                  backgroundColor: 'var(--color-bg-tertiary)',
                  color: 'var(--color-text-secondary)',
                  borderRadius: '4px',
                  border: '1px solid var(--color-border)',
                }}
                className="px-2 py-0.5 text-xs font-medium"
              >
                RAG 2026
              </span>
            </div>
            <p style={{ color: 'var(--color-text-tertiary)' }} className="text-xs hidden sm:block">
              College Knowledge Assistant
            </p>
          </div>
        </Link>

        {/* Center Navigation Links (if authenticated) */}
        {isAuthenticated && (
          <nav
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              border: '1px solid var(--color-border)',
            }}
            className="hidden md:flex items-center space-x-1 p-1 rounded-lg"
          >
            <Link
              href="/dashboard"
              style={{
                backgroundColor:
                  router.pathname === '/dashboard' ? 'var(--color-accent)' : 'transparent',
                color: router.pathname === '/dashboard' ? 'white' : 'var(--color-text-secondary)',
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/chat"
              style={{
                backgroundColor: router.pathname.startsWith('/chat') ? 'var(--color-accent)' : 'transparent',
                color: router.pathname.startsWith('/chat') ? 'white' : 'var(--color-text-secondary)',
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI Chat</span>
            </Link>

            {user?.role === 'admin' && (
              <>
                <Link
                  href="/documents"
                  style={{
                    backgroundColor: router.pathname.startsWith('/documents')
                      ? 'var(--color-accent)'
                      : 'transparent',
                    color: router.pathname.startsWith('/documents') ? 'white' : 'var(--color-text-secondary)',
                  }}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Documents</span>
                </Link>

                <Link
                  href="/admin"
                  style={{
                    backgroundColor: router.pathname === '/admin' ? 'var(--color-accent)' : 'transparent',
                    color: router.pathname === '/admin' ? 'white' : 'var(--color-text-secondary)',
                  }}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Analytics</span>
                </Link>
              </>
            )}
          </nav>
        )}

        {/* Right Section / User Menu & Theme Toggle */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
            className="w-10 h-10 rounded-lg flex items-center justify-center hover:opacity-80 transition-opacity"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="hidden sm:flex items-center space-x-2 text-right">
                <div>
                  <p style={{ color: 'var(--color-text-primary)' }} className="text-xs font-semibold">
                    {user?.name}
                  </p>
                  <p style={{ color: 'var(--color-text-tertiary)' }} className="text-[10px]">
                    {user?.role === 'admin' ? 'Administrator' : 'Student'}
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                style={{
                  backgroundColor: 'var(--color-bg-primary)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
                className="p-2 rounded-lg hover:text-red-600 hover:border-red-300 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                href="/login"
                style={{ color: 'var(--color-text-secondary)' }}
                className="px-3 py-1.5 text-xs font-medium hover:opacity-80 transition-opacity"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'white',
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg hover:opacity-90 transition-opacity"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
