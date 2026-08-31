import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { uploadDocument } from '../../services/documentApi';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

const categories = [
  'Admissions',
  'Departments',
  'Courses',
  'Fees',
  'Examinations',
  'Academic Calendar',
  'Hostel',
  'Library',
  'Clubs',
  'Placements',
  'Scholarships',
  'Policies',
  'Events',
  'General',
];

const departments = [
  'General College',
  'Computer Science',
  'Information Technology',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'MBA',
];

const DocumentUploadForm = () => {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Admissions');
  const [department, setDepartment] = useState('General College');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      const allowedExts = ['pdf', 'docx', 'txt'];
      const ext = selected.name.split('.').pop().toLowerCase();
      if (!allowedExts.includes(ext)) {
        setError('Unsupported file type. Please select a PDF, DOCX, or TXT document.');
        setFile(null);
        return;
      }
      setError(null);
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      const allowedExts = ['pdf', 'docx', 'txt'];
      const ext = dropped.name.split('.').pop().toLowerCase();
      if (!allowedExts.includes(ext)) {
        setError('Unsupported file type. Please drop a PDF, DOCX, or TXT document.');
        return;
      }
      setError(null);
      setFile(dropped);
      if (!title) {
        setTitle(dropped.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a file to upload.');
      return;
    }

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('category', category);
    formData.append('department', department);

    try {
      await uploadDocument(formData);
      setSuccess(true);
      setTimeout(() => {
        router.push('/documents');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to upload document.');
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <Link
        href="/documents"
        style={{ color: 'var(--color-accent)' }}
        className="inline-flex items-center space-x-1.5 text-xs transition-opacity hover:opacity-80"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Documents</span>
      </Link>

      <div
        style={{
          backgroundColor: 'var(--color-bg-secondary)',
          borderColor: 'var(--color-border)',
        }}
        className="border rounded-lg p-6 sm:p-8 space-y-6"
      >
        <div>
          <h2 style={{ color: 'var(--color-text-primary)' }} className="text-xl font-bold tracking-tight">
            Upload Document
          </h2>
          <p style={{ color: 'var(--color-text-secondary)' }} className="text-xs mt-1">
            Upload PDF, DOCX, or TXT files. They'll be processed and added to the knowledge base.
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'var(--color-bg-tertiary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
            className="p-3.5 rounded-lg border text-xs flex items-center space-x-2"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            style={{
              backgroundColor: 'var(--color-bg-tertiary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-accent)',
            }}
            className="p-3.5 rounded-lg border text-xs flex items-center space-x-2"
          >
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>Document uploaded! Processing...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Drag & Drop File Zone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            style={{
              backgroundColor: file ? 'var(--color-bg-tertiary)' : 'var(--color-bg-tertiary)',
              borderColor: file ? 'var(--color-accent)' : 'var(--color-border)',
            }}
            className="border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer"
            onClick={() => document.getElementById('file-upload-input').click()}
          >
            <input
              id="file-upload-input"
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleFileChange}
              className="hidden"
            />

            {file ? (
              <div className="space-y-2 flex flex-col items-center">
                <div
                  style={{
                    backgroundColor: 'var(--color-bg-secondary)',
                    color: 'var(--color-accent)',
                    borderColor: 'var(--color-border)',
                  }}
                  className="w-12 h-12 rounded-lg border flex items-center justify-center"
                >
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p style={{ color: 'var(--color-text-primary)' }} className="text-sm font-semibold">
                    {file.name}
                  </p>
                  <p style={{ color: 'var(--color-text-tertiary)' }} className="text-xs">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <span style={{ color: 'var(--color-accent)' }} className="text-[11px] underline">
                  Click or drop to replace
                </span>
              </div>
            ) : (
              <div className="space-y-3 flex flex-col items-center">
                <div
                  style={{
                    backgroundColor: 'var(--color-bg-primary)',
                    color: 'var(--color-accent)',
                    borderColor: 'var(--color-border)',
                  }}
                  className="w-12 h-12 rounded-lg border flex items-center justify-center"
                >
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <p style={{ color: 'var(--color-text-primary)' }} className="text-sm font-medium">
                    Click to browse or drag files here
                  </p>
                  <p style={{ color: 'var(--color-text-secondary)' }} className="text-xs mt-0.5">
                    PDF, DOCX, TXT (up to 15MB)
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Document Title */}
          <div className="space-y-1.5">
            <label style={{ color: 'var(--color-text-primary)' }} className="block text-xs font-semibold">
              Document Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Admissions Guide 2026"
              style={{
                backgroundColor: 'var(--color-bg-tertiary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
              className="w-full px-4 py-2.5 rounded-lg border text-xs sm:text-sm placeholder-opacity-60 focus:outline-none transition-colors"
            />
          </div>

          {/* Category & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label style={{ color: 'var(--color-text-primary)' }} className="block text-xs font-semibold">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  backgroundColor: 'var(--color-bg-tertiary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
                className="w-full px-3 py-2.5 rounded-lg border text-xs focus:outline-none transition-colors"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label style={{ color: 'var(--color-text-primary)' }} className="block text-xs font-semibold">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                style={{
                  backgroundColor: 'var(--color-bg-tertiary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
                className="w-full px-3 py-2.5 rounded-lg border text-xs focus:outline-none transition-colors"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!file || isUploading || success}
            style={{
              backgroundColor: file && !isUploading && !success ? 'var(--color-accent)' : 'var(--color-bg-tertiary)',
              color: file && !isUploading && !success ? 'white' : 'var(--color-text-tertiary)',
            }}
            className="w-full py-3 rounded-lg font-semibold text-xs transition-all flex items-center justify-center space-x-2 hover:opacity-90 disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Upload & Index</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DocumentUploadForm;
