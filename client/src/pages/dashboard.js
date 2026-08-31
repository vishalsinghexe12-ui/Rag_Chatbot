import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell from '../components/AppShell/AppShell';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import {
  GraduationCap,
  MessageSquare,
  Sparkles,
  Calendar,
  CreditCard,
  Building,
  BookOpen,
  Award,
  ArrowRight,
  Shield,
  Clock,
} from 'lucide-react';

const topics = [
  {
    title: 'Admissions 2026',
    desc: 'Application deadlines, eligibility, seat allotment, entrance tests',
    icon: GraduationCap,
    category: 'Admissions',
    prompt: 'What are the admission eligibility requirements and deadlines for 2026?',
    color: 'from-indigo-500/20 to-indigo-600/5 text-indigo-400 border-indigo-500/20',
  },
  {
    title: 'Tuition Fees & Payments',
    desc: 'Department fees, caution deposit, payment schedules & late rules',
    icon: CreditCard,
    category: 'Fees',
    prompt: 'How much are the tuition fees per year and what is the payment schedule?',
    color: 'from-emerald-500/20 to-emerald-600/5 text-emerald-400 border-emerald-500/20',
  },
  {
    title: 'Academic Calendar',
    desc: 'Semester start dates, CIA internals, mid-terms, and winter vacations',
    icon: Calendar,
    category: 'Academic Calendar',
    prompt: 'When does the semester start and what is the mid-semester examination schedule?',
    color: 'from-sky-500/20 to-sky-600/5 text-sky-400 border-sky-500/20',
  },
  {
    title: 'Hostel & Mess Life',
    desc: 'Room allotment, curfew timings, out-pass rules, dining hours',
    icon: Building,
    category: 'Hostel',
    prompt: 'What are the hostel curfew timings, out-pass rules, and mess schedules?',
    color: 'from-amber-500/20 to-amber-600/5 text-amber-400 border-amber-500/20',
  },
  {
    title: 'Exams & Attendance',
    desc: '75% mandatory attendance, CGPA grading scale, re-evaluations',
    icon: BookOpen,
    category: 'Examinations',
    prompt: 'What are the mandatory attendance rules and grading scale for examinations?',
    color: 'from-purple-500/20 to-purple-600/5 text-purple-400 border-purple-500/20',
  },
  {
    title: 'Merit Scholarships',
    desc: "Chancellor's Gold award, Dean's list, Need-based financial aid",
    icon: Award,
    category: 'Scholarships',
    prompt: 'What scholarships and fee waivers are available for students?',
    color: 'from-rose-500/20 to-rose-600/5 text-rose-400 border-rose-500/20',
  },
];

export default function Dashboard() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { conversations, setSelectedCategory, sendMessage, startNewChat } = useChatStore();

  const handleTopicClick = (topic) => {
    setSelectedCategory(topic.category);
    startNewChat();
    router.push('/chat').then(() => {
      sendMessage(topic.prompt);
    });
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-8 animate-fade-in">
          {/* Welcome Banner */}
          <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/20 shadow-2xl">
            <div className="relative z-10 space-y-2 max-w-2xl">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Active Knowledge Base • 2026 Session</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Welcome, {user?.name}! 👋
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Your college assistant is ready. Ask questions about your department ({user?.department || 'General'}), official campus regulations, fee breakdowns, or exam notices.
              </p>
              <div className="pt-3">
                <Link
                  href="/chat"
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Start New Conversation</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Knowledge Exploration Cards */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white tracking-tight">
                  Knowledge Topics
                </h2>
                <p className="text-xs text-slate-400">
                  Click any topic to ask a verified question with one click
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {topics.map((topic, i) => {
                const Icon = topic.icon;
                return (
                  <div
                    key={i}
                    onClick={() => handleTopicClick(topic)}
                    className={`p-5 rounded-2xl bg-gradient-to-br ${topic.color} border backdrop-blur-sm shadow-md cursor-pointer hover:scale-[1.02] transition-all group`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/5">
                        <Icon className="w-5 h-5" />
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </div>
                    <div className="mt-4 space-y-1">
                      <h3 className="font-bold text-slate-100 text-sm">{topic.title}</h3>
                      <p className="text-[11px] text-slate-400 leading-snug">{topic.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Conversations List */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white tracking-tight">
                Your Recent Inquiries
              </h2>
              <Link href="/chat" className="text-xs text-indigo-400 hover:underline">
                View in AI Chat →
              </Link>
            </div>

            <div className="space-y-2">
              {conversations.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs">
                  No conversation history yet. Start asking questions above!
                </div>
              ) : (
                conversations.slice(0, 5).map((conv) => (
                  <Link
                    key={conv._id}
                    href={`/chat/${conv._id}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 hover:border-indigo-500/30 text-xs transition-colors"
                  >
                    <div className="flex items-center space-x-2.5">
                      <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="font-medium text-slate-200">{conv.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {new Date(conv.updatedAt).toLocaleDateString()}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
