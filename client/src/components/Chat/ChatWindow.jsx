import React, { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { useChatStore } from '../../store/chatStore';
import { GraduationCap, AlertCircle } from 'lucide-react';

const ChatWindow = () => {
  const { messages, isSendingMessage, error, clearError } = useChatStore();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSendingMessage]);

  return (
    <div
      style={{ backgroundColor: 'var(--color-bg-primary)' }}
      className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 transition-colors duration-300"
    >
      {/* Error Alert */}
      {error && (
        <div
          style={{
            backgroundColor: 'var(--color-bg-tertiary)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-secondary)',
          }}
          className="p-3 rounded-lg border flex items-center justify-between animate-fade-in"
        >
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
          <button
            onClick={clearError}
            style={{ color: 'var(--color-accent)' }}
            className="text-xs font-medium hover:opacity-80 transition-opacity"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Empty State */}
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-12 space-y-4">
          <div
            style={{
              backgroundColor: 'var(--color-bg-tertiary)',
              color: 'var(--color-accent)',
            }}
            className="w-16 h-16 rounded-lg flex items-center justify-center"
          >
            <GraduationCap className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h2 style={{ color: 'var(--color-text-primary)' }} className="text-xl font-semibold">
              Welcome to CampusAI
            </h2>
            <p style={{ color: 'var(--color-text-secondary)' }} className="text-sm leading-relaxed">
              Ask any question about admissions, academics, fees, hostel, exams, or scholarships.
            </p>
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-bg-tertiary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
            className="inline-flex items-center space-x-2 px-3 py-2 rounded-lg border text-xs"
          >
            <span>✓ Answers based on official college documents</span>
          </div>
        </div>
      ) : (
        /* Messages Stream */
        messages.map((message) => (
          <MessageBubble key={message._id || message.createdAt} message={message} />
        ))
      )}

      {/* Thinking / Searching Indicator */}
      {isSendingMessage && <TypingIndicator />}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatWindow;
