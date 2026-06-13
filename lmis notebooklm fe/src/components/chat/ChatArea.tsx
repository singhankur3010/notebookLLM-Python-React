import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles, PanelRight, PanelLeft, Menu } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { cn } from '@/lib/utils';

export function ChatArea() {
  const { getActiveSession, sendMessage, insightsPanelOpen, setInsightsPanelOpen, sidebarOpen, setSidebarOpen, insightsLoading, generateInsights, documents } = useAppStore();
  const session = getActiveSession();
  const messages = session?.messages ?? [];
  const isLoading = messages.some((m) => m.isLoading);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center px-4 gap-3 flex-shrink-0 bg-surface/50 backdrop-blur-sm">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg text-text-tertiary hover:text-text-secondary hover:bg-elevated transition-all lg:hidden"
        >
          <Menu size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold text-text-primary truncate">
            {session?.title ?? 'Start a conversation'}
          </h2>
          {documents.length > 0 && (
            <p className="text-xs text-text-tertiary">{documents.filter(d => d.status === 'ready').length} document{documents.length > 1 ? 's' : ''} ready</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {documents.length > 0 && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={generateInsights}
              disabled={insightsLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 border border-accent/20 text-accent hover:bg-accent/15 text-xs font-medium transition-all disabled:opacity-50"
            >
              <Sparkles size={12} className={insightsLoading ? 'animate-pulse' : ''} />
              {insightsLoading ? 'Generating…' : 'Generate Insights'}
            </motion.button>
          )}
          <button
            onClick={() => setInsightsPanelOpen(!insightsPanelOpen)}
            className={cn(
              'p-1.5 rounded-lg text-text-tertiary hover:text-text-secondary hover:bg-elevated transition-all',
              insightsPanelOpen && 'text-accent hover:text-accent bg-accent/10'
            )}
            title={insightsPanelOpen ? 'Hide insights' : 'Show insights'}
          >
            {insightsPanelOpen ? <PanelRight size={16} /> : <PanelLeft size={16} />}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {messages.length === 0 ? (
          <EmptyState hasDocuments={documents.length > 0} onPrompt={sendMessage} />
        ) : (
          <>
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="px-4 py-4 border-t border-border bg-surface/30 flex-shrink-0">
        <ChatInput onSend={sendMessage} disabled={isLoading} />
        <p className="text-center text-text-tertiary text-xs mt-2">
          AI can make mistakes, but you can't. So Believe in yourself.
        </p>
      </div>
    </div>
  );
}

function EmptyState({ hasDocuments, onPrompt }: { hasDocuments: boolean; onPrompt: (s: string) => void }) {
  const suggestions = hasDocuments
    ? ['Summarize the key findings', 'What are the main conclusions?', 'Compare the methodologies', 'What data supports the hypothesis?']
    : ['Upload a document to get started', 'What can you help me with?'];

  return (
    <div className="flex flex-col items-center justify-center h-full text-center gap-6 py-12">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/20 to-blue-600/20 border border-accent/20 flex items-center justify-center shadow-glow-md">
        <Bot size={28} className="text-accent" />
      </div>
      <div>
        <h3 className="text-xl font-display font-bold text-text-primary mb-2">
          {hasDocuments ? 'Ready to explore your documents' : 'Welcome to NotebookAI'}
        </h3>
        <p className="text-text-secondary text-sm max-w-sm">
          {hasDocuments
            ? 'Ask any question and I\'ll find answers from your uploaded materials.'
            : 'Upload documents from the sidebar to start asking questions and generating insights.'}
        </p>
      </div>
      {hasDocuments && (
        <div className="flex flex-wrap gap-2 justify-center max-w-md">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => onPrompt(s)}
              className="px-3 py-1.5 bg-elevated border border-border rounded-full text-xs text-text-secondary hover:text-accent hover:border-accent/40 hover:bg-accent/5 transition-all"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
