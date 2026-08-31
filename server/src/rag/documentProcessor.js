const { extractTextFromFile } = require('./textExtractor');
const { chunkDocumentPages } = require('./chunker');
const { generateBatchEmbeddings } = require('./embedder');
const { upsertVectors, deleteVectorsByDocumentId } = require('../services/vectorService');
const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');

/**
 * Process a document through the entire RAG ingestion pipeline
 * @param {string} documentId - MongoDB Document ID
 */
const processDocument = async (documentId) => {
  const doc = await Document.findById(documentId);
  if (!doc) {
    throw new Error(`Document not found with ID: ${documentId}`);
  }

  try {
    // 1. Update Status to PROCESSING
    doc.processingStatus = 'PROCESSING';
    doc.errorMessage = null;
    await doc.save();
    console.log(`[DocumentProcessor] Ingesting document: "${doc.title}" (${doc.originalFileName})`);

    // 2. Extract Text Pages
    const pages = await extractTextFromFile(doc.fileUrl, doc.originalFileName);
    if (!pages || pages.length === 0) {
      throw new Error('No readable text could be extracted from this document.');
    }

    // 3. Chunk Text
    const rawChunks = chunkDocumentPages(pages);
    if (rawChunks.length === 0) {
      throw new Error('Document produced 0 text chunks.');
    }
    console.log(`[DocumentProcessor] Extracted ${pages.length} pages, generated ${rawChunks.length} chunks.`);

    // 4. Generate Embeddings for all chunks
    const chunkTexts = rawChunks.map((c) => c.content);
    const embeddings = await generateBatchEmbeddings(chunkTexts);

    // 5. Clean up any previous chunks / vectors for this document (e.g. on reprocess)
    const existingChunks = await DocumentChunk.find({ documentId: doc._id });
    const existingVectorIds = existingChunks.map((c) => c.vectorId);
    if (existingVectorIds.length > 0) {
      await deleteVectorsByDocumentId(doc._id.toString(), existingVectorIds);
      await DocumentChunk.deleteMany({ documentId: doc._id });
    }

    // 6. Prepare vector objects for Pinecone & MongoDB models
    const vectorsToUpsert = [];
    const dbChunksToInsert = [];

    for (let i = 0; i < rawChunks.length; i++) {
      const chunk = rawChunks[i];
      const vectorId = `doc_${doc._id}_chunk_${chunk.chunkIndex}`;
      const embedding = embeddings[i];

      const metadata = {
        documentId: doc._id.toString(),
        documentTitle: doc.title,
        fileName: doc.originalFileName,
        category: doc.category,
        department: doc.department,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
      };

      vectorsToUpsert.push({
        id: vectorId,
        values: embedding,
        metadata,
      });

      dbChunksToInsert.push({
        documentId: doc._id,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        pageNumber: chunk.pageNumber,
        metadata: {
          documentTitle: doc.title,
          category: doc.category,
          department: doc.department,
          fileName: doc.originalFileName,
        },
        vectorId,
      });
    }

    // 7. Store in Vector Database
    await upsertVectors(vectorsToUpsert);

    // 8. Store chunks in MongoDB
    await DocumentChunk.insertMany(dbChunksToInsert);

    // 9. Update Document to PROCESSED
    doc.processingStatus = 'PROCESSED';
    doc.chunkCount = rawChunks.length;
    await doc.save();

    console.log(`[DocumentProcessor] Successfully processed document: "${doc.title}" with ${rawChunks.length} chunks.`);
    return doc;
  } catch (error) {
    console.error(`[DocumentProcessor] Processing failed for document ${documentId}: ${error.message}`);
    doc.processingStatus = 'FAILED';
    doc.errorMessage = error.message;
    await doc.save();
    throw error;
  }
};

module.exports = {
  processDocument,
};
