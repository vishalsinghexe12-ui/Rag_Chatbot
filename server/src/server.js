const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const config = require('./config/env');
const connectDB = require('./config/db');
const { initPinecone } = require('./config/vectorDb');

const server = http.createServer(app);

// Socket.IO Setup for Real-time chat & ingestion progress
const io = new Server(server, {
  cors: {
    origin: config.clientUrl,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  socket.on('join_conversation', (conversationId) => {
    socket.join(`conv_${conversationId}`);
    console.log(`[Socket.IO] Socket ${socket.id} joined conversation conv_${conversationId}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

// Attach io instance to express app
app.set('io', io);

// Start server after connecting dependencies
const startServer = async () => {
  try {
    // 1. Connect MongoDB
    await connectDB();

    // 2. Initialize Pinecone Vector Store
    await initPinecone();

    // 3. Start Listening
    server.listen(config.port, () => {
      console.log(`
=====================================================
🚀 College RAG Chatbot Server Running!
📡 Port: ${config.port}
🌍 Environment: ${config.nodeEnv}
🔗 Health Check: http://localhost:${config.port}/api/health
📚 Client URL: ${config.clientUrl}
=====================================================
      `);
    });
  } catch (error) {
    console.error(`[Server Startup Error] ${error.message}`);
  }
};

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('[Server] Process terminated.');
  });
});

startServer();
