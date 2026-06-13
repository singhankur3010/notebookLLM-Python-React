import { create } from 'zustand';
import type { Document, ChatSession, Message, InsightsData } from '@/types';
import { api } from '@/services/api';

interface AppState {
  // Documents
  documents: Document[];
  setDocuments: (docs: Document[]) => void;
  fetchDocuments: () => Promise<void>;
  addDocument: (doc: Document) => void;
  updateDocument: (id: string, updates: Partial<Document>) => void;
  removeDocument: (id: string) => Promise<void>;

  // Chat
  sessions: ChatSession[];
  setSessions: (sessions: ChatSession[]) => void;
  fetchSessions: () => Promise<void>;
  activeSessionId: string | null;
  createSession: () => string;
  setActiveSession: (id: string) => Promise<void>;
  removeSession: (id: string) => Promise<void>;
  addMessage: (sessionId: string, message: Message) => void;
  updateMessage: (sessionId: string, messageId: string, updates: Partial<Message>) => void;
  getActiveSession: () => ChatSession | undefined;

  // Insights
  insights: InsightsData | null;
  insightsLoading: boolean;
  generateInsights: () => Promise<void>;
  setInsights: (insights: InsightsData | null) => void;
  updateInsights: (updates: Partial<InsightsData>) => void;

  // UI
  sidebarOpen: boolean;
  insightsPanelOpen: boolean;
  activeInsightTab: 'mindmap' | 'infographic' | 'summary';
  setSidebarOpen: (open: boolean) => void;
  setInsightsPanelOpen: (open: boolean) => void;
  setActiveInsightTab: (tab: 'mindmap' | 'infographic' | 'summary') => void;

  // Send message
  sendMessage: (content: string) => Promise<void>;
  
  // Initialization
  init: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  documents: [],
  sessions: [],
  activeSessionId: null,
  insights: null,
  insightsLoading: false,
  sidebarOpen: true,
  insightsPanelOpen: true,
  activeInsightTab: 'summary',

  init: async () => {
    await Promise.all([
      get().fetchDocuments(),
      get().fetchSessions(),
    ]);
  },

  setDocuments: (docs) => set({ documents: docs }),
  fetchDocuments: async () => {
    try {
      const docs = await api.getDocuments();
      set({ documents: docs });
    } catch (e) {
      console.error("Failed to fetch documents", e);
    }
  },
  
  setSessions: (sessions) => set({ sessions }),
  fetchSessions: async () => {
    try {
      const sessionData = await api.getSessions();
      const currentSessions = get().sessions;
      // Map API data to ChatSession type, preserve existing messages if already loaded
      const sessions = sessionData.map(s => {
        const existing = currentSessions.find(cs => cs.id === s.id);
        return {
          id: s.id,
          title: s.title,
          createdAt: new Date(s.updatedAt),
          updatedAt: new Date(s.updatedAt),
          messages: existing ? existing.messages : []
        };
      });
      set({ sessions });
    } catch (e) {
      console.error("Failed to fetch sessions", e);
    }
  },

  setInsights: (insights) => set({ insights }),
  updateInsights: (updates) => set((s) => ({ insights: s.insights ? { ...s.insights, ...updates } : { ...updates } as InsightsData })),

  addDocument: (doc) => set((s) => ({ documents: [doc, ...s.documents] })),
  updateDocument: (id, updates) =>
    set((s) => ({ documents: s.documents.map((d) => (d.id === id ? { ...d, ...updates } : d)) })),
  removeDocument: async (id) => {
    try {
      await api.deleteDocument(id);
      set((s) => ({ documents: s.documents.filter((d) => d.id !== id) }));
    } catch (e) {
      console.error("Failed to delete document", e);
    }
  },

  createSession: () => {
    const id = crypto.randomUUID();
    const session: ChatSession = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((s) => ({ sessions: [session, ...s.sessions], activeSessionId: id }));
    return id;
  },

  setActiveSession: async (id) => {
    set({ activeSessionId: id });
    try {
      const messagesData = await api.getSessionMessages(id);
      const messages: Message[] = messagesData.map(m => ({
        id: m.id,
        role: m.role as 'user' | 'assistant',
        content: m.content,
        timestamp: new Date(m.timestamp),
        sources: m.sources
      }));
      set((s) => ({
        sessions: s.sessions.map(session => 
          session.id === id ? { ...session, messages } : session
        )
      }));
    } catch (e) {
      console.error("Failed to fetch messages for session", e);
    }
  },

  removeSession: async (id) => {
    try {
      await api.deleteSession(id);
      set((s) => {
        const nextSessions = s.sessions.filter((session) => session.id !== id);
        let nextActiveId = s.activeSessionId;
        if (s.activeSessionId === id) {
          nextActiveId = nextSessions.length > 0 ? nextSessions[0].id : null;
        }
        return {
          sessions: nextSessions,
          activeSessionId: nextActiveId
        };
      });
    } catch (e) {
      console.error("Failed to delete session", e);
    }
  },

  addMessage: (sessionId, message) =>
    set((s) => ({
      sessions: s.sessions.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              messages: [...session.messages, message],
              updatedAt: new Date(),
              title:
                session.messages.length === 0 && message.role === 'user'
                  ? message.content.slice(0, 40) + (message.content.length > 40 ? '…' : '')
                  : session.title,
            }
          : session
      ),
    })),

  updateMessage: (sessionId, messageId, updates) =>
    set((s) => ({
      sessions: s.sessions.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              messages: session.messages.map((m) => (m.id === messageId ? { ...m, ...updates } : m)),
            }
          : session
      ),
    })),

  getActiveSession: () => {
    const { sessions, activeSessionId } = get();
    return sessions.find((s) => s.id === activeSessionId);
  },

  generateInsights: async () => {
    set({ insightsLoading: true });
    try {
      const data = await api.generateInsights(get().documents.map((d) => d.id));
      set({ insights: data, insightsLoading: false });
    } catch {
      set({ insightsLoading: false });
    }
  },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setInsightsPanelOpen: (open) => set({ insightsPanelOpen: open }),
  setActiveInsightTab: (tab) => set({ activeInsightTab: tab }),

  sendMessage: async (content: string) => {
    const { activeSessionId, createSession, addMessage, updateMessage, documents, setActiveSession } = get();
    let sessionId = activeSessionId;
    
    // If no active session, create one but we don't need to await a DB save for session because 
    // the backend `/ask` endpoint will create it if we pass a new ID.
    if (!sessionId) {
      sessionId = createSession();
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    addMessage(sessionId, userMessage);

    const loadingMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true,
    };
    addMessage(sessionId, loadingMessage);

    try {
      const { answer, sources } = await api.askQuestion(content, documents.map((d) => d.id), sessionId);
      updateMessage(sessionId, loadingMessage.id, {
        content: answer,
        sources,
        isLoading: false,
      });
      // Optionally refresh sessions to get updated title
      get().fetchSessions();
    } catch (err) {
      updateMessage(sessionId, loadingMessage.id, {
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        isLoading: false,
      });
    }
  },
}));
