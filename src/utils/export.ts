import { toPng } from 'html-to-image';

export async function exportCanvasPng() {
  const flowEl = document.querySelector('.react-flow') as HTMLElement | null;
  if (!flowEl) return;

  const hideTargets = [
    '.react-flow__controls',
    '.react-flow__minimap',
    '.react-flow__panel',
  ].map((sel) => flowEl.querySelector(sel) as HTMLElement | null);

  hideTargets.forEach((el) => el && (el.style.display = 'none'));

  try {
    const dataUrl = await toPng(flowEl, {
      backgroundColor: '#0E0F12',
      pixelRatio: 2,
      cacheBust: true,
    });
    await window.sdock.saveFile('sdock-board.png', dataUrl);
  } finally {
    hideTargets.forEach((el) => el && (el.style.display = ''));
  }
}