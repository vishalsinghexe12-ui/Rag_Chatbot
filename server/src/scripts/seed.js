const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const config = require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/User');
const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Feedback = require('../models/Feedback');
const { processDocument } = require('../rag/documentProcessor');
const { initPinecone } = require('../config/vectorDb');

const sampleDocsConfig = [
  {
    fileName: 'Admissions_Guide_2026.txt',
    title: 'Admissions Guide & Policy 2026',
    category: 'Admissions',
    department: 'General College',
  },
  {
    fileName: 'Fee_Structure_and_Scholarships_2026.txt',
    title: 'Annual Fee Structure & Merit Scholarships 2026',
    category: 'Fees',
    department: 'General College',
  },
  {
    fileName: 'Hostel_Rules_and_Facilities.txt',
    title: 'Campus Residence & Hostel Regulations',
    category: 'Hostel',
    department: 'General College',
  },
  {
    fileName: 'Academic_Calendar_2026.txt',
    title: 'Academic Calendar & Examination Schedule 2026',
    category: 'Academic Calendar',
    department: 'General College',
  },
];

const seedDatabase = async () => {
  try {
    console.log('--- Starting College RAG Chatbot Database Seeding ---');
    await connectDB();
    await initPinecone();

    // 1. Clear existing database collections
    console.log('[Seed] Clearing existing collections...');
    await User.deleteMany({});
    await Document.deleteMany({});
    await DocumentChunk.deleteMany({});
    await Conversation.deleteMany({});
    await Message.deleteMany({});
    await Feedback.deleteMany({});

    // 2. Create Default Admin & Student Accounts
    console.log('[Seed] Creating default users...');
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@college.edu',
      password: 'Admin@123456',
      role: 'admin',
      department: 'Administration',
    });

    const studentUser = await User.create({
      name: 'Alex Johnson',
      email: 'student@college.edu',
      password: 'Student@123456',
      role: 'student',
      department: 'Computer Science',
    });

    console.log(`[Seed] Created Admin: ${adminUser.email} (Password: Admin@123456)`);
    console.log(`[Seed] Created Student: ${studentUser.email} (Password: Student@123456)`);

    // 3. Ingest Sample College Documents into RAG Pipeline
    console.log('[Seed] Ingesting sample knowledge base documents...');
    const sampleDir = path.join(__dirname, '../../sample_docs');
    const uploadsDir = config.uploadDir;

    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    for (const item of sampleDocsConfig) {
      const srcPath = path.join(sampleDir, item.fileName);
      if (fs.existsSync(srcPath)) {
        const destFileName = `sample-${Date.now()}-${item.fileName}`;
        const destPath = path.join(uploadsDir, destFileName);
        fs.copyFileSync(srcPath, destPath);

        const stats = fs.statSync(destPath);
        const doc = await Document.create({
          title: item.title,
          originalFileName: item.fileName,
          fileUrl: destPath,
          fileType: 'txt',
          fileSize: stats.size,
          category: item.category,
          department: item.department,
          uploadedBy: adminUser._id,
          processingStatus: 'UPLOADED',
        });

        // Run full RAG pipeline processing
        console.log(`[Seed] Processing RAG for "${item.title}"...`);
        await processDocument(doc._id);
      }
    }

    // 4. Create Sample Demo Conversation for the Student
    console.log('[Seed] Creating demo conversation...');
    const demoConv = await Conversation.create({
      userId: studentUser._id,
      title: 'Admissions & Fee Inquiries',
    });

    await Message.create({
      conversationId: demoConv._id,
      userId: studentUser._id,
      role: 'user',
      content: 'What is the last date for admission submission for 2026?',
    });

    await Message.create({
      conversationId: demoConv._id,
      userId: studentUser._id,
      role: 'assistant',
      content: 'According to the official Admissions Guide 2026-2027, the last date for online application submission is **September 15, 2026**.\n\nFirst merit list announcement will follow on **September 20, 2026**.',
      sources: [
        {
          documentName: 'Admissions Guide & Policy 2026',
          page: 1,
          snippet: 'Last Date for Online Application Submission: September 15, 2026...',
          category: 'Admissions',
          score: 0.94,
        },
      ],
      confidenceScore: 0.94,
      status: 'ANSWERED',
    });

    console.log('✅ Seeding completed successfully!');
    console.log('You can now log in with:');
    console.log('  Admin: admin@college.edu / Admin@123456');
    console.log('  Student: student@college.edu / Student@123456');

    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
