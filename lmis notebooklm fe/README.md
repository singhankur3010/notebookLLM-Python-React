# NotebookAI — Frontend

A modern, production-ready frontend for a NotebookLM-style AI application built with React, TypeScript, Tailwind CSS, and Zustand.

## Tech Stack

- **React 18** + **TypeScript** — Core UI framework
- **Vite** — Lightning-fast build tool
- **Tailwind CSS** — Utility-first styling with a custom dark theme
- **Zustand** — Lightweight state management
- **Framer Motion** — Smooth animations and transitions
- **ReactFlow** — Interactive mindmap visualization
- **Radix UI** — Accessible UI primitives
- **Lucide React** — Icon library

## Project Structure

```
src/
├── components/
│   ├── sidebar/
│   │   └── Sidebar.tsx         # Left panel: upload, docs, chat history
│   ├── chat/
│   │   ├── ChatArea.tsx        # Main chat interface
│   │   ├── ChatInput.tsx       # Message input box
│   │   └── MessageBubble.tsx   # User + AI messages with sources
│   └── insights/
│       ├── InsightsPanel.tsx   # Right panel with tabs
│       ├── MindmapView.tsx     # ReactFlow mindmap
│       ├── InfographicView.tsx # Stats card grid
│       └── SummaryView.tsx     # Formatted text summary
├── hooks/
│   └── useUpload.ts            # Drag & drop + upload logic
├── pages/
│   └── AppLayout.tsx           # 3-panel layout orchestrator
├── services/
│   └── api.ts                  # API client + mock API for demo
├── store/
│   └── appStore.ts             # Zustand global state
├── types/
│   └── index.ts                # Shared TypeScript types
├── lib/
│   └── utils.ts                # Helpers: cn, formatters, clipboard
└── index.css                   # Global styles + ReactFlow overrides
```

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Connecting to Your Backend

Edit `.env` to point to your backend:

```env
VITE_API_URL=http://localhost:8000
```

Then in `src/services/api.ts`, replace `mockApi` calls in the store with the real `api` object.

### Expected API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/upload` | Upload a document (multipart/form-data) |
| `POST` | `/ask` | Send a question, get answer + sources |
| `POST` | `/insights` | Generate mindmap, infographic, summary |
| `GET` | `/documents` | List uploaded documents |
| `DELETE` | `/documents/:id` | Delete a document |

### Request / Response Shapes

**POST /ask**
```json
// Request
{ "question": "string", "document_ids": ["string"], "session_id": "string?" }

// Response
{
  "answer": "string",
  "sources": [
    { "id": "string", "documentId": "string", "documentName": "string",
      "excerpt": "string", "page": 12, "relevanceScore": 0.94 }
  ]
}
```

**POST /insights**
```json
// Request
{ "document_ids": ["string"] }

// Response — see src/types/index.ts for full InsightsData shape
{ "mindmap": { "root": { ... } }, "infographic": { ... }, "summary": { ... } }
```

## Features

- ✅ **3-panel responsive layout** — sidebar, chat, insights
- ✅ **Drag & drop file upload** with progress bar
- ✅ **Chat interface** with markdown rendering
- ✅ **Collapsible source citations** per AI response
- ✅ **Copy-to-clipboard** on all AI responses
- ✅ **Interactive mindmap** with ReactFlow (draggable nodes)
- ✅ **Infographic grid** with trend indicators + export
- ✅ **Summary view** with key points and topics
- ✅ **Generate Insights button** with loading states
- ✅ **Dark theme** with custom design system
- ✅ **Smooth animations** throughout via Framer Motion
- ✅ **Zustand state management** — sessions, documents, insights
- ✅ **Mock API** — fully interactive without a backend

## Build for Production

```bash
npm run build
# Output in ./dist
```
