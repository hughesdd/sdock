import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { useBoardStore } from '../store/useBoardStore';
import { CardData, ChecklistItem } from '../types';

async function captureCanvas(): Promise<string | null> {
  const flowEl = document.querySelector('.react-flow') as HTMLElement | null;
  if (!flowEl) return null;

  const hideTargets = [
    '.react-flow__controls',
    '.react-flow__minimap',
    '.react-flow__panel',
  ].map((sel) => flowEl.querySelector(sel) as HTMLElement | null);

  hideTargets.forEach((el) => el && (el.style.display = 'none'));

  try {
    return await toPng(flowEl, {
      backgroundColor: '#0E0F12',
      pixelRatio: 2,
      cacheBust: true,
    });
  } finally {
    hideTargets.forEach((el) => el && (el.style.display = ''));
  }
}

export async function exportCanvasPng() {
  const dataUrl = await captureCanvas();
  if (!dataUrl) return;
  await window.sdock.saveFile('sdock-board.png', dataUrl);
}

function formatChecklist(items?: ChecklistItem[]): string {
  if (!items || items.length === 0) return '';
  return items
    .map((it) => `  [${it.done ? 'x' : ' '}] ${it.text}`)
    .join('\n');
}

function buildNotesText(nodes: { data: CardData }[]): string {
  if (nodes.length === 0) return 'Доска пуста.\n';

  const blocks = nodes.map((n, index) => {
    const d = n.data;
    const lines: string[] = [];
    lines.push(`=== ${index + 1}. ${d.title || 'Без названия'} ===`);
    if (d.tags && d.tags.length > 0) {
      lines.push(`Теги: ${d.tags.join(', ')}`);
    }
    if (d.text) {
      lines.push('');
      lines.push(d.text);
    }
    if (d.checklist && d.checklist.length > 0) {
      lines.push('');
      lines.push(formatChecklist(d.checklist));
    }
    if (d.fileName) {
      lines.push('');
      lines.push(`Файл: files/${d.fileName}`);
    }
    return lines.join('\n');
  });

  return `SDock — экспорт заметок\n\n${blocks.join('\n\n')}\n`;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, '_');
}

export async function exportBoardZip() {
  const state = useBoardStore.getState();
  const nodes = state.nodes;

  const zip = new JSZip();

  const preview = await captureCanvas();
  if (preview) {
    const base64 = preview.split(',')[1] ?? '';
    zip.file('preview.png', base64, { base64: true });
  }

  zip.file('notes.txt', buildNotesText(nodes));

  const filesFolder = zip.folder('files');
  const usedNames = new Set<string>();

  nodes.forEach((node, index) => {
    const d = node.data as CardData;
    if (!d.dataUrl) return;

    const commaIdx = d.dataUrl.indexOf(',');
    if (commaIdx === -1) return;
    const base64 = d.dataUrl.slice(commaIdx + 1);

    let name = sanitizeFileName(d.fileName || `file-${index + 1}`);
    if (!/\.[a-z0-9]+$/i.test(name)) {
      name += d.cardType === 'pdf' ? '.pdf' : '.png';
    }

    let finalName = name;
    let counter = 1;
    while (usedNames.has(finalName.toLowerCase())) {
      const dot = name.lastIndexOf('.');
      if (dot === -1) {
        finalName = `${name}-${counter}`;
      } else {
        finalName = `${name.slice(0, dot)}-${counter}${name.slice(dot)}`;
      }
      counter++;
    }
    usedNames.add(finalName.toLowerCase());

    filesFolder?.file(finalName, base64, { base64: true });
  });

  const zipBase64 = await zip.generateAsync({ type: 'base64' });
  const boardName = sanitizeFileName(state.activeBoard?.name || 'sdock-board');
  await window.sdock.saveFile(
    `${boardName}.zip`,
    `data:application/zip;base64,${zipBase64}`
  );
}