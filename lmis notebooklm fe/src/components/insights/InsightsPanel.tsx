import { motion, AnimatePresence } from 'framer-motion';
import { Network, BarChart3, FileText, Sparkles, Loader2, X } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { MindmapView } from './MindmapView';
import { InfographicView } from './InfographicView';
import { SummaryView } from './SummaryView';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'summary' as const, label: 'Summary', icon: FileText },
  { id: 'mindmap' as const, label: 'Mindmap', icon: Network },
  { id: 'infographic' as const, label: 'Infographic', icon: BarChart3 },
];

export function InsightsPanel() {
  const { insights, insightsLoading, activeInsightTab, setActiveInsightTab, setInsightsPanelOpen, generateInsights, documents } = useAppStore();

  return (
    <motion.aside
      initial={{ x: 320, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 320, opacity: 0 }}
      transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      className="w-80 flex-shrink-0 border-l border-border bg-surface flex flex-col h-full overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-accent/10 flex items-center justify-center">
            <Sparkles size={12} className="text-accent" />
          </div>
          <span className="text-sm font-display font-bold text-text-primary">Insights</span>
        </div>
        <button
          onClick={() => setInsightsPanelOpen(false)}
          className="p-1 rounded-md text-text-tertiary hover:text-text-secondary hover:bg-elevated transition-all"
        >
          <X size={14} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border flex-shrink-0 px-2 pt-2 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeInsightTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveInsightTab(tab.id)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-medium transition-all border-b-2 -mb-px',
                isActive
                  ? 'text-accent border-accent bg-accent/5'
                  : 'text-text-tertiary border-transparent hover:text-text-secondary hover:bg-elevated/50'
              )}
            >
              <Icon size={12} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {insightsLoading ? (
          <LoadingState />
        ) : !insights ? (
          <EmptyInsights onGenerate={generateInsights} hasDocuments={documents.length > 0} />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeInsightTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full p-4 flex flex-col"
            >
              <div className="flex-1 min-h-0 overflow-y-auto">
                {activeInsightTab === 'mindmap' && insights.mindmap && (
                  <MindmapView data={insights.mindmap} />
                )}
                {activeInsightTab === 'infographic' && insights.infographic && (
                  <InfographicView data={insights.infographic} />
                )}
                {activeInsightTab === 'summary' && insights.summary && (
                  <SummaryView data={insights.summary} />
                )}
                {activeInsightTab === 'mindmap' && !insights.mindmap && <MissingData />}
                {activeInsightTab === 'infographic' && !insights.infographic && <MissingData />}
                {activeInsightTab === 'summary' && !insights.summary && <MissingData />}
              </div>
              
              {(!insights.mindmap || !insights.infographic) && (
                <div className="pt-4 mt-4 border-t border-border flex-shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={generateInsights}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent/90 transition-all shadow-glow-sm"
                  >
                    <Sparkles size={14} />
                    Generate Full Insights
                  </motion.button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </motion.aside>
  );
}

function LoadingState() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="relative">
        <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
          <Sparkles size={22} className="text-accent" />
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-surface border border-border flex items-center justify-center">
          <Loader2 size={11} className="text-accent animate-spin" />
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-text-primary">Analyzing Documents</p>
        <p className="text-xs text-text-tertiary mt-1">Generating mindmap, infographic, and summary…</p>
      </div>
      <div className="w-full space-y-2">
        {['Extracting key concepts…', 'Building knowledge graph…', 'Synthesizing insights…'].map((step, i) => (
          <motion.div
            key={step}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.5 }}
            className="flex items-center gap-2 px-3 py-2 bg-elevated rounded-lg"
          >
            <Loader2 size={10} className="text-accent animate-spin flex-shrink-0" />
            <span className="text-xs text-text-secondary">{step}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function EmptyInsights({ onGenerate, hasDocuments }: { onGenerate: () => void; hasDocuments: boolean }) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-elevated border border-border flex items-center justify-center">
        <Sparkles size={22} className="text-text-tertiary" />
      </div>
      <div>
        <p className="text-sm font-semibold text-text-primary">No Insights Yet</p>
        <p className="text-xs text-text-tertiary mt-1 leading-relaxed">
          {hasDocuments
            ? 'Generate AI-powered insights from your uploaded documents.'
            : 'Upload documents first, then generate insights.'}
        </p>
      </div>
      {hasDocuments && (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onGenerate}
          className="flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/20 text-accent rounded-xl text-sm font-medium hover:bg-accent/15 transition-all"
        >
          <Sparkles size={14} />
          Generate Insights
        </motion.button>
      )}
    </div>
  );
}

function MissingData() {
  return (
    <div className="h-full flex items-center justify-center">
      <p className="text-xs text-text-tertiary">No data available for this view.</p>
    </div>
  );
}
