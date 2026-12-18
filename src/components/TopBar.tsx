import { useBoardStore } from '../store/useBoardStore';
import { exportCanvasPng, exportBoardZip } from '../utils/export';
import {
  NoteIcon,
  ChecklistIcon,
  ImageIcon,
  PdfIcon,
  ExportIcon,
  ArchiveIcon,
  PaletteIcon,
  CursorIcon,
  PenIcon,
  EraserIcon,
  UndoIcon,
} from './Icons';

const DRAW_COLORS = ['#E8E9EC', '#0A84FF', '#30D158', '#FFD60A', '#FF453A'];
const DRAW_WIDTHS = [1.5, 2.5, 5];

export default function TopBar() {
  const addNode = useBoardStore((s) => s.addNode);
  const setCommandPaletteOpen = useBoardStore((s) => s.setCommandPaletteOpen);
  const saving = useBoardStore((s) => s.saving);
  const lastSavedAt = useBoardStore((s) => s.lastSavedAt);

  const drawTool = useBoardStore((s) => s.drawTool);
  const setDrawTool = useBoardStore((s) => s.setDrawTool);
  const drawColor = useBoardStore((s) => s.drawColor);
  const setDrawColor = useBoardStore((s) => s.setDrawColor);
  const drawWidth = useBoardStore((s) => s.drawWidth);
  const setDrawWidth = useBoardStore((s) => s.setDrawWidth);
  const undoStroke = useBoardStore((s) => s.undoStroke);
  const clearStrokes = useBoardStore((s) => s.clearStrokes);

  const openFile = async (type: 'image' | 'pdf') => {
    const filters =
      type === 'image'
        ? [{ name: 'Изображения', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp'] }]
        : [{ name: 'PDF', extensions: ['pdf'] }];
    const res = await window.sdock.openFile(filters);
    if (!res) return;
    addNode(type, undefined, {
      title: res.name,
      fileName: res.name,
      filePath: res.path,
      dataUrl: res.dataUrl,
    });
  };

  return (
    <div className="h-11 flex items-center px-3 gap-1 border-b border-[var(--border)] bg-[var(--surface-2)] shrink-0">
      <div className="w-16" />

      <button className="tb-btn" onClick={() => addNode('note')} title="Заметка">
        <NoteIcon className="w-4 h-4" />
      </button>
      <button className="tb-btn" onClick={() => addNode('checklist')} title="Чек-лист">
        <ChecklistIcon className="w-4 h-4" />
      </button>
      <button className="tb-btn" onClick={() => openFile('image')} title="Изображение">
        <ImageIcon className="w-4 h-4" />
      </button>
      <button className="tb-btn" onClick={() => openFile('pdf')} title="PDF">
        <PdfIcon className="w-4 h-4" />
      </button>

      <div className="w-px h-5 bg-[var(--border)] mx-1.5" />

      <button
        className={`tb-btn ${drawTool === 'select' ? '!text-[var(--text)] !bg-[var(--surface)]' : ''}`}
        onClick={() => setDrawTool('select')}
        title="Выделение (V)"
      >
        <CursorIcon className="w-4 h-4" />
      </button>
      <button
        className={`tb-btn ${drawTool === 'pen' ? '!text-[var(--accent)] !bg-[var(--surface)]' : ''}`}
        onClick={() => setDrawTool(drawTool === 'pen' ? 'select' : 'pen')}
        title="Перо (P)"
      >
        <PenIcon className="w-4 h-4" />
      </button>
      <button
        className={`tb-btn ${drawTool === 'eraser' ? '!text-[var(--accent)] !bg-[var(--surface)]' : ''}`}
        onClick={() => setDrawTool(drawTool === 'eraser' ? 'select' : 'eraser')}
        title="Ластик (E)"
      >
        <EraserIcon className="w-4 h-4" />
      </button>

      {drawTool !== 'select' && (
        <>
          <div className="w-px h-5 bg-[var(--border)] mx-1.5" />
          <div className="flex items-center gap-1">
            {DRAW_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setDrawColor(c)}
                className={`w-4 h-4 rounded-full border ${
                  drawColor === c ? 'border-[var(--accent)] scale-110' : 'border-transparent'
                }`}
                style={{ background: c }}
              />
            ))}
          </div>

          <div className="w-px h-5 bg-[var(--border)] mx-1.5" />
          <div className="flex items-center gap-1">
            {DRAW_WIDTHS.map((w) => (
              <button
                key={w}
                onClick={() => setDrawWidth(w)}
                className={`w-6 h-6 rounded-md flex items-center justify-center ${
                  drawWidth === w ? 'bg-[var(--surface)]' : ''
                }`}
                title={`Толщина ${w}`}
              >
                <span
                  className="rounded-full bg-[var(--text-secondary)]"
                  style={{ width: w + 2, height: w + 2 }}
                />
              </button>
            ))}
          </div>

          <button className="tb-btn" onClick={undoStroke} title="Отменить штрих">
            <UndoIcon className="w-4 h-4" />
          </button>
          <button
            className="tb-btn text-[11px] w-auto px-2"
            onClick={clearStrokes}
            title="Очистить всё рисование"
          >
            Очистить
          </button>
        </>
      )}

      <div className="flex-1" />

      <button className="tb-btn" onClick={exportCanvasPng} title="Экспорт PNG">
        <ExportIcon className="w-4 h-4" />
      </button>
      <button className="tb-btn" onClick={exportBoardZip} title="Экспорт ZIP">
        <ArchiveIcon className="w-4 h-4" />
      </button>
      <button
        className="tb-btn"
        onClick={() => setCommandPaletteOpen(true)}
        title="Command palette (Ctrl+K)"
      >
        <PaletteIcon className="w-4 h-4" />
      </button>
      <span className="ml-2 text-[11px] text-[var(--text-tertiary)]">
        {saving ? 'Сохранение...' : lastSavedAt ? 'Сохранено' : ''}
      </span>
    </div>
  );
}