import React from 'react';
import { useChatStore } from '../../store/chatStore';
import { FileText, X, ExternalLink, Bookmark, CheckCircle2 } from 'lucide-react';

const SourceModal = () => {
  const { activeSourceModal, closeSourceModal } = useChatStore();

  if (!activeSourceModal) return null;

  return (
    <div
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
    >
      <div
        style={{
          backgroundColor: 'var(--color-bg-secondary)',
          borderColor: 'var(--color-border)',
        }}
        className="relative w-full max-w-2xl border rounded-lg shadow-lg overflow-hidden p-6 space-y-4"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div
              style={{
                backgroundColor: 'var(--color-bg-tertiary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-accent)',
              }}
              className="p-2.5 rounded-lg border"
            >
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 style={{ color: 'var(--color-text-primary)' }} className="font-semibold text-base">
                {activeSourceModal.documentName || 'Official Document'}
              </h3>
              <div style={{ color: 'var(--color-text-tertiary)' }} className="flex items-center space-x-2 text-xs mt-0.5">
                <span>Page {activeSourceModal.page || 1}</span>
                <span>•</span>
                <span>{activeSourceModal.category || 'General'}</span>
                {activeSourceModal.score && (
                  <>
                    <span>•</span>
                    <span className="font-medium">
                      Match: {Math.round(activeSourceModal.score * 100)}%
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={closeSourceModal}
            style={{ color: 'var(--color-text-secondary)' }}
            className="p-1.5 rounded-lg hover:opacity-80 transition-opacity"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Verified Snippet */}
        <div
          style={{
            backgroundColor: 'var(--color-bg-tertiary)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-primary)',
          }}
          className="p-4 rounded-lg border space-y-2"
        >
          <div style={{ color: 'var(--color-accent)' }} className="flex items-center space-x-1.5 text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Document Excerpt</span>
          </div>
          <p className="text-xs leading-relaxed whitespace-pre-wrap font-mono">
            {activeSourceModal.snippet}
          </p>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-2">
          <div style={{ color: 'var(--color-text-tertiary)' }} className="flex items-center space-x-1 text-[11px]">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Source for AI response</span>
          </div>

          <button
            onClick={closeSourceModal}
            style={{
              backgroundColor: 'var(--color-accent)',
              color: 'white',
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg transition-opacity hover:opacity-90"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SourceModal;
