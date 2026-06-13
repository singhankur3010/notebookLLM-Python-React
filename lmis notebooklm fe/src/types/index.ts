export interface Document {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: Date;
  status: 'uploading' | 'processing' | 'ready' | 'error';
  progress?: number;
}

export interface Source {
  id: string;
  documentId: string;
  documentName: string;
  excerpt: string;
  page?: number;
  relevanceScore?: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Source[];
  isLoading?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MindmapNode {
  id: string;
  label: string;
  type?: 'root' | 'branch' | 'leaf';
  children?: MindmapNode[];
  color?: string;
}

export interface MindmapData {
  root: MindmapNode;
}

export interface InfographicItem {
  id: string;
  icon: string;
  title: string;
  value: string | number;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
  category?: string;
  color?: string;
}

export interface InfographicData {
  title: string;
  subtitle?: string;
  keyMetrics: InfographicItem[];
  chartData: Array<{ name: string; value: number; color?: string }>;
  trendData: Array<{ date: string; value: number }>;
}


export interface SummaryData {
  title: string;
  overview: string;
  keyPoints: string[];
  topics: Array<{ name: string; description: string }>;
  conclusion?: string;
}

export interface InsightsData {
  mindmap?: MindmapData;
  infographic?: InfographicData;
  summary?: SummaryData;
}
