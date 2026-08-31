import React, { useState, useRef, useEffect } from 'react';
import { useChatStore } from '../../store/chatStore';
import { Send, Sparkles, CornerDownLeft, Loader2 } from 'lucide-react';

const suggestedPrompts = [
  'What is the last date for admission in 2026?',
  'How much are the tuition and hostel fees?',
  'What merit scholarships are available?',
  'When does the semester start and what is the exam schedule?',
  'What are the campus curfew and hostel mess rules?',
];

const ChatInput = () => {
  const [question, setQuestion] = useState('');
  const textareaRef = useRef(null);
  const { sendMessage, isSendingMessage, messages } = useChatStore();

  const handleSend = (e) => {
    e?.preventDefault();
    if (!question.trim() || isSendingMessage) return;

    const q = question;
    setQuestion('');
    sendMessage(q);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [question]);

  return (
    <div
      style={{
        borderTopColor: 'var(--color-border)',
        backgroundColor: 'var(--color-bg-secondary)',
      }}
      className="p-4 border-t space-y-3 transition-colors duration-300"
    >
      {/* Quick Suggested Prompt Pills (show if chat is fresh) */}
      {messages.length === 0 && (
        <div className="space-y-1.5">
          <p
            style={{ color: 'var(--color-text-secondary)' }}
            className="text-[11px] font-semibold flex items-center space-x-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Suggested Questions:</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {suggestedPrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => sendMessage(prompt)}
                style={{
                  backgroundColor: 'var(--color-bg-tertiary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
                className="px-3 py-1.5 rounded-lg border text-xs text-left transition-colors hover:opacity-80"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Box */}
      <form onSubmit={handleSend} className="relative flex items-end space-x-2">
        <div
          style={{
            backgroundColor: 'var(--color-bg-tertiary)',
            borderColor: 'var(--color-border)',
          }}
          className="flex-1 relative rounded-lg border focus-within:ring-2 focus-within:ring-opacity-50 transition-all"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about college admissions, fees, hostel, exams, or courses..."
            disabled={isSendingMessage}
            style={{
              color: 'var(--color-text-primary)',
              backgroundColor: 'transparent',
            }}
            className="w-full px-4 py-3 text-xs sm:text-sm placeholder-opacity-60 focus:outline-none resize-none max-h-36 overflow-y-auto"
          />
        </div>

        <button
          type="submit"
          disabled={!question.trim() || isSendingMessage}
          style={{
            backgroundColor:
              question.trim() && !isSendingMessage
                ? 'var(--color-accent)'
                : 'var(--color-bg-tertiary)',
            color: question.trim() && !isSendingMessage ? 'white' : 'var(--color-text-tertiary)',
            borderColor: 'var(--color-border)',
          }}
          className="h-11 px-4 rounded-lg flex items-center justify-center font-medium text-xs border transition-all hover:opacity-80"
        >
          {isSendingMessage ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </form>

      <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
        <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">Enter</kbd> to send, <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">Shift+Enter</kbd> for new line</span>
        <span>Strictly grounded AI answers • No hallucinations</span>
      </div>
    </div>
  );
};

export default ChatInput;
