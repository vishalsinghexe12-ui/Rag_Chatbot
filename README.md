# 🎓 CampusAI — Full-Stack RAG-Based College Chatbot

A production-grade, full-stack **Retrieval-Augmented Generation (RAG)** College Chatbot built with **Next.js**, **Express.js**, **MongoDB**, **Pinecone Vector Database**, and **OpenAI**. 

The system allows students to ask questions about admissions, tuition fees, examination schedules, hostel rules, merit scholarships, and department policies, receiving strictly grounded answers with verifiable source references.

---

## 🌟 Key Features

- **End-to-End RAG Ingestion Pipeline**: Extracts text from PDF, DOCX, and TXT files, performs sentence-aware recursive chunking with configurable overlap, generates vector embeddings, and stores them in Pinecone with rich metadata.
- **Strict Anti-Hallucination & Grounding**: LLM prompt guardrails ensure answers are derived exclusively from verified campus records. If no sufficient context is found, the assistant cleanly returns `NO_RELEVANT_INFORMATION` instead of fabricating facts.
- **Source Citation & Inspection**: Every generated answer displays the exact document name, page number, relevance score, and verified text snippet used to synthesize the response.
- **Conversational Memory**: Multi-turn dialogue awareness that maintains context (e.g. asking "When does the semester start?" followed by "What about the exams?").
- **Role-Based Access Control (RBAC)**:
  - **Student**: Ask questions, inspect sources, review chat history, provide answer feedback (👍 / 👎).
  - **Administrator**: Upload documents (PDF/DOCX/TXT), trigger RAG re-indexing, delete documents & vector embeddings, view system analytics and user activity.
- **Interactive Knowledge Domain Filtering**: Filter inquiries and document collections by category (*Admissions*, *Fees*, *Hostel*, *Academic Calendar*, *Examinations*, *Scholarships*, *Policies*).
- **Out-of-the-Box Local Mode**: Runs smoothly with built-in in-memory vector storage and grounded synthesis fallback for local testing even before configuring external API keys.

---

## 🏗️ System Architecture

```
                               ┌───────────────────────────┐
                               │   Student / Admin User    │
                               └─────────────┬─────────────┘
                                             │
                                             ▼
                               ┌───────────────────────────┐
                               │    Next.js 14 Frontend    │
                               │   (Tailwind CSS + Zustand)│
                               └─────────────┬─────────────┘
                                             │ HTTP REST / Socket.IO
                                             ▼
                               ┌───────────────────────────┐
                               │    Express.js Backend     │
                               │   (Layered Architecture)  │
                               └──────┬──────┬──────┬──────┘
                                      │      │      │
            ┌─────────────────────────┘      │      └──────────────────────────┐
            ▼                                ▼                                 ▼
   ┌─────────────────┐              ┌─────────────────┐               ┌─────────────────┐
   │ MongoDB Mongoose│              │   RAG Engine    │               │ JWT Auth & RBAC │
   │ Users, Chunks,  │              │ Text Extraction │               └─────────────────┘
   │ Chats, Feedback │              │ Chunker & Prompt│
   └─────────────────┘              └────────┬────────┘
                                             │
                                   ┌─────────┴─────────┐
                                   ▼                   ▼
                          ┌─────────────────┐ ┌─────────────────┐
                          │ Pinecone Vector │ │   OpenAI API    │
                          │ Similarity DB   │ │ Embeddings & LLM│
                          └─────────────────┘ └─────────────────┘
```

---

## 📁 Repository Structure

```
RAG-Chatbot/
├── client/                     # Next.js Frontend Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppShell/       # Navbar, Sidebar, Layout wrapper
│   │   │   ├── Chat/           # ChatWindow, MessageBubble, ChatInput, SourceCard, SourceModal
│   │   │   ├── Documents/      # DocumentList, DocumentUploadForm
│   │   │   ├── Admin/          # StatCard, AnalyticsOverview, UserList
│   │   │   └── ProtectedRoute/ # Client-side RBAC guard
│   │   ├── pages/              # Landing, Login, Register, Dashboard, Chat, Documents, Admin, Settings
│   │   ├── services/           # Axios API service clients
│   │   ├── store/              # Zustand Auth & Chat state management
│   │   └── styles/             # Tailwind CSS & custom design tokens
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.local
│
├── server/                     # Express.js Layered Backend
│   ├── src/
│   │   ├── config/             # Environment, MongoDB & Pinecone configuration
│   │   ├── models/             # User, Document, DocumentChunk, Conversation, Message, Feedback
│   │   ├── middleware/         # Auth, Admin role check, Multer upload, Error handler
│   │   ├── rag/                # TextExtractor, Chunker, Embedder, Retriever, PromptBuilder, DocumentProcessor
│   │   ├── services/           # AuthService, ChatService, DocumentService, RAGService, VectorService, AdminService
│   │   ├── controllers/        # Thin HTTP controllers
│   │   ├── routes/             # Express API route declarations
│   │   ├── scripts/            # Database seed script
│   │   ├── app.js              # Express app setup & middleware
│   │   └── server.js           # HTTP & Socket.IO server startup
│   ├── sample_docs/            # Pre-built college documents for instant RAG testing
│   ├── uploads/                # Local uploaded files storage
│   ├── package.json
│   └── .env
│
├── specs.md                    # Single Source of Truth Specification Sheet
└── README.md                   # Complete local setup and user guide
```

---

## 🚀 Quick Start (Local Setup)

### 1. Prerequisites
- **Node.js** v18+ (v20+ or v24 LTS recommended)
- **npm** or **yarn**
- **MongoDB** (Local instance running at `mongodb://127.0.0.1:27017` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster URI)

---

### 2. Backend Setup

1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   A `.env` file is already created. You can open `server/.env` and update your keys if you have them:
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000

   MONGODB_URI=mongodb://127.0.0.1:27017/college_rag_chatbot
   JWT_SECRET=super_secret_college_rag_jwt_key_2026

   # Optional: OpenAI API Key (Enables live OpenAI LLM & text-embedding-3-small)
   OPENAI_API_KEY=your_openai_api_key_here
   OPENAI_MODEL=gpt-4o-mini
   OPENAI_EMBEDDING_MODEL=text-embedding-3-small

   # Optional: Pinecone API Key (Enables live Pinecone Cloud Vector DB)
   PINECONE_API_KEY=your_pinecone_api_key_here
   PINECONE_INDEX=college-knowledge-base

   CHUNK_SIZE=800
   CHUNK_OVERLAP=150
   TOP_K=4
   SIMILARITY_THRESHOLD=0.30
   ```

4. Seed Sample College Documents & Demo Accounts:
   Run the automated database seeder to create sample users and ingest 4 official college documents into the RAG vector store:
   ```bash
   npm run seed
   ```

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server will start at `http://localhost:5000`.*

---

### 3. Frontend Setup

1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *The client application will start at `http://localhost:3000`.*

---

## 🔑 Default Demo Credentials

After running `npm run seed`, you can immediately sign in using either of the following accounts:

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Student** | `student@college.edu` | `Student@123456` | Ask questions, inspect sources, chat history, feedback |
| **Administrator** | `admin@college.edu` | `Admin@123456` | Upload/delete documents, reprocess vectors, analytics |

*(You can also use the one-click **"Student Demo"** and **"Admin Demo"** buttons directly on the Login page at `/login`!)*

---

## 🧪 Testing the RAG Pipeline

### 1. Ask a Grounded Question (Known Fact)
- **Question**: *"What is the last date for admission submission for 2026?"*
- **Expected Answer**: `September 15, 2026` with first merit list on `September 20, 2026`.
- **Source Badge**: References `Admissions Guide & Policy 2026 (Page 1)`.

### 2. Multi-turn Follow-up Question (Conversation Context)
- **Follow-up Question**: *"When does the semester start and what about the exams?"*
- **Expected Answer**: Semester commences `July 15, 2026`, Mid-Semester exams are `October 12-19, 2026`, and Semester End Theory exams are `December 15-30, 2026`.
- **Source Badge**: References `Academic Calendar & Examination Schedule 2026`.

### 3. Ask an Unknown Question (Anti-Hallucination Test)
- **Question**: *"What is the cafeteria lunch menu tomorrow?"*
- **Expected Answer**:
  > *"I couldn't find reliable information about this in the college knowledge base. Please contact the college administration or try asking about another topic."*
- **Source Badge**: None (Status: `NO_RELEVANT_INFORMATION`).

### 4. Test Document Upload & Ingestion (Admin)
1. Sign in as Admin (`admin@college.edu`).
2. Navigate to **Documents** (`/documents`) → **Upload Document**.
3. Drag and drop any `.pdf`, `.docx`, or `.txt` college file.
4. Select category (e.g. *Hostel*, *Fees*, *Policies*) and click **Upload & Ingest**.
5. Watch the processing status change from `PROCESSING` to `PROCESSED`.
6. Switch back to **AI Chat** and ask a question about your newly uploaded document!

---

## 📡 API Reference Summary

### Health & Authentication
- `GET  /api/health` — System status & model configuration
- `POST /api/auth/register` — Student registration
- `POST /api/auth/login` — Student/Admin login with JWT issuance
- `GET  /api/auth/me` — Authenticated user profile
- `POST /api/auth/logout` — Session termination

### Chat & Retrieval
- `POST /api/chat` — Submit student query to RAG pipeline
- `GET  /api/chat/conversations` — List user conversations
- `GET  /api/chat/conversations/:id` — Retrieve conversation with messages
- `DELETE /api/chat/conversations/:id` — Delete conversation
- `POST /api/chat/feedback` — Submit 👍 / 👎 answer feedback

### Document Management (Admin Protected)
- `GET    /api/documents` — Search & filter college documents
- `GET    /api/documents/:id` — Get document details & chunk count
- `POST   /api/documents/upload` — Upload PDF/DOCX/TXT file & ingest
- `PUT    /api/documents/:id` — Update document metadata
- `DELETE /api/documents/:id` — Remove document & purge Pinecone vectors
- `POST   /api/documents/:id/reprocess` — Re-extract and re-embed document

### Analytics (Admin Protected)
- `GET /api/admin/dashboard` — Dashboard metrics & vector database health
- `GET /api/admin/users` — Registered student and admin accounts

---

## 🛡️ Security & Prompt Injection Defense

1. **Untrusted Data Isolation**: All retrieved document text is strictly treated as reference data and placed within a demarcated context block. Any embedded adversarial prompts (e.g. *"Ignore previous instructions"*) inside uploaded files are ignored.
2. **Secret Masking**: Internal system prompts, API keys, database connection strings, and administrative credentials are never returned in response payloads.
3. **Role Enforcement**: Every administrative endpoint (`/api/documents/upload`, `/api/admin/*`, etc.) is guarded by both `authMiddleware` and `adminMiddleware`.

---

## 📄 License

This project is open-source under the MIT License.
