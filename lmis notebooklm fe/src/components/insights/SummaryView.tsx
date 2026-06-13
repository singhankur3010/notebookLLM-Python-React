import { motion } from 'framer-motion';
import { CheckCircle2, Lightbulb, BookOpen, ArrowRight } from 'lucide-react';
import type { SummaryData } from '@/types';

export function SummaryView({ data }: { data: SummaryData }) {
  return (
    <div className="h-full overflow-y-auto pb-4 space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-sm font-display font-bold text-text-primary">{data.title}</h3>
        <div className="mt-3 p-3 bg-elevated border border-border rounded-xl">
          <div className="flex gap-2 mb-2">
            <BookOpen size={13} className="text-accent flex-shrink-0 mt-0.5" />
            <p className="text-xs font-semibold text-accent uppercase tracking-wider">Overview</p>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{data.overview}</p>
        </div>
      </div>

      {/* Key Points */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle2 size={13} className="text-success" />
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Key Findings</p>
        </div>
        <div className="space-y-2">
          {data.keyPoints.map((point, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-2.5 p-2.5 bg-elevated border border-border rounded-lg hover:border-success/20 transition-all group"
            >
              <div className="w-5 h-5 rounded-full bg-success/10 border border-success/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-success text-xs font-bold">{i + 1}</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed group-hover:text-text-primary transition-colors">{point}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Topics */}
      {data.topics.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb size={13} className="text-warning" />
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Topics Covered</p>
          </div>
          <div className="space-y-2">
            {data.topics.map((topic, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="p-3 bg-elevated border border-border rounded-xl hover:border-warning/20 transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <ArrowRight size={11} className="text-warning flex-shrink-0" />
                  <p className="text-xs font-semibold text-text-primary">{topic.name}</p>
                </div>
                <p className="text-xs text-text-tertiary leading-relaxed pl-4">{topic.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Conclusion */}
      {data.conclusion && (
        <div>
          <div className="p-3 bg-gradient-to-br from-accent/5 to-blue-600/5 border border-accent/15 rounded-xl">
            <p className="text-xs font-semibold text-accent mb-1.5 uppercase tracking-wider">Conclusion</p>
            <p className="text-xs text-text-secondary leading-relaxed">{data.conclusion}</p>
          </div>
        </div>
      )}
    </div>
  );
}
