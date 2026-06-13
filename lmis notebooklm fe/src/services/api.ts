import type { Document, Message, InsightsData, Source } from '@/types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!response.ok) {
    const text = await response.text().catch(() => 'Unknown error');
    throw new APIError(response.status, text);
  }
  return response.json();
}

export const api = {
  async uploadDocument(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<{ id: string; name: string; status: string; summary?: any }> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);
      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const res = JSON.parse(xhr.responseText);
          const formattedSummary = typeof res.summary === 'string' 
            ? { title: res.filename || file.name, overview: res.summary, keyPoints: [], topics: [] } 
            : res.summary;
          // Use the real document_id from the backend so Pinecone vector search filters work correctly
          resolve({ id: res.document_id, name: res.filename || file.name, status: 'ready', summary: formattedSummary });
        } else {
          reject(new APIError(xhr.status, xhr.responseText));
        }
      });
      xhr.addEventListener('error', () => reject(new APIError(0, 'Network error')));
      xhr.open('POST', `${BASE_URL}/upload`);
      xhr.send(formData);
    });
  },

  async uploadText(
    text: string,
    onProgress?: (progress: number) => void
  ): Promise<{ id: string; name: string; status: string; summary?: any }> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      if (onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            onProgress(Math.round((e.loaded / e.total) * 100));
          }
        });
      }
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const res = JSON.parse(xhr.responseText);
          const formattedSummary = typeof res.summary === 'string' 
            ? { title: 'Text Document', overview: res.summary, keyPoints: [], topics: [] } 
            : res.summary;
          // Use the real document_id from the backend so Pinecone vector search filters work correctly
          resolve({ id: res.document_id, name: 'Pasted Text.txt', status: 'ready', summary: formattedSummary });
        } else {
          reject(new APIError(xhr.status, xhr.responseText));
        }
      });
      xhr.addEventListener('error', () => reject(new APIError(0, 'Network error')));
      xhr.open('POST', `${BASE_URL}/upload/text`);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.send(JSON.stringify({ text }));
    });
  },


  async askQuestion(
    question: string,
    documentIds: string[],
    sessionId?: string
  ): Promise<{ answer: string; sources: Source[] }> {
    const body: any = { question };
    if (sessionId) body.session_id = sessionId;
    if (documentIds && documentIds.length > 0) body.document_ids = documentIds;
    
    const data = await request<any>('/ask', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return { answer: data.answer, sources: data.sources || [] };
  },

  async generateInsights(documentIds: string[]): Promise<InsightsData> {
    const [mindmap, infographic] = await Promise.all([
      request<any>('/visuals/mindmap', { method: 'POST' }),
      request<any>('/visuals/infographic', { method: 'POST', body: JSON.stringify({ topic: 'main document summary' }) })
    ]);

    return {
      mindmap,
      infographic,
      summary: {
        title: 'Document Summary',
        overview: 'Insights generated based on the document text.',
        keyPoints: ['Review the mindmap for structural breakdown.', 'Review the infographic for key metrics.'],
        topics: []
      }
    };
  },

  async getDocuments(): Promise<Document[]> {
    return request<Document[]>('/upload/documents');
  },

  async deleteDocument(id: string): Promise<void> {
    return request<void>(`/upload/${id}`, { method: 'DELETE' });
  },
  
  async getSessions(): Promise<any[]> {
    return request<any[]>('/ask/sessions');
  },
  
  async deleteSession(sessionId: string): Promise<void> {
    return request<void>(`/ask/sessions/${sessionId}`, { method: 'DELETE' });
  },
  
  async getSessionMessages(sessionId: string): Promise<any[]> {
    return request<any[]>(`/ask/sessions/${sessionId}`);
  },
};

// --- MOCK API for demo purposes ---
export const mockApi = {
  async uploadDocument(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<{ id: string; name: string; status: string; summary?: any }> {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          onProgress?.(100);
          setTimeout(() => resolve({ 
            id: crypto.randomUUID(), 
            name: file.name, 
            status: 'ready',
            summary: {
              title: 'Auto-generated Summary',
              overview: 'This is a mock summary automatically generated upon uploading ' + file.name + '.',
              keyPoints: ['Initial scan complete.', 'Text extracted successfully.'],
              topics: []
            } 
          }), 300);
        } else {
          onProgress?.(Math.round(progress));
        }
      }, 200);
    });
  },

  async uploadText(
    text: string,
    onProgress?: (progress: number) => void
  ): Promise<{ id: string; name: string; status: string; summary?: any }> {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          onProgress?.(100);
          setTimeout(() => resolve({ 
            id: crypto.randomUUID(), 
            name: 'Pasted Text.txt', 
            status: 'ready',
            summary: {
              title: 'Auto-generated Text Summary',
              overview: 'This is a mock summary automatically generated upon uploading text.',
              keyPoints: ['Initial scan complete.', 'Text analyzed successfully.'],
              topics: []
            } 
          }), 300);
        } else {
          onProgress?.(Math.round(progress));
        }
      }, 200);
    });
  },

  async askQuestion(question: string): Promise<{ answer: string; sources: Source[] }> {
    await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));
    const answers = [
      `Based on the uploaded documents, **${question.toLowerCase().includes('what') ? 'here is what I found' : 'here is my analysis'}**:\n\nThe documents reveal several key insights related to your query. The primary findings indicate a strong correlation between the concepts discussed, with multiple sources converging on similar conclusions.\n\n**Key Findings:**\n- The methodology described uses a multi-stage approach\n- Results demonstrate statistical significance (p < 0.05)\n- Cross-document analysis reveals consistent patterns\n\nThis information is synthesized from multiple sections of your uploaded materials, providing a comprehensive view of the topic.`,
      `Great question! After analyzing your documents thoroughly, I can provide the following insights:\n\nThe materials present a nuanced perspective on this topic. According to the sources, there are **three primary dimensions** to consider:\n\n1. **Conceptual Framework** — The theoretical underpinnings suggest a systems-level approach\n2. **Practical Applications** — Real-world implementations show promising results\n3. **Future Implications** — Emerging trends point toward continued development\n\nThe convergence of these dimensions creates a robust foundation for understanding the subject matter.`,
    ];
    return {
      answer: answers[Math.floor(Math.random() * answers.length)],
      sources: [
        { id: '1', documentId: 'doc1', documentName: 'Research Paper.pdf', excerpt: 'The methodology demonstrates a clear framework for analysis, building upon established theoretical foundations...', page: 12, relevanceScore: 0.94 },
        { id: '2', documentId: 'doc1', documentName: 'Research Paper.pdf', excerpt: 'Statistical analysis confirms the hypothesis with a confidence interval of 95%, supporting the primary conclusions...', page: 23, relevanceScore: 0.87 },
        { id: '3', documentId: 'doc2', documentName: 'Summary Report.pdf', excerpt: 'Implementation findings corroborate the theoretical predictions made in earlier sections of this study...', page: 5, relevanceScore: 0.78 },
      ],
    };
  },

  async generateInsights(): Promise<InsightsData> {
    await new Promise((r) => setTimeout(r, 2000));
    return {
      mindmap: {
        root: {
          id: 'root',
          label: 'Research Overview',
          type: 'root',
          children: [
            { id: 'n1', label: 'Methodology', type: 'branch', children: [{ id: 'n1a', label: 'Data Collection', type: 'leaf' }, { id: 'n1b', label: 'Analysis Framework', type: 'leaf' }, { id: 'n1c', label: 'Validation', type: 'leaf' }] },
            { id: 'n2', label: 'Findings', type: 'branch', children: [{ id: 'n2a', label: 'Primary Results', type: 'leaf' }, { id: 'n2b', label: 'Statistical Significance', type: 'leaf' }] },
            { id: 'n3', label: 'Applications', type: 'branch', children: [{ id: 'n3a', label: 'Industry Use Cases', type: 'leaf' }, { id: 'n3b', label: 'Future Research', type: 'leaf' }] },
            { id: 'n4', label: 'Conclusions', type: 'branch', children: [{ id: 'n4a', label: 'Key Takeaways', type: 'leaf' }, { id: 'n4b', label: 'Recommendations', type: 'leaf' }] },
          ],
        },
      },
      infographic: {
        title: 'Document Insights at a Glance',
        subtitle: 'Key metrics and findings from your uploaded materials',
        keyMetrics: [
          { id: '1', icon: '📊', title: 'Data Points', value: '2,847', description: 'Total data points analyzed', trend: 'up', color: '#58A6FF' },
          { id: '2', icon: '🎯', title: 'Accuracy', value: '94.2%', description: 'Confidence score', trend: 'up', color: '#3FB950' },
          { id: '3', icon: '📄', title: 'Pages', value: '156', description: 'Total processed', trend: 'neutral', color: '#D29922' },
          { id: '4', icon: '🔗', title: 'Refs', value: '48', description: 'Cross-references', trend: 'up', color: '#BC8CFF' },
        ],
        chartData: [
          { name: 'Technical', value: 45, color: '#58A6FF' },
          { name: 'Conceptual', value: 25, color: '#3FB950' },
          { name: 'Practical', value: 20, color: '#D29922' },
          { name: 'Future', value: 10, color: '#BC8CFF' },
        ],
        trendData: [
          { date: 'Phase 1', value: 20 },
          { date: 'Phase 2', value: 45 },
          { date: 'Phase 3', value: 30 },
          { date: 'Phase 4', value: 55 },
          { date: 'Phase 5', value: 48 },
        ]
      },

      summary: {
        title: 'Comprehensive Document Summary',
        overview: 'The uploaded documents present a comprehensive analysis of the subject matter, covering theoretical frameworks, empirical findings, and practical applications. The research demonstrates strong methodological rigor and provides actionable insights for practitioners in the field.',
        keyPoints: [
          'The study employs a mixed-methods approach combining quantitative analysis with qualitative insights',
          'Results show statistically significant improvements (p < 0.001) across all primary metrics',
          'Cross-validation with external datasets confirms the robustness of the findings',
          'Practical applications are validated through three independent case studies',
          'The framework is scalable and adaptable to various domain contexts',
        ],
        topics: [
          { name: 'Theoretical Foundation', description: 'Builds upon established literature with novel contributions to the field, synthesizing prior work into a coherent framework.' },
          { name: 'Empirical Evidence', description: 'Comprehensive dataset spanning multiple years and contexts, providing robust validation of the proposed models.' },
          { name: 'Implementation Strategy', description: 'Step-by-step methodology for practitioners to apply findings in real-world settings with measurable outcomes.' },
          { name: 'Future Directions', description: 'Identifies research gaps and proposes specific questions for subsequent investigation and development.' },
        ],
        conclusion: 'The research represents a significant advancement in the field, offering both theoretical contributions and practical guidance. The findings are well-supported by evidence and present clear pathways for implementation.',
      },
    };
  },
};
