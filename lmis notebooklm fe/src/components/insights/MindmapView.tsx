import { useMemo } from 'react';
import ReactFlow, { Node, Edge, Background, Controls, MiniMap, useNodesState, useEdgesState } from 'reactflow';
import 'reactflow/dist/style.css';
import type { MindmapData, MindmapNode } from '@/types';

const nodeColors = {
  root: { bg: '#1C2B3A', border: '#58A6FF', text: '#58A6FF' },
  branch: { bg: '#161B22', border: '#3FB950', text: '#3FB950' },
  leaf: { bg: '#0D1117', border: '#30363D', text: '#8B949E' },
};

function flattenToNodesAndEdges(node: MindmapNode, parent?: string, depth = 0, index = 0, siblings = 1): { nodes: Node[]; edges: Edge[] } {
  const allNodes: Node[] = [];
  const allEdges: Edge[] = [];
  const type = node.type || (depth === 0 ? 'root' : depth === 1 ? 'branch' : 'leaf');
  const colors = nodeColors[type as keyof typeof nodeColors] || nodeColors.leaf;

  const xSpacing = 220;
  const ySpacing = 90;
  const x = depth * xSpacing;
  const totalHeight = (siblings - 1) * ySpacing;
  const y = index * ySpacing - totalHeight / 2;

  allNodes.push({
    id: node.id,
    position: { x, y },
    data: { label: node.label },
    style: {
      background: colors.bg,
      border: `1.5px solid ${colors.border}`,
      color: colors.text,
      borderRadius: '10px',
      padding: '8px 14px',
      fontSize: '12px',
      fontWeight: type === 'root' ? 700 : type === 'branch' ? 600 : 400,
      fontFamily: '"Cabinet Grotesk", system-ui',
      minWidth: type === 'root' ? 140 : 120,
      textAlign: 'center' as const,
      boxShadow: type === 'root' ? '0 0 20px rgba(88,166,255,0.15)' : 'none',
    },
  });

  if (parent) {
    allEdges.push({
      id: `${parent}-${node.id}`,
      source: parent,
      target: node.id,
      style: { stroke: colors.border, strokeWidth: 1.5, opacity: 0.6 },
      type: 'smoothstep',
    });
  }

  if (node.children) {
    node.children.forEach((child, i) => {
      const { nodes, edges } = flattenToNodesAndEdges(child, node.id, depth + 1, i, node.children!.length);
      allNodes.push(...nodes);
      allEdges.push(...edges);
    });
  }

  return { nodes: allNodes, edges: allEdges };
}

export function MindmapView({ data }: { data: MindmapData }) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => flattenToNodesAndEdges(data.root),
    [data]
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="h-full w-full" style={{ minHeight: 400 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        style={{ background: 'transparent' }}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable={false}
      >
        <Background color="#21262D" gap={20} size={1} />
        <Controls
          style={{
            background: '#161B22',
            border: '1px solid #21262D',
            borderRadius: '8px',
          }}
        />
      </ReactFlow>
    </div>
  );
}
