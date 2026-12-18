export type CardType = 'note' | 'checklist' | 'image' | 'pdf';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export type CardData = {
  cardType: CardType;
  title: string;
  text?: string;
  checklist?: ChecklistItem[];
  tags: string[];
  color?: string;
  fileName?: string;
  filePath?: string;
  dataUrl?: string;
};

export interface CardNode {
  id: string;
  type: CardType;
  position: { x: number; y: number };
  data: CardData;
}

export interface BoardEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface StrokePoint {
  x: number;
  y: number;
}

export interface Stroke {
  id: string;
  points: StrokePoint[];
  color: string;
  width: number;
}

export interface BoardMeta {
  id: string;
  name: string;
  updatedAt: number;
}

export interface Board extends BoardMeta {
  nodes: CardNode[];
  edges: BoardEdge[];
  strokes?: Stroke[];
}

declare global {
  interface Window {
    sdock: {
      listBoards: () => Promise<BoardMeta[]>;
      loadBoard: (id: string) => Promise<Board | null>;
      saveBoard: (board: Board) => Promise<void>;
      deleteBoard: (id: string) => Promise<void>;
      openFile: (
        filters: { name: string; extensions: string[] }[]
      ) => Promise<{ path: string; name: string; dataUrl?: string } | null>;
      saveFile: (defaultName: string, dataUrl: string) => Promise<boolean>;
    };
  }
}