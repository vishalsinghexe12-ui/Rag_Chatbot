import React from 'react';
import { Sparkles, Database, Search, Bot } from 'lucide-react';

const TypingIndicator = () => {
  return (
    <div className="flex items-start space-x-3 max-w-2xl animate-fade-in">
      <div
        style={{
          backgroundColor: 'var(--color-bg-tertiary)',
          color: 'var(--color-accent)',
          border: '1px solid var(--color-border)',
        }}
        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
      >
        <Bot className="w-4 h-4" />
      </div>

      <div
        style={{
          backgroundColor: 'var(--color-bg-secondary)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-secondary)',
        }}
        className="p-4 rounded-lg border space-y-2.5"
      >
        <div className="flex items-center space-x-2 text-xs font-medium">
          <Search className="w-3.5 h-3.5 animate-spin" />
          <span>Searching documents & generating response...</span>
        </div>

        <div className="flex items-center space-x-1.5 pt-1">
          <div
            style={{ backgroundColor: 'var(--color-accent)' }}
            className="w-2 h-2 rounded-full animate-bounce [animation-delay:-0.3s]"
          ></div>
          <div
            style={{ backgroundColor: 'var(--color-accent)', opacity: 0.7 }}
            className="w-2 h-2 rounded-full animate-bounce [animation-delay:-0.15s]"
          ></div>
          <div
            style={{ backgroundColor: 'var(--color-accent)', opacity: 0.5 }}
            className="w-2 h-2 rounded-full animate-bounce"
          ></div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
