import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { CardData } from '../../types';
import { useBoardStore } from '../../store/useBoardStore';

function NoteNodeInner({ id, data, selected }: NodeProps) {
  const d = data as CardData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const setSelected = useBoardStore((s) => s.setSelected);

  return (
    <div
      className={`min-w-[220px] max-w-[320px] rounded-[10px] bg-[var(--surface)] border p-3 ${
        selected ? 'border-[var(--accent)]' : 'border-[var(--border)]'
      }`}
      style={d.color ? { background: d.color } : undefined}
      onClick={() => setSelected(id)}
    >
      <Handle type="target" position={Position.Left} />
      <input
        value={d.title}
        onChange={(e) => updateNodeData(id, { title: e.target.value })}
        className="w-full bg-transparent outline-none text-[13px] font-medium text-[var(--text)] placeholder:text-[var(--text-tertiary)]"
        placeholder="Заголовок"
      />
      <textarea
        value={d.text ?? ''}
        onChange={(e) => updateNodeData(id, { text: e.target.value })}
        className="mt-2 w-full bg-transparent outline-none resize-none text-[12px] text-[var(--text-secondary)] placeholder:text-[var(--text-tertiary)] nodrag"
        placeholder="Текст заметки..."
        rows={3}
      />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export default memo(NoteNodeInner);