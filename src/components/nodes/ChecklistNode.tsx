import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { CardData, ChecklistItem } from '../../types';
import { useBoardStore } from '../../store/useBoardStore';
import { PlusIcon } from '../Icons';

function ChecklistNodeInner({ id, data, selected }: NodeProps) {
  const d = data as CardData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const setSelected = useBoardStore((s) => s.setSelected);
  const items = d.checklist ?? [];

  const update = (next: ChecklistItem[]) =>
    updateNodeData(id, { checklist: next });
  const toggle = (itemId: string) =>
    update(items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)));
  const remove = (itemId: string) => update(items.filter((it) => it.id !== itemId));
  const add = () =>
    update([...items, { id: `i-${Date.now()}`, text: '', done: false }]);
  const setText = (itemId: string, text: string) =>
    update(items.map((it) => (it.id === itemId ? { ...it, text } : it)));

  return (
    <div
      className={`min-w-[240px] max-w-[320px] rounded-[10px] bg-[var(--surface)] border p-3 ${
        selected ? 'border-[var(--accent)]' : 'border-[var(--border)]'
      }`}
      style={d.color ? { background: d.color } : undefined}
      onClick={() => setSelected(id)}
    >
      <Handle type="target" position={Position.Left} />
      <input
        value={d.title}
        onChange={(e) => updateNodeData(id, { title: e.target.value })}
        className="w-full bg-transparent outline-none text-[13px] font-medium text-[var(--text)]"
        placeholder="Чек-лист"
      />
      <div className="mt-2 space-y-1">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={item.done}
              onChange={() => toggle(item.id)}
              className="accent-[var(--accent)]"
            />
            <input
              value={item.text}
              onChange={(e) => setText(item.id, e.target.value)}
              onDoubleClick={() => remove(item.id)}
              className={`flex-1 bg-transparent outline-none text-[12px] nodrag ${
                item.done
                  ? 'line-through text-[var(--text-tertiary)]'
                  : 'text-[var(--text-secondary)]'
              }`}
              placeholder="Пункт"
            />
          </div>
        ))}
      </div>
      <button
        onClick={add}
        className="mt-2 flex items-center gap-1 text-[11px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
      >
        <PlusIcon className="w-3 h-3" /> Добавить пункт
      </button>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export default memo(ChecklistNodeInner);