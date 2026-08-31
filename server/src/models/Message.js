const mongoose = require('mongoose');

const sourceSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
    },
    documentName: {
      type: String,
      required: true,
    },
    page: {
      type: Number,
      default: 1,
    },
    snippet: {
      type: String,
      required: true,
    },
    category: {
      type: String,
    },
    score: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    sources: {
      type: [sourceSchema],
      default: [],
    },
    confidenceScore: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['ANSWERED', 'LOW_CONFIDENCE', 'NO_RELEVANT_INFORMATION'],
      default: 'ANSWERED',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Message', messageSchema);
