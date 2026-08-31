import React, { useState } from 'react';
import SourceCard from './SourceCard';
import { useChatStore } from '../../store/chatStore';
import {
  User,
  Bot,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  FileCheck,
  HelpCircle,
} from 'lucide-react';

const MessageBubble = ({ message }) => {
  const [copied, setCopied] = useState(false);
  const { sendFeedback } = useChatStore();

  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = (type) => {
    sendFeedback(message._id, type);
  };

  return (
    <div
      className={`flex items-start space-x-3 max-w-3xl ${
        isUser ? 'ml-auto flex-row-reverse space-x-reverse' : 'mr-auto'
      }`}
    >
      {/* Avatar */}
      <div
        style={{
          backgroundColor: isUser ? 'var(--color-accent)' : 'var(--color-bg-tertiary)',
          color: isUser ? 'white' : 'var(--color-accent)',
          border: isUser ? 'none' : '1px solid var(--color-border)',
        }}
        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble Content */}
      <div
        style={{
          backgroundColor: isUser ? 'var(--color-accent)' : 'var(--color-bg-secondary)',
          color: isUser ? 'white' : 'var(--color-text-primary)',
          borderColor: isUser ? 'transparent' : 'var(--color-border)',
        }}
        className="space-y-3 p-4 rounded-lg border text-xs sm:text-sm leading-relaxed"
      >
        {/* Assistant Header Badge: Confidence / Unknown Status */}
        {!isUser && (
          <div
            style={{
              borderBottomColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
            className="flex items-center justify-between border-b pb-2 text-[11px]"
          >
            <div className="flex items-center space-x-1.5 font-medium">
              {message.status === 'NO_RELEVANT_INFORMATION' ? (
                <span className="flex items-center">
                  <HelpCircle className="w-3.5 h-3.5 mr-1" />
                  Not Found
                </span>
              ) : (
                <span className="flex items-center">
                  <FileCheck className="w-3.5 h-3.5 mr-1" />
                  Verified
                </span>
              )}
            </div>

            {message.confidenceScore > 0 && (
              <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-tertiary)' }}>
                {Math.round(message.confidenceScore * 100)}% match
              </span>
            )}
          </div>
        )}

        {/* Text Message */}
        <div className="whitespace-pre-wrap font-sans space-y-2">
          {message.content}
        </div>

        {/* Sources Section (for Assistant) */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div
            style={{
              borderTopColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
            className="space-y-2 pt-2 border-t"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider">
              Sources ({message.sources.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {message.sources.map((source, idx) => (
                <SourceCard key={idx} source={source} />
              ))}
            </div>
          </div>
        )}

        {/* Message Footer: Copy & Feedback Actions */}
        {!isUser && (
          <div className="flex items-center justify-between pt-1 text-slate-400 text-[11px]">
            <div className="flex items-center space-x-1">
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
                title="Copy Answer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={() => handleFeedback('positive')}
                className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors ${
                  message.feedbackSubmitted === 'positive'
                    ? 'text-emerald-400 bg-slate-800'
                    : 'hover:text-emerald-400'
                }`}
                title="Helpful"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleFeedback('negative')}
                className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors ${
                  message.feedbackSubmitted === 'negative'
                    ? 'text-rose-400 bg-slate-800'
                    : 'hover:text-rose-400'
                }`}
                title="Not Helpful"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-[10px] text-slate-500">
              {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
