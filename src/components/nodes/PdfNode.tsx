import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { CardData } from '../../types';
import { useBoardStore } from '../../store/useBoardStore';
import { PdfIcon } from '../Icons';

function PdfNodeInner({ id, data, selected }: NodeProps) {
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
        <embed
          src={`${d.dataUrl}#toolbar=0&navpanes=0&scrollbar=0`}
          type="application/pdf"
          className="w-[260px] h-[300px] bg-[#0B0C0F]"
        />
      ) : (
        <div className="w-[260px] h-[180px] flex flex-col items-center justify-center gap-2 text-[var(--text-tertiary)] text-[12px]">
          <PdfIcon className="w-8 h-8" />
          <span>PDF не загружен</span>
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

export default memo(PdfNodeInner);