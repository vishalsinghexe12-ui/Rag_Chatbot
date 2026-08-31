import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { listDocuments, deleteDocument, reprocessDocument } from '../../services/documentApi';
import {
  FileText,
  Search,
  Filter,
  Trash2,
  RefreshCw,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Loader2,
  ExternalLink,
} from 'lucide-react';

const DocumentList = () => {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchDocs = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await listDocuments({ search, category, status });
      setDocuments(data.documents || []);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setIsLoading(false);
    }
  }, [search, category, status]);

  useEffect(() => {
    fetchDocs();
  }, [fetchDocs]);

  const handleDelete = async (id) => {
    if (confirm('Delete this document and all corresponding vector embeddings from Pinecone?')) {
      setActionLoadingId(id);
      try {
        await deleteDocument(id);
        setDocuments((prev) => prev.filter((d) => d._id !== id));
      } catch (err) {
        alert(err.message || 'Failed to delete document');
      } finally {
        setActionLoadingId(null);
      }
    }
  };

  const handleReprocess = async (id) => {
    setActionLoadingId(id);
    try {
      await reprocessDocument(id);
      fetchDocs();
    } catch (err) {
      alert(err.message || 'Failed to reprocess document');
    } finally {
      setActionLoadingId(null);
    }
  };

  const getStatusBadge = (docStatus) => {
    const baseClasses = "inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-medium border";
    const accentColor = 'var(--color-accent)';
    const bgColor = 'var(--color-bg-tertiary)';
    const textColor = 'var(--color-text-primary)';

    switch (docStatus) {
      case 'PROCESSED':
        return (
          <span style={{ backgroundColor: bgColor, color: accentColor, borderColor: 'var(--color-border)' }} className={baseClasses}>
            <CheckCircle2 className="w-3 h-3" />
            <span>Indexed</span>
          </span>
        );
      case 'PROCESSING':
        return (
          <span style={{ backgroundColor: bgColor, color: accentColor, borderColor: 'var(--color-border)' }} className={baseClasses}>
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Processing</span>
          </span>
        );
      case 'FAILED':
        return (
          <span style={{ backgroundColor: bgColor, color: accentColor, borderColor: 'var(--color-border)' }} className={baseClasses}>
            <AlertTriangle className="w-3 h-3" />
            <span>Failed</span>
          </span>
        );
      default:
        return (
          <span style={{ backgroundColor: bgColor, color: accentColor, borderColor: 'var(--color-border)' }} className={baseClasses}>
            <Clock className="w-3 h-3" />
            <span>Uploaded</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Search and Upload CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 flex flex-col sm:flex-row gap-3">
          {/* Search input */}
          <div className="relative flex-1">
            <Search style={{ color: 'var(--color-text-tertiary)' }} className="w-4 h-4 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              style={{
                backgroundColor: 'var(--color-bg-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-xs sm:text-sm placeholder-opacity-60 focus:outline-none transition-colors"
            />
          </div>

          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              backgroundColor: 'var(--color-bg-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
            className="px-3 py-2.5 rounded-lg border text-xs focus:outline-none transition-colors"
          >
            <option value="All">All Categories</option>
            <option value="Admissions">Admissions</option>
            <option value="Fees">Fees</option>
            <option value="Academic Calendar">Academic Calendar</option>
            <option value="Hostel">Hostel</option>
            <option value="Examinations">Examinations</option>
            <option value="Scholarships">Scholarships</option>
            <option value="Policies">Policies</option>
          </select>
        </div>

        <Link
          href="/documents/upload"
          style={{
            backgroundColor: 'var(--color-accent)',
            color: 'white',
          }}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          <span>Upload</span>
        </Link>
      </div>

      {/* Document Table */}
      <div
        style={{
          backgroundColor: 'var(--color-bg-secondary)',
          borderColor: 'var(--color-border)',
        }}
        className="border rounded-lg overflow-hidden shadow-md"
      >
        {isLoading ? (
          <div style={{ color: 'var(--color-text-tertiary)' }} className="py-16 text-center text-xs flex flex-col items-center justify-center space-y-3">
            <Loader2 style={{ color: 'var(--color-accent)' }} className="w-8 h-8 animate-spin" />
            <span>Loading documents...</span>
          </div>
        ) : documents.length === 0 ? (
          <div style={{ color: 'var(--color-text-tertiary)' }} className="py-16 text-center text-xs space-y-3">
            <FileText style={{ color: 'var(--color-accent)' }} className="w-12 h-12 mx-auto opacity-50" />
            <p style={{ color: 'var(--color-text-primary)' }} className="font-medium">No documents found.</p>
            <p style={{ color: 'var(--color-text-secondary)' }} className="max-w-sm mx-auto">
              Upload PDF, DOCX, or TXT files to build knowledge base.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table style={{ color: 'var(--color-text-secondary)' }} className="w-full text-left text-xs">
              <thead
                style={{
                  backgroundColor: 'var(--color-bg-tertiary)',
                  borderBottomColor: 'var(--color-border)',
                  color: 'var(--color-text-tertiary)',
                }}
                className="uppercase tracking-wider text-[10px] border-b"
              >
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Document</th>
                  <th className="py-3.5 px-4 font-semibold">Category</th>
                  <th className="py-3.5 px-4 font-semibold">Department</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Chunks</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody
                style={{
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
                className="divide-y"
              >
                {documents.map((doc) => (
                  <tr key={doc._id} className="hover:opacity-80 transition-opacity">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div
                          style={{
                            backgroundColor: 'var(--color-bg-tertiary)',
                            color: 'var(--color-accent)',
                          }}
                          className="p-2 rounded-lg"
                        >
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p style={{ color: 'var(--color-text-primary)' }} className="font-semibold text-xs">
                            {doc.title}
                          </p>
                          <p style={{ color: 'var(--color-text-tertiary)' }} className="text-[11px]">
                            {doc.originalFileName} • {(doc.fileSize / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        style={{
                          backgroundColor: 'var(--color-bg-tertiary)',
                          color: 'var(--color-text-primary)',
                        }}
                        className="px-2.5 py-1 rounded-md text-[11px]"
                      >
                        {doc.category}
                      </span>
                    </td>
                    <td style={{ color: 'var(--color-text-secondary)' }} className="py-3.5 px-4">
                      {doc.department || 'General'}
                    </td>
                    <td className="py-3.5 px-4">{getStatusBadge(doc.processingStatus)}</td>
                    <td style={{ color: 'var(--color-text-secondary)' }} className="py-3.5 px-4 font-mono text-[11px]">
                      {doc.chunkCount || 0}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleReprocess(doc._id)}
                          disabled={actionLoadingId === doc._id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                          title="Reprocess RAG Embeddings"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              actionLoadingId === doc._id ? 'animate-spin' : ''
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => handleDelete(doc._id)}
                          disabled={actionLoadingId === doc._id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                          title="Delete Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentList;
