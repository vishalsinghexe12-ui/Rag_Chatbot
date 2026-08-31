import React from 'react';
import { useChatStore } from '../../store/chatStore';
import { FileText, ChevronRight, Eye } from 'lucide-react';

const SourceCard = ({ source }) => {
  const { setActiveSourceModal } = useChatStore();

  return (
    <div
      onClick={() => setActiveSourceModal(source)}
      style={{
        backgroundColor: 'var(--color-bg-tertiary)',
        borderColor: 'var(--color-border)',
      }}
      className="group flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all hover:opacity-80"
    >
      <div className="flex items-center space-x-2.5 min-w-0">
        <div
          style={{
            backgroundColor: 'var(--color-bg-primary)',
            color: 'var(--color-accent)',
            borderColor: 'var(--color-border)',
          }}
          className="p-1.5 rounded-lg border"
        >
          <FileText className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <p style={{ color: 'var(--color-text-primary)' }} className="text-xs font-medium truncate">
            {source.documentName}
          </p>
          <div style={{ color: 'var(--color-text-tertiary)' }} className="flex items-center space-x-1.5 text-[10px]">
            <span>Page {source.page || 1}</span>
            <span>•</span>
            <span>{source.category || 'General'}</span>
          </div>
        </div>
      </div>

      <div style={{ color: 'var(--color-text-secondary)' }} className="flex items-center space-x-1 pl-2">
        <span className="text-[10px] font-medium hidden sm:inline">View</span>
        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </div>
  );
};

export default SourceCard;
