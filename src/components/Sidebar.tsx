import { useEffect, useRef, useState } from 'react';
import { useBoardStore } from '../store/useBoardStore';
import { PlusIcon, TrashIcon } from './Icons';

export default function Sidebar() {
  const boards = useBoardStore((s) => s.boards);
  const activeBoard = useBoardStore((s) => s.activeBoard);
  const openBoard = useBoardStore((s) => s.openBoard);
  const createBoard = useBoardStore((s) => s.createBoard);
  const deleteBoard = useBoardStore((s) => s.deleteBoard);

  const [query, setQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCreating) {
      inputRef.current?.focus();
    }
  }, [isCreating]);

  const filtered = boards.filter((b) =>
    b.name.toLowerCase().includes(query.toLowerCase())
  );

  const startCreate = () => {
    setNewName('');
    setIsCreating(true);
    setConfirmDeleteId(null);
  };

  const submitCreate = async () => {
    const name = newName.trim() || 'Новая доска';
    setIsCreating(false);
    setNewName('');
    await createBoard(name);
  };

  const cancelCreate = () => {
    setIsCreating(false);
    setNewName('');
  };

  const confirmDelete = async (id: string) => {
    setConfirmDeleteId(null);
    await deleteBoard(id);
  };

  return (
    <aside className="w-64 border-r border-[var(--border)] bg-[var(--surface-2)] flex flex-col shrink-0">
      <div className="p-2 border-b border-[var(--border)]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск досок"
          className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-md px-2 py-1.5 text-[12px] text-[var(--text)] outline-none focus:border-[var(--accent)]"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {filtered.map((b) => {
          const isConfirming = confirmDeleteId === b.id;
          return (
            <div
              key={b.id}
              onClick={() => {
                if (!isConfirming) openBoard(b.id);
              }}
              className={`group flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer text-[12px] ${
                activeBoard?.id === b.id
                  ? 'bg-[var(--surface)] text-[var(--text)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--surface)]'
              }`}
            >
              <span className="truncate">{b.name}</span>

              {isConfirming ? (
                <div
                  className="flex items-center gap-1.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => confirmDelete(b.id)}
                    className="text-[11px] text-[#FF453A] hover:underline"
                  >
                    Удалить
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="text-[11px] text-[var(--text-tertiary)] hover:text-[var(--text)]"
                  >
                    Отмена
                  </button>
                </div>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDeleteId(b.id);
                    setIsCreating(false);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-[var(--text-tertiary)] hover:text-[#FF453A] shrink-0"
                  title="Удалить доску"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-[12px] text-[var(--text-tertiary)] text-center py-4">
            Нет досок
          </div>
        )}
      </div>

      <div className="p-1.5 border-t border-[var(--border)]">
        {isCreating ? (
          <div className="space-y-1.5">
            <input
              ref={inputRef}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitCreate();
                }
                if (e.key === 'Escape') {
                  e.preventDefault();
                  cancelCreate();
                }
              }}
              placeholder="Название доски"
              className="w-full bg-[var(--surface)] border border-[var(--accent)] rounded-md px-2 py-1.5 text-[12px] text-[var(--text)] outline-none placeholder:text-[var(--text-tertiary)]"
            />
            <div className="flex items-center gap-1.5">
              <button
                onClick={submitCreate}
                className="flex-1 px-2 py-1 rounded-md text-[11px] text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--border)]"
              >
                Создать
              </button>
              <button
                onClick={cancelCreate}
                className="px-2 py-1 rounded-md text-[11px] text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                Отмена
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={startCreate}
            className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-[12px] text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--border)]"
          >
            <PlusIcon className="w-3.5 h-3.5" /> Новая доска
          </button>
        )}
      </div>
    </aside>
  );
}