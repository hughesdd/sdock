import { useBoardStore } from '../store/useBoardStore';

const COLORS = [
  { name: 'default', value: undefined as string | undefined },
  { name: 'blue', value: '#1D3A5F' },
  { name: 'green', value: '#1D3F2E' },
  { name: 'purple', value: '#3A2B4F' },
  { name: 'red', value: '#4A2328' },
  { name: 'yellow', value: '#4A3F1E' },
];

export default function Inspector() {
  const selectedId = useBoardStore((s) => s.selectedId);
  const nodes = useBoardStore((s) => s.nodes);
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const removeNode = useBoardStore((s) => s.removeNode);
  const node = nodes.find((n) => n.id === selectedId);

  if (!node) {
    return (
      <aside className="w-72 border-l border-[var(--border)] bg-[var(--surface-2)] shrink-0">
        <div className="p-4 text-[12px] text-[var(--text-tertiary)] text-center">
          Выберите объект на поле
        </div>
      </aside>
    );
  }

  const d = node.data;
  const tags = d.tags ?? [];

  return (
    <aside className="w-72 border-l border-[var(--border)] bg-[var(--surface-2)] shrink-0 overflow-y-auto">
      <div className="p-3 space-y-3">
        <div>
          <label className="text-[11px] text-[var(--text-tertiary)]">Заголовок</label>
          <input
            value={d.title}
            onChange={(e) => updateNodeData(node.id, { title: e.target.value })}
            className="w-full mt-1 bg-[var(--surface)] border border-[var(--border)] rounded-md px-2 py-1.5 text-[12px] text-[var(--text)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="text-[11px] text-[var(--text-tertiary)]">Теги</label>
          <div className="mt-1 flex flex-wrap gap-1">
            {tags.map((t, i) => (
              <span
                key={i}
                className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] flex items-center gap-1"
              >
                {t}
                <button
                  onClick={() =>
                    updateNodeData(node.id, {
                      tags: tags.filter((_, j) => j !== i),
                    })
                  }
                  className="text-[var(--text-tertiary)] hover:text-[var(--text)]"
                >
                  x
                </button>
              </span>
            ))}
            <input
              placeholder="+ тег"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                  updateNodeData(node.id, {
                    tags: [...tags, e.currentTarget.value.trim()],
                  });
                  e.currentTarget.value = '';
                }
              }}
              className="text-[11px] bg-transparent outline-none text-[var(--text-secondary)] min-w-[60px]"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] text-[var(--text-tertiary)]">Цвет</label>
          <div className="mt-1 flex gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c.name}
                onClick={() => updateNodeData(node.id, { color: c.value })}
                className={`w-6 h-6 rounded-md border ${
                  d.color === c.value
                    ? 'border-[var(--accent)]'
                    : 'border-[var(--border)]'
                }`}
                style={{ background: c.value ?? 'var(--surface)' }}
              />
            ))}
          </div>
        </div>

        {d.fileName && (
          <div>
            <label className="text-[11px] text-[var(--text-tertiary)]">Файл</label>
            <div className="mt-1 text-[12px] text-[var(--text-secondary)] truncate">
              {d.fileName}
            </div>
          </div>
        )}

        <button
          onClick={() => removeNode(node.id)}
          className="w-full mt-2 px-2 py-1.5 rounded-md text-[12px] text-[#FF453A] bg-[var(--surface)] border border-[var(--border)] hover:border-[#FF453A]"
        >
          Удалить
        </button>
      </div>
    </aside>
  );
}