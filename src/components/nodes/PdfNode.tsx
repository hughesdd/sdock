import { memo, useEffect, useRef, useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { CardData } from '../../types';
import { useBoardStore } from '../../store/useBoardStore';
import { PdfIcon } from '../Icons';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function PdfNodeInner({ id, data, selected }: NodeProps) {
  const d = data as CardData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const setSelected = useBoardStore((s) => s.setSelected);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const docRef = useRef<any>(null);
  const loadingTaskRef = useRef<any>(null);
  const renderTaskRef = useRef<any>(null);

  const [pageCount, setPageCount] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPdf() {
      if (!d.dataUrl) {
        docRef.current = null;
        loadingTaskRef.current = null;
        setPageCount(0);
        setPageNum(1);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const bytes = dataUrlToUint8Array(d.dataUrl);
        const loadingTask = pdfjsLib.getDocument({ data: bytes });
        loadingTaskRef.current = loadingTask;

        const pdf = await loadingTask.promise;

        if (cancelled) {
          loadingTask.destroy();
          return;
        }

        docRef.current = pdf;
        setPageCount(pdf.numPages);
        setPageNum(1);
      } catch (err) {
        if (!cancelled) {
          console.error('PDF load error:', err);
          setError('Не удалось открыть PDF');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPdf();

    return () => {
      cancelled = true;
      if (loadingTaskRef.current) {
        try {
          loadingTaskRef.current.destroy();
        } catch {}
        loadingTaskRef.current = null;
      }
      docRef.current = null;
    };
  }, [d.dataUrl]);

  useEffect(() => {
    let cancelled = false;

    async function renderPage() {
      const pdf = docRef.current;
      const canvas = canvasRef.current;
      if (!pdf || !canvas) return;

      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
          renderTaskRef.current = null;
        }

        const page = await pdf.getPage(pageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 260;
        const scale = targetWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });

        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Белый фон страницы — обязательно для тёмной темы
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, viewport.width, viewport.height);

        const renderContext = {
          canvasContext: ctx,
          viewport,
          background: '#FFFFFF',
        };

        const task = page.render(renderContext);
        renderTaskRef.current = task;
        await task.promise;
        renderTaskRef.current = null;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          console.error('PDF render error:', err);
          setError('Ошибка отрисовки PDF');
        }
      }
    }

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pageNum, pageCount]);

  return (
    <div
      className={`rounded-[10px] bg-[var(--surface)] border overflow-hidden ${
        selected ? 'border-[var(--accent)]' : 'border-[var(--border)]'
      }`}
      style={d.color ? { background: d.color } : undefined}
      onClick={() => setSelected(id)}
    >
      <Handle type="target" position={Position.Left} />

      {!d.dataUrl ? (
        <div className="w-[260px] h-[180px] flex flex-col items-center justify-center gap-2 text-[var(--text-tertiary)] text-[12px]">
          <PdfIcon className="w-8 h-8" />
          <span>PDF не загружен</span>
        </div>
      ) : error ? (
        <div className="w-[260px] h-[180px] flex flex-col items-center justify-center gap-2 text-[#FF453A] text-[12px] px-3 text-center">
          <span>{error}</span>
        </div>
      ) : (
        <div className="relative bg-[#0B0C0F] flex items-center justify-center min-h-[160px]">
          <canvas
            ref={canvasRef}
            className="block nodrag"
            style={{ display: loading ? 'none' : 'block' }}
          />
          {loading && (
            <div className="w-[260px] h-[180px] flex items-center justify-center text-[var(--text-tertiary)] text-[12px]">
              Загрузка PDF...
            </div>
          )}
        </div>
      )}

      {pageCount > 1 && (
        <div
          className="flex items-center justify-between px-2 py-1 border-t border-[var(--border)] bg-[var(--surface-2)] nodrag"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            disabled={pageNum <= 1}
            className="text-[11px] text-[var(--text-secondary)] disabled:opacity-30 hover:text-[var(--text)] px-1"
          >
            Назад
          </button>
          <span className="text-[10px] text-[var(--text-tertiary)]">
            {pageNum} / {pageCount}
          </span>
          <button
            onClick={() => setPageNum((p) => Math.min(pageCount, p + 1))}
            disabled={pageNum >= pageCount}
            className="text-[11px] text-[var(--text-secondary)] disabled:opacity-30 hover:text-[var(--text)] px-1"
          >
            Вперед
          </button>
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