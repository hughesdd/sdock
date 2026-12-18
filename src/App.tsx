import { useEffect } from 'react';
import Canvas from './components/Canvas';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Inspector from './components/Inspector';
import CommandPalette from './components/CommandPalette';
import { useBoardStore } from './store/useBoardStore';

export default function App() {
  const loadBoards = useBoardStore((s) => s.loadBoards);
  const setDrawTool = useBoardStore((s) => s.setDrawTool);

  useEffect(() => {
    loadBoards();
  }, [loadBoards]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key.toLowerCase() === 'p') setDrawTool('pen');
      if (e.key.toLowerCase() === 'e') setDrawTool('eraser');
      if (e.key.toLowerCase() === 'v' || e.key === 'Escape') setDrawTool('select');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setDrawTool]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--bg)] text-[var(--text)] overflow-hidden">
      <TopBar />
      <div className="flex-1 flex min-h-0">
        <Sidebar />
        <div className="flex-1 min-w-0">
          <Canvas />
        </div>
        <Inspector />
      </div>
      <CommandPalette />
    </div>
  );
}