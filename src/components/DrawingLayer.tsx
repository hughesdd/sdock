import {
  useRef,
  useState,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import { useReactFlow, ViewportPortal } from '@xyflow/react';
import { useBoardStore } from '../store/useBoardStore';
import { Stroke, StrokePoint } from '../types';

function pointsToPath(points: StrokePoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x} ${p.y} L ${p.x + 0.1} ${p.y + 0.1}`;
  }
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i].x + points[i + 1].x) / 2;
    const yc = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x} ${points[i].y} ${xc} ${yc}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

function distToSegment(p: StrokePoint, a: StrokePoint, b: StrokePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

export default function DrawingLayer() {
  const strokes = useBoardStore((s) => s.strokes);
  const drawTool = useBoardStore((s) => s.drawTool);
  const drawColor = useBoardStore((s) => s.drawColor);
  const drawWidth = useBoardStore((s) => s.drawWidth);
  const addStroke = useBoardStore((s) => s.addStroke);
  const setStrokes = useBoardStore((s) => s.setStrokes);

  const { screenToFlowPosition, getZoom, zoomTo } = useReactFlow();

  const [current, setCurrent] = useState<Stroke | null>(null);
  const drawingRef = useRef(false);
  const erasingRef = useRef(false);

  if (drawTool === 'select') {
    return (
      <ViewportPortal>
        <svg
          style={{
            position: 'absolute',
            overflow: 'visible',
            pointerEvents: 'none',
            left: 0,
            top: 0,
            width: 1,
            height: 1,
          }}
        >
          {strokes.map((s) => (
            <path
              key={s.id}
              d={pointsToPath(s.points)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </ViewportPortal>
    );
  }

  const toFlow = (e: PointerEvent) =>
    screenToFlowPosition({ x: e.clientX, y: e.clientY });

  const eraseAt = (pt: StrokePoint) => {
    const threshold = 12 / getZoom();
    const remaining = strokes.filter((stroke) => {
      const hitWidth = stroke.width / 2 + threshold;
      if (stroke.points.length === 1) {
        return (
          Math.hypot(pt.x - stroke.points[0].x, pt.y - stroke.points[0].y) >
          hitWidth
        );
      }
      for (let i = 0; i < stroke.points.length - 1; i++) {
        if (
          distToSegment(pt, stroke.points[i], stroke.points[i + 1]) <= hitWidth
        ) {
          return false;
        }
      }
      return true;
    });
    if (remaining.length !== strokes.length) {
      setStrokes(remaining);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const pt = toFlow(e);
    if (drawTool === 'pen') {
      drawingRef.current = true;
      setCurrent({
        id: `stroke-${Date.now()}`,
        points: [pt],
        color: drawColor,
        width: drawWidth,
      });
    } else if (drawTool === 'eraser') {
      erasingRef.current = true;
      eraseAt(pt);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const pt = toFlow(e);
    if (drawingRef.current && current) {
      setCurrent({ ...current, points: [...current.points, pt] });
    } else if (erasingRef.current) {
      eraseAt(pt);
    }
  };

  const finish = () => {
    if (drawingRef.current && current) {
      if (current.points.length > 0) addStroke(current);
      setCurrent(null);
    }
    drawingRef.current = false;
    erasingRef.current = false;
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    zoomTo(getZoom() * factor, { duration: 80 });
  };

  return (
    <>
      <ViewportPortal>
        <svg
          style={{
            position: 'absolute',
            overflow: 'visible',
            pointerEvents: 'none',
            left: 0,
            top: 0,
            width: 1,
            height: 1,
          }}
        >
          {strokes.map((s) => (
            <path
              key={s.id}
              d={pointsToPath(s.points)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {current && (
            <path
              d={pointsToPath(current.points)}
              fill="none"
              stroke={current.color}
              strokeWidth={current.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </ViewportPortal>

      <div
        className="absolute inset-0 z-10 touch-none"
        style={{ cursor: drawTool === 'pen' ? 'crosshair' : 'cell' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerLeave={finish}
        onWheel={onWheel}
      />
    </>
  );
}