import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Upload, FileText, Trash2, MessageSquare, ChevronDown, Loader2, CheckCircle, AlertCircle, X, Send } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { useUpload } from '@/hooks/useUpload';
import { cn, formatFileSize, formatDate, getFileIcon } from '@/lib/utils';

export function Sidebar() {
  const { documents, sessions, activeSessionId, createSession, setActiveSession, removeDocument, removeSession, sidebarOpen } = useAppStore();
  const { handleFiles, isDragging, onDragOver, onDragLeave, onDrop } = useUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [docsExpanded, setDocsExpanded] = useState(true);
  const [pastedText, setPastedText] = useState('');

  if (!sidebarOpen) return null;

  return (
    <motion.aside
      initial={{ x: -280, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      className="w-72 flex-shrink-0 bg-surface border-r border-border flex flex-col h-full overflow-hidden"
    >
      {/* Logo */}
      <div className="px-4 py-4 border-b border-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-blue-600 flex items-center justify-center shadow-glow-sm">
          <span className="text-white text-sm font-bold">N</span>
        </div>
        <div>
          <h1 className="text-text-primary font-display font-bold text-base leading-tight">NotebookAI</h1>
          <p className="text-text-tertiary text-xs">Knowledge Amplified</p>
        </div>
      </div>

      {/* New Chat */}
      <div className="px-3 py-3">
        <button
          onClick={() => createSession()}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-accent/10 border border-accent/20 text-accent hover:bg-accent/15 hover:border-accent/30 transition-all duration-200 font-medium text-sm group"
        >
          <Plus size={15} className="group-hover:rotate-90 transition-transform duration-300" />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 space-y-4 pb-4">
        {/* Upload Zone */}
        <div>
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'relative border-2 border-dashed rounded-xl p-4 cursor-pointer transition-all duration-200 text-center',
              isDragging
                ? 'border-accent bg-accent/10 shadow-glow-sm'
                : 'border-border hover:border-accent/50 hover:bg-elevated'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.txt,.csv,.xlsx"
              className="hidden"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
            <div className="flex flex-col items-center gap-2">
              <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center transition-all', isDragging ? 'bg-accent/20' : 'bg-elevated')}>
                <Upload size={16} className={isDragging ? 'text-accent' : 'text-text-secondary'} />
              </div>
              <div>
                <p className="text-text-secondary text-xs font-medium">
                  {isDragging ? 'Drop files here' : 'Drop files or click to upload'}
                </p>
                <p className="text-text-tertiary text-xs mt-0.5">PDF, DOC, TXT, CSV, XLSX</p>
              </div>
            </div>
          </div>
        </div>

        {/* Paste Text Zone */}
        <div>
          <div className="relative">
            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Or paste long text here..."
              className="w-full bg-elevated border border-border rounded-xl p-3 text-xs text-text-primary placeholder:text-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent outline-none resize-none min-h-[80px]"
            />
            <button
              onClick={() => {
                if (pastedText.trim()) {
                  const file = new File([pastedText], "Pasted Text.txt", { type: "text/plain" });
                  handleFiles([file]);
                  setPastedText('');
                }
              }}
              disabled={!pastedText.trim()}
              className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-accent text-white hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-glow-sm"
              title="Upload text"
            >
              <Send size={12} />
            </button>
          </div>
        </div>

        {/* Documents */}
        {documents.length > 0 && (
          <div>
            <button
              onClick={() => setDocsExpanded(!docsExpanded)}
              className="flex items-center justify-between w-full text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2 hover:text-text-secondary transition-colors"
            >
              <span>Documents ({documents.length})</span>
              <ChevronDown size={12} className={cn('transition-transform', docsExpanded ? '' : '-rotate-90')} />
            </button>
            <AnimatePresence>
              {docsExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  {documents.map((doc) => (
                    <DocumentItem key={doc.id} doc={doc} onRemove={() => removeDocument(doc.id)} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Chat History */}
        {sessions.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Chat History</p>
            <div className="space-y-1">
               {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => setActiveSession(session.id)}
                  className={cn(
                    'w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all duration-150 group cursor-pointer border border-transparent',
                    session.id === activeSessionId
                      ? 'bg-elevated border-border text-text-primary'
                      : 'text-text-secondary hover:bg-elevated/50 hover:text-text-primary'
                  )}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <MessageSquare size={13} className="mt-0.5 flex-shrink-0 opacity-60" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{session.title}</p>
                      <p className="text-xs text-text-tertiary">{formatDate(session.updatedAt)}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSession(session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-danger/20 text-text-tertiary hover:text-danger transition-all flex-shrink-0"
                    title="Delete chat"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
}

function DocumentItem({ doc, onRemove }: { doc: any; onRemove: () => void }) {
  const statusIcon = {
    uploading: <Loader2 size={11} className="animate-spin text-accent" />,
    processing: <Loader2 size={11} className="animate-spin text-warning" />,
    ready: <CheckCircle size={11} className="text-success" />,
    error: <AlertCircle size={11} className="text-danger" />,
  }[doc.status as string] || <CheckCircle size={11} className="text-success" />;

  const subText = doc.status === 'uploading' 
    ? `${doc.progress}%` 
    : doc.status === 'processing' 
      ? 'Processing...' 
      : doc.upload_date 
        ? formatDate(new Date(doc.upload_date)) 
        : formatFileSize(doc.size || 0);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="group flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-elevated transition-all"
    >
      <span className="text-base">{getFileIcon(doc.type || doc.name)}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-text-primary truncate">{doc.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          {statusIcon}
          <span className="text-xs text-text-tertiary">
            {subText}
          </span>
        </div>
        {doc.status === 'uploading' && (
          <div className="mt-1 h-0.5 bg-border rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-accent rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${doc.progress}%` }}
              transition={{ duration: 0.2 }}
            />
          </div>
        )}
      </div>
      <button
        onClick={onRemove}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-danger/20 text-text-tertiary hover:text-danger transition-all"
      >
        <X size={11} />
      </button>
    </motion.div>
  );
}
