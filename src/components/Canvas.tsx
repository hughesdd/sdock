import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  NodeTypes,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useBoardStore } from '../store/useBoardStore';
import NoteNode from './nodes/NoteNode';
import ChecklistNode from './nodes/ChecklistNode';
import ImageNode from './nodes/ImageNode';
import PdfNode from './nodes/PdfNode';
import DrawingLayer from './DrawingLayer';

const nodeTypes: NodeTypes = {
  note: NoteNode,
  checklist: ChecklistNode,
  image: ImageNode,
  pdf: PdfNode,
};

function CanvasInner() {
  const nodes = useBoardStore((s) => s.nodes);
  const edges = useBoardStore((s) => s.edges);
  const drawTool = useBoardStore((s) => s.drawTool);
  const onNodesChange = useBoardStore((s) => s.onNodesChange);
  const onEdgesChange = useBoardStore((s) => s.onEdgesChange);
  const onConnect = useBoardStore((s) => s.onConnect);
  const setSelected = useBoardStore((s) => s.setSelected);

  const isDrawing = drawTool !== 'select';

  return (
    <div className="relative w-full h-full bg-[var(--bg)]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, n) => !isDrawing && setSelected(n.id)}
        onPaneClick={() => !isDrawing && setSelected(null)}
        panOnDrag={!isDrawing}
        nodesDraggable={!isDrawing}
        elementsSelectable={!isDrawing}
        zoomOnScroll={!isDrawing}
        zoomOnPinch={!isDrawing}
        fitView
        minZoom={0.1}
        maxZoom={2}
        defaultEdgeOptions={{
          style: { stroke: '#3A3D45', strokeWidth: 1.5 },
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#2A2C33"
        />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={() => '#3A3D45'}
          maskColor="rgba(14,15,18,0.8)"
        />
      </ReactFlow>

      <DrawingLayer />
    </div>
  );
}

export default function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}