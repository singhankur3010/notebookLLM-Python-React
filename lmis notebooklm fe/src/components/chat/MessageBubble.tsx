import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, ChevronDown, ChevronUp, BookOpen, Sparkles } from 'lucide-react';
import type { Message } from '@/types';
import { cn, copyToClipboard, formatTime } from '@/lib/utils';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(message.content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (message.role === 'user') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end"
      >
        <div className="max-w-[75%]">
          <div className="bg-accent/15 border border-accent/20 rounded-2xl rounded-tr-sm px-4 py-3">
            <p className="text-text-primary text-sm leading-relaxed">{message.content}</p>
          </div>
          <p className="text-text-tertiary text-xs text-right mt-1 px-1">{formatTime(message.timestamp)}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent to-blue-600 flex-shrink-0 flex items-center justify-center shadow-glow-sm mt-0.5">
        <Sparkles size={13} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        {message.isLoading ? (
          <div className="bg-elevated border border-border rounded-2xl rounded-tl-sm px-4 py-3">
            <TypingIndicator />
          </div>
        ) : (
          <>
            <div className="bg-elevated border border-border rounded-2xl rounded-tl-sm px-4 py-3 group relative">
              <div className="prose-custom text-sm text-text-primary leading-relaxed">
                <MarkdownContent content={message.content} />
              </div>
              <button
                onClick={handleCopy}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 rounded-md bg-surface hover:bg-border text-text-tertiary hover:text-text-secondary transition-all"
                title="Copy response"
              >
                {copied ? <Check size={12} className="text-success" /> : <Copy size={12} />}
              </button>
            </div>

            {message.sources && message.sources.length > 0 && (
              <div className="mt-2">
                <button
                  onClick={() => setSourcesOpen(!sourcesOpen)}
                  className="flex items-center gap-1.5 text-xs text-text-tertiary hover:text-accent transition-colors px-1"
                >
                  <BookOpen size={11} />
                  <span>{message.sources.length} source{message.sources.length > 1 ? 's' : ''}</span>
                  {sourcesOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                </button>
                {sourcesOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-1.5 space-y-1.5"
                  >
                    {message.sources.map((source) => (
                      <div key={source.id} className="bg-surface border border-border rounded-lg px-3 py-2">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-medium text-accent truncate">{source.documentName}</span>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {source.page && <span className="text-xs text-text-tertiary">p.{source.page}</span>}
                            {source.relevanceScore && (
                              <span className="text-xs text-text-tertiary bg-elevated px-1.5 py-0.5 rounded">
                                {Math.round(source.relevanceScore * 100)}%
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-text-secondary leading-relaxed italic">"{source.excerpt}"</p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>
            )}

            <p className="text-text-tertiary text-xs mt-1 px-1">{formatTime(message.timestamp)}</p>
          </>
        )}
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 bg-accent rounded-full"
          animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  );
}

function MarkdownContent({ content }: { content: string }) {
  const parts = content.split(/(\*\*[^*]+\*\*|\n\n|\n(?=\d+\.)|\n(?=-))/g);
  
  return (
    <div className="space-y-2">
      {content.split('\n\n').map((block, i) => {
        if (block.match(/^\d+\./m) || block.match(/^-/m)) {
          const items = block.split('\n').filter(Boolean);
          return (
            <ul key={i} className="space-y-1 pl-1">
              {items.map((item, j) => {
                const text = item.replace(/^[\d]+\.\s*|-\s*/, '');
                const isOrdered = /^\d+\./.test(item);
                return (
                  <li key={j} className="flex gap-2 text-text-primary">
                    <span className="text-accent flex-shrink-0 mt-0.5">{isOrdered ? `${j + 1}.` : '•'}</span>
                    <span dangerouslySetInnerHTML={{ __html: formatInline(text) }} />
                  </li>
                );
              })}
            </ul>
          );
        }
        return (
          <p key={i} className="text-text-primary" dangerouslySetInnerHTML={{ __html: formatInline(block) }} />
        );
      })}
    </div>
  );
}

function formatInline(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-text-primary font-semibold">$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="bg-surface px-1 py-0.5 rounded text-accent font-mono text-xs">$1</code>');
}
