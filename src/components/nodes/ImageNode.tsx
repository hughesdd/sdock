import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { CardData } from '../../types';
import { useBoardStore } from '../../store/useBoardStore';

function ImageNodeInner({ id, data, selected }: NodeProps) {
  const d = data as CardData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const setSelected = useBoardStore((s) => s.setSelected);

  return (
    <div
      className={`rounded-[10px] bg-[var(--surface)] border overflow-hidden ${
        selected ? 'border-[var(--accent)]' : 'border-[var(--border)]'
      }`}
      style={d.color ? { background: d.color } : undefined}
      onClick={() => setSelected(id)}
    >
      <Handle type="target" position={Position.Left} />
      {d.dataUrl ? (
        <img
          src={d.dataUrl}
          alt={d.fileName ?? d.title}
          className="max-w-[320px] max-h-[240px] object-contain bg-[#0B0C0F]"
        />
      ) : (
        <div className="w-[240px] h-[160px] flex items-center justify-center text-[var(--text-tertiary)] text-[12px]">
          Изображение не загружено
        </div>
      )}
      <div className="p-2">
        <input
          value={d.title}
          onChange={(e) => updateNodeData(id, { title: e.target.value })}
          className="w-full bg-transparent outline-none text-[12px] text-[var(--text)]"
        />
        {d.fileName && (
          <div className="text-[10px] text-[var(--text-tertiary)] truncate mt-0.5">
            {d.fileName}
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export default memo(ImageNodeInner);