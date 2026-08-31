import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useChatStore } from '../../store/chatStore';
import {
  Plus,
  MessageSquare,
  Trash2,
  BookOpen,
  Calendar,
  CreditCard,
  Building,
  GraduationCap,
  Award,
  Layers,
  Sparkles,
} from 'lucide-react';

const categories = [
  { name: 'All', icon: Layers },
  { name: 'Admissions', icon: GraduationCap },
  { name: 'Fees', icon: CreditCard },
  { name: 'Academic Calendar', icon: Calendar },
  { name: 'Hostel', icon: Building },
  { name: 'Examinations', icon: BookOpen },
  { name: 'Scholarships', icon: Award },
];

const Sidebar = () => {
  const router = useRouter();
  const {
    conversations,
    currentConversationId,
    fetchConversations,
    startNewChat,
    deleteConversation,
    selectedCategory,
    setSelectedCategory,
  } = useChatStore();

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const handleNewChat = () => {
    startNewChat();
    router.push('/chat');
  };

  const handleDelete = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this conversation?')) {
      deleteConversation(id);
    }
  };

  return (
    <aside className="w-64 sm:w-72 bg-slate-900/50 border-r border-slate-800 flex flex-col h-[calc(100vh-4rem)] p-4 space-y-4">
      {/* New Conversation Button */}
      <button
        onClick={handleNewChat}
        className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-medium text-xs shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98]"
      >
        <Plus className="w-4 h-4" />
        <span>New Conversation</span>
      </button>

      {/* Category Filter Selector */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          Knowledge Domain
        </p>
        <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  isSelected
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'bg-slate-800/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-slate-800/80" />

      {/* Conversations List */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Recent Conversations
          </span>
          <span className="text-[10px] text-slate-500">{conversations.length}</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {conversations.length === 0 ? (
            <div className="text-center py-8 px-2 text-slate-500 text-xs">
              <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-40" />
              No conversations yet. Ask your first question!
            </div>
          ) : (
            conversations.map((conv) => {
              const isActive = currentConversationId === conv._id;
              return (
                <div
                  key={conv._id}
                  onClick={() => router.push(`/chat/${conv._id}`)}
                  className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs transition-all ${
                    isActive
                      ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-200'
                      : 'hover:bg-slate-800/60 text-slate-300 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <MessageSquare
                      className={`w-3.5 h-3.5 flex-shrink-0 ${
                        isActive ? 'text-indigo-400' : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate font-medium">{conv.title || 'Untitled Chat'}</span>
                  </div>

                  <button
                    onClick={(e) => handleDelete(e, conv._id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-400 transition-opacity"
                    title="Delete Chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Grounded AI Badge */}
      <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/15 text-[11px] text-indigo-300/80 flex items-start space-x-2">
        <Sparkles className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-indigo-200">Grounded RAG Pipeline</span>
          <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
            Answers are retrieved strictly from verified campus records.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
