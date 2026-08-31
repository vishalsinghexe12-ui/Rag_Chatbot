const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');
const Message = require('../models/Message');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const { getVectorStats } = require('./vectorService');

/**
 * Get comprehensive analytics for Admin Dashboard
 */
const getAdminDashboardStats = async () => {
  // Document statistics
  const totalDocuments = await Document.countDocuments();
  const processedDocuments = await Document.countDocuments({ processingStatus: 'PROCESSED' });
  const processingDocuments = await Document.countDocuments({ processingStatus: 'PROCESSING' });
  const failedDocuments = await Document.countDocuments({ processingStatus: 'FAILED' });
  const totalChunks = await DocumentChunk.countDocuments();

  // Chat & Question statistics
  const totalUserQuestions = await Message.countDocuments({ role: 'user' });
  const totalAnswers = await Message.countDocuments({ role: 'assistant' });
  const answeredQuestions = await Message.countDocuments({ role: 'assistant', status: 'ANSWERED' });
  const unknownQuestions = await Message.countDocuments({
    role: 'assistant',
    status: 'NO_RELEVANT_INFORMATION',
  });
  const lowConfidenceQuestions = await Message.countDocuments({
    role: 'assistant',
    status: 'LOW_CONFIDENCE',
  });

  // User statistics
  const totalUsers = await User.countDocuments();
  const totalStudents = await User.countDocuments({ role: 'student' });
  const totalAdmins = await User.countDocuments({ role: 'admin' });
  const totalConversations = await Conversation.countDocuments();

  // Average confidence / retrieval score
  const scoreAggregate = await Message.aggregate([
    { $match: { role: 'assistant', confidenceScore: { $gt: 0 } } },
    { $group: { _id: null, avgScore: { $avg: '$confidenceScore' } } },
  ]);
  const averageRetrievalScore = scoreAggregate.length > 0 ? parseFloat(scoreAggregate[0].avgScore.toFixed(3)) : 0.85;

  // Most asked categories breakdown
  const categoryStats = await Document.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 }, chunks: { $sum: '$chunkCount' } } },
    { $sort: { count: -1 } },
  ]);

  // Recent queries
  const recentMessages = await Message.find({ role: 'user' })
    .populate('userId', 'name email department')
    .sort({ createdAt: -1 })
    .limit(10);

  // Vector store statistics
  const vectorStats = await getVectorStats();

  return {
    documents: {
      total: totalDocuments,
      processed: processedDocuments,
      processing: processingDocuments,
      failed: failedDocuments,
      totalChunks,
    },
    chat: {
      totalQuestions: totalUserQuestions,
      totalAnswers,
      answered: answeredQuestions,
      unknown: unknownQuestions,
      lowConfidence: lowConfidenceQuestions,
      averageScore: averageRetrievalScore,
    },
    users: {
      total: totalUsers,
      students: totalStudents,
      admins: totalAdmins,
      conversations: totalConversations,
    },
    categories: categoryStats.map((c) => ({
      name: c._id || 'General',
      documentCount: c.count,
      chunkCount: c.chunks,
    })),
    recentActivity: recentMessages.map((m) => ({
      id: m._id,
      question: m.content,
      user: m.userId ? m.userId.name : 'Student',
      email: m.userId ? m.userId.email : '',
      createdAt: m.createdAt,
    })),
    vectorDatabase: vectorStats,
  };
};

/**
 * List all users for admin management
 */
const listUsers = async ({ role, search, page = 1, limit = 20 }) => {
  const query = {};
  if (role && role !== 'All') {
    query.role = role;
  }
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return {
    users,
    pagination: {
      total,
      page: parseInt(page, 10),
      pages: Math.ceil(total / limit),
      limit: parseInt(limit, 10),
    },
  };
};

module.exports = {
  getAdminDashboardStats,
  listUsers,
};
