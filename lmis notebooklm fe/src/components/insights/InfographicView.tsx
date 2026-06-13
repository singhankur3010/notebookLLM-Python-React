import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Download, BarChart2, PieChart as PieChartIcon, Activity } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, 
  PieChart, Pie, AreaChart, Area, CartesianGrid 
} from 'recharts';
import type { InfographicData, InfographicItem } from '@/types';

export function InfographicView({ data }: { data: InfographicData }) {
  const handleDownload = () => {
    const content = `# ${data.title}\n\n${data.subtitle || ''}\n\n## Key Metrics\n\n${data.keyMetrics
      .map((item) => `### ${item.icon} ${item.title}\n**Value:** ${item.value}\n${item.description || ''}`)
      .join('\n\n')}`;
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'infographic.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full overflow-y-auto px-1 pb-6 custom-scrollbar">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6 pt-2">
        <div>
          <h3 className="text-lg font-display font-bold text-text-primary tracking-tight">{data.title}</h3>
          {data.subtitle && <p className="text-sm text-text-secondary mt-1">{data.subtitle}</p>}
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-elevated border border-border text-xs font-medium text-text-secondary hover:text-accent hover:border-accent/30 transition-all flex-shrink-0 shadow-sm"
        >
          <Download size={13} />
          Export Report
        </button>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {data.keyMetrics.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group bg-elevated border border-border rounded-2xl p-4 hover:border-accent/20 transition-all relative overflow-hidden"
            style={{ borderLeftColor: item.color, borderLeftWidth: 4 }}
          >
            <div className="relative flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{item.icon}</span>
                  <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">{item.title}</p>
                </div>
                <div className="flex items-baseline gap-2">
                  <h4 className="text-2xl font-display font-bold text-text-primary" style={{ color: item.color }}>
                    {item.value}
                  </h4>
                  {item.trend && <TrendBadge trend={item.trend} />}
                </div>
                {item.description && (
                  <p className="text-xs text-text-tertiary mt-2 line-clamp-2 leading-relaxed">{item.description}</p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="space-y-6">
        {/* Bar Chart & Pie Chart Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Comparison Bar Chart */}
          <div className="bg-elevated border border-border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-6">
              <BarChart2 size={16} className="text-accent" />
              <h4 className="text-sm font-bold text-text-primary">Comparative Analysis</h4>
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.chartData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#30363d" opacity={0.3} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 10, fill: '#8b949e' }} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    tick={{ fontSize: 10, fill: '#8b949e' }} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                    contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', borderRadius: '12px', fontSize: '12px', border: '1px solid rgba(255,255,255,0.1)' }}
                    itemStyle={{ color: '#c9d1d9' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={32}>
                    {data.chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#58A6FF'} fillOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Distribution Pie Chart */}
          <div className="bg-elevated border border-border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-6">
              <PieChartIcon size={16} className="text-success" />
              <h4 className="text-sm font-bold text-text-primary">Distribution Overview</h4>
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.chartData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {data.chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#58A6FF'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', borderRadius: '12px', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Trend Area Chart */}
        <div className="bg-elevated border border-border rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-6">
            <Activity size={16} className="text-danger" />
            <h4 className="text-sm font-bold text-text-primary">Progression & Trends</h4>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#58A6FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#58A6FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#30363d" opacity={0.3} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8b949e' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#8b949e' }} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#58A6FF" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrendBadge({ trend }: { trend: 'up' | 'down' | 'neutral' }) {
  const config = {
    up: { icon: TrendingUp, color: 'text-success bg-success/10', label: '+Increase' },
    down: { icon: TrendingDown, color: 'text-danger bg-danger/10', label: '-Decrease' },
    neutral: { icon: Minus, color: 'text-text-tertiary bg-surface', label: 'Stable' }
  };
  
  const { icon: Icon, color, label } = config[trend];
  
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase ${color}`}>
      <Icon size={10} />
      {label}
    </span>
  );
}


