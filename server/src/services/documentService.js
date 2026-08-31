const fs = require('fs');
const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');
const { processDocument } = require('../rag/documentProcessor');
const { deleteVectorsByDocumentId } = require('./vectorService');

/**
 * List documents with flexible search & filtering
 */
const listDocuments = async ({ search, category, department, status, page = 1, limit = 20 }) => {
  const query = {};

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { originalFileName: { $regex: search, $options: 'i' } },
    ];
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  if (department && department !== 'All') {
    query.department = department;
  }

  if (status && status !== 'All') {
    query.processingStatus = status;
  }

  const skip = (page - 1) * limit;
  const total = await Document.countDocuments(query);
  const documents = await Document.find(query)
    .populate('uploadedBy', 'name email role')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return {
    documents,
    pagination: {
      total,
      page: parseInt(page, 10),
      pages: Math.ceil(total / limit),
      limit: parseInt(limit, 10),
    },
  };
};

/**
 * Get single document by ID
 */
const getDocumentById = async (documentId) => {
  const doc = await Document.findById(documentId).populate('uploadedBy', 'name email role');
  if (!doc) {
    const error = new Error('Document not found.');
    error.code = 'DOCUMENT_NOT_FOUND';
    throw error;
  }

  const chunkCount = await DocumentChunk.countDocuments({ documentId });
  return {
    ...doc.toObject(),
    actualChunkCount: chunkCount,
  };
};

/**
 * Create document record and trigger background ingestion
 */
const uploadAndProcessDocument = async ({ file, title, category, department, userId }) => {
  if (!file) {
    const error = new Error('Please upload a valid document file.');
    error.code = 'INVALID_INPUT';
    throw error;
  }

  const ext = file.originalname.split('.').pop().toLowerCase();

  const doc = await Document.create({
    title: title || file.originalname.replace(/\.[^/.]+$/, ''),
    originalFileName: file.originalname,
    fileUrl: file.path,
    fileType: ext,
    fileSize: file.size,
    category: category || 'General',
    department: department || 'General College',
    uploadedBy: userId,
    processingStatus: 'UPLOADED',
  });

  // Trigger processing asynchronously in background or awaited
  processDocument(doc._id).catch((err) => {
    console.error(`[DocumentService] Ingestion failed for ${doc._id}: ${err.message}`);
  });

  return doc;
};

/**
 * Reprocess an existing document
 */
const reprocessDocument = async (documentId) => {
  const doc = await Document.findById(documentId);
  if (!doc) {
    const error = new Error('Document not found.');
    error.code = 'DOCUMENT_NOT_FOUND';
    throw error;
  }

  processDocument(doc._id).catch((err) => {
    console.error(`[DocumentService] Reprocessing failed for ${doc._id}: ${err.message}`);
  });

  return { message: 'Document reprocessing initiated.', documentId: doc._id };
};

/**
 * Update document metadata
 */
const updateDocumentMetadata = async (documentId, updates) => {
  const doc = await Document.findById(documentId);
  if (!doc) {
    const error = new Error('Document not found.');
    error.code = 'DOCUMENT_NOT_FOUND';
    throw error;
  }

  if (updates.title) doc.title = updates.title;
  if (updates.category) doc.category = updates.category;
  if (updates.department) doc.department = updates.department;

  await doc.save();
  return doc;
};

/**
 * Delete document, chunks, vectors, and physical file
 */
const deleteDocument = async (documentId) => {
  const doc = await Document.findById(documentId);
  if (!doc) {
    const error = new Error('Document not found.');
    error.code = 'DOCUMENT_NOT_FOUND';
    throw error;
  }

  // 1. Delete vectors
  const chunks = await DocumentChunk.find({ documentId: doc._id });
  const vectorIds = chunks.map((c) => c.vectorId);
  if (vectorIds.length > 0) {
    await deleteVectorsByDocumentId(doc._id.toString(), vectorIds);
  }

  // 2. Delete MongoDB Chunks
  await DocumentChunk.deleteMany({ documentId: doc._id });

  // 3. Delete Physical File
  if (fs.existsSync(doc.fileUrl)) {
    try {
      fs.unlinkSync(doc.fileUrl);
    } catch (e) {
      console.warn(`[DocumentService] Could not unlink file: ${doc.fileUrl}`);
    }
  }

  // 4. Delete Document record
  await Document.findByIdAndDelete(doc._id);

  return true;
};

module.exports = {
  listDocuments,
  getDocumentById,
  uploadAndProcessDocument,
  reprocessDocument,
  updateDocumentMetadata,
  deleteDocument,
};
