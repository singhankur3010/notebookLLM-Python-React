import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { ChatArea } from '@/components/chat/ChatArea';
import { InsightsPanel } from '@/components/insights/InsightsPanel';

export function AppLayout() {
  const { sidebarOpen, insightsPanelOpen, init } = useAppStore();

  useEffect(() => {
    init();
  }, [init]);

  return (
    <div className="flex h-full w-full overflow-hidden bg-void">
      {/* Left Sidebar */}
      <AnimatePresence>
        {sidebarOpen && <Sidebar key="sidebar" />}
      </AnimatePresence>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <ChatArea />
      </main>

      {/* Right Insights Panel */}
      <AnimatePresence>
        {insightsPanelOpen && <InsightsPanel key="insights" />}
      </AnimatePresence>
    </div>
  );
}
