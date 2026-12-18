import { useEffect, useMemo, useRef, useState } from 'react';
import { useBoardStore } from '../store/useBoardStore';
import { exportCanvasPng, exportBoardZip } from '../utils/export';

interface Action {
  id: string;
  label: string;
  run: () => void;
}

export default function CommandPalette() {
  const open = useBoardStore((s) => s.commandPaletteOpen);
  const setOpen = useBoardStore((s) => s.setCommandPaletteOpen);
  const addNode = useBoardStore((s) => s.addNode);
  const boards = useBoardStore((s) => s.boards);
  const openBoard = useBoardStore((s) => s.openBoard);
  const nodes = useBoardStore((s) => s.nodes);
  const setSelected = useBoardStore((s) => s.setSelected);

  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useBoardStore.getState();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        st.setCommandPaletteOpen(!st.commandPaletteOpen);
      }
      if (e.key === 'Escape' && st.commandPaletteOpen) {
        st.setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const actions = useMemo<Action[]>(() => {
    const items: Action[] = [
      {
        id: 'new-note',
        label: 'Создать заметку',
        run: () => addNode('note'),
      },
      {
        id: 'new-checklist',
        label: 'Создать чек-лист',
        run: () => addNode('checklist'),
      },
      {
        id: 'export-png',
        label: 'Экспортировать PNG',
        run: () => {
          exportCanvasPng();
        },
      },
      {
        id: 'export-zip',
        label: 'Экспортировать ZIP (заметки и файлы)',
        run: () => {
          exportBoardZip();
        },
      },
      ...boards.map((b) => ({
        id: `board-${b.id}`,
        label: `Перейти к доске: ${b.name}`,
        run: () => openBoard(b.id),
      })),
      ...nodes.map((n) => ({
        id: `node-${n.id}`,
        label: `Карточка: ${n.data.title}`,
        run: () => setSelected(n.id),
      })),
    ];
    const q = query.trim().toLowerCase();
    return q ? items.filter((a) => a.label.toLowerCase().includes(q)) : items;
  }, [query, boards, nodes, addNode, openBoard, setSelected]);

  if (!open) return null;

  const execute = (i: number) => {
    const a = actions[i];
    if (!a) return;
    a.run();
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-start justify-center pt-[15vh] z-50"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-[560px] max-w-[90vw] bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden"
        style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setIndex((i) => Math.min(i + 1, actions.length - 1));
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setIndex((i) => Math.max(i - 1, 0));
            }
            if (e.key === 'Enter') {
              e.preventDefault();
              execute(index);
            }
          }}
          placeholder="Команда или поиск..."
          className="w-full bg-transparent px-4 py-3 text-[13px] text-[var(--text)] outline-none border-b border-[var(--border)] placeholder:text-[var(--text-tertiary)]"
        />
        <div className="max-h-[340px] overflow-y-auto py-1">
          {actions.map((a, i) => (
            <div
              key={a.id}
              onMouseEnter={() => setIndex(i)}
              onClick={() => execute(i)}
              className={`px-4 py-2 text-[12px] cursor-pointer ${
                i === index
                  ? 'bg-[var(--surface-2)] text-[var(--text)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {a.label}
            </div>
          ))}
          {actions.length === 0 && (
            <div className="px-4 py-3 text-[12px] text-[var(--text-tertiary)]">
              Нет совпадений
            </div>
          )}
        </div>
      </div>
    </div>
  );
}