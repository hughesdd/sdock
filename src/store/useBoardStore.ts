import { create } from 'zustand';
import {
  Node,
  Edge,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Connection,
  NodeChange,
  EdgeChange,
} from '@xyflow/react';
import { Board, BoardMeta, CardData, CardType, Stroke } from '../types';
import * as storage from '../utils/storage';

interface BoardState {
  boards: BoardMeta[];
  activeBoard: Board | null;
  nodes: Node<CardData>[];
  edges: Edge[];
  strokes: Stroke[];
  selectedId: string | null;
  saving: boolean;
  lastSavedAt: number | null;
  searchQuery: string;
  commandPaletteOpen: boolean;

  drawTool: 'select' | 'pen' | 'eraser';
  drawColor: string;
  drawWidth: number;

  loadBoards: () => Promise<void>;
  openBoard: (id: string) => Promise<void>;
  createBoard: (name: string) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  saveActiveBoard: () => Promise<void>;

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (c: Connection) => void;

  addNode: (
    type: CardType,
    position?: { x: number; y: number },
    data?: Partial<CardData>
  ) => void;
  updateNodeData: (id: string, patch: Partial<CardData>) => void;
  removeNode: (id: string) => void;
  setSelected: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  setCommandPaletteOpen: (open: boolean) => void;

  setDrawTool: (tool: 'select' | 'pen' | 'eraser') => void;
  setDrawColor: (color: string) => void;
  setDrawWidth: (width: number) => void;
  addStroke: (stroke: Stroke) => void;
  setStrokes: (strokes: Stroke[]) => void;
  undoStroke: () => void;
  clearStrokes: () => void;
}

function defaultTitle(type: CardType): string {
  switch (type) {
    case 'note':
      return 'Новая заметка';
    case 'checklist':
      return 'Чек-лист';
    case 'image':
      return 'Изображение';
    case 'pdf':
      return 'PDF';
  }
}

export const useBoardStore = create<BoardState>((set, get) => ({
  boards: [],
  activeBoard: null,
  nodes: [],
  edges: [],
  strokes: [],
  selectedId: null,
  saving: false,
  lastSavedAt: null,
  searchQuery: '',
  commandPaletteOpen: false,

  drawTool: 'select',
  drawColor: '#E8E9EC',
  drawWidth: 2.5,

  loadBoards: async () => {
    const boards = await storage.listBoards();
    set({ boards });
    if (boards.length === 0) {
      await get().createBoard('Моя доска');
    } else if (!get().activeBoard) {
      await get().openBoard(boards[0].id);
    }
  },

  openBoard: async (id) => {
    if (get().activeBoard && get().activeBoard!.id !== id) {
      await get().saveActiveBoard();
    }
    const board = await storage.loadBoard(id);
    if (!board) return;
    set({
      activeBoard: board,
      nodes: board.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: n.data,
      })) as Node<CardData>[],
      edges: board.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
      })),
      strokes: board.strokes ?? [],
      selectedId: null,
    });
  },

  createBoard: async (name) => {
    const id = `board-${Date.now()}`;
    const board: Board = {
      id,
      name,
      updatedAt: Date.now(),
      nodes: [],
      edges: [],
      strokes: [],
    };
    await storage.saveBoard(board);
    const boards = await storage.listBoards();
    set({ boards });
    await get().openBoard(id);
  },

  deleteBoard: async (id) => {
    await storage.deleteBoard(id);
    const boards = await storage.listBoards();
    set({ boards });
    if (get().activeBoard?.id === id) {
      set({ activeBoard: null, nodes: [], edges: [], strokes: [], selectedId: null });
      if (boards.length > 0) await get().openBoard(boards[0].id);
    }
  },

  saveActiveBoard: async () => {
    const state = get();
    if (!state.activeBoard) return;
    const board: Board = {
      ...state.activeBoard,
      nodes: state.nodes.map((n) => ({
        id: n.id,
        type: n.type as CardType,
        position: n.position,
        data: n.data,
      })),
      edges: state.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label as string | undefined,
      })),
      strokes: state.strokes,
      updatedAt: Date.now(),
    };
    await storage.saveBoard(board);
    set({ lastSavedAt: Date.now(), activeBoard: board });
  },

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) as Node<CardData>[] });
    scheduleSave();
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) });
    scheduleSave();
  },

  onConnect: (c) => {
    set({ edges: addEdge({ ...c, type: 'default' }, get().edges) });
    scheduleSave();
  },

  addNode: (type, position, data) => {
    const id = `${type}-${Date.now()}`;
    const node: Node<CardData> = {
      id,
      type,
      position: position ?? {
        x: 200 + Math.random() * 240,
        y: 160 + Math.random() * 180,
      },
      data: {
        cardType: type,
        title: defaultTitle(type),
        tags: [],
        ...data,
      },
    };
    set({ nodes: [...get().nodes, node], selectedId: id });
    scheduleSave();
  },

  updateNodeData: (id, patch) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...patch } } : n
      ),
    });
    scheduleSave();
  },

  removeNode: (id) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter((e) => e.source !== id && e.target !== id),
      selectedId: get().selectedId === id ? null : get().selectedId,
    });
    scheduleSave();
  },

  setSelected: (id) => set({ selectedId: id }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  setDrawTool: (tool) => set({ drawTool: tool }),
  setDrawColor: (color) => set({ drawColor: color }),
  setDrawWidth: (width) => set({ drawWidth: width }),

  addStroke: (stroke) => {
    set({ strokes: [...get().strokes, stroke] });
    scheduleSave();
  },

  setStrokes: (strokes) => {
    set({ strokes });
    scheduleSave();
  },

  undoStroke: () => {
    const s = get().strokes;
    if (!s.length) return;
    set({ strokes: s.slice(0, -1) });
    scheduleSave();
  },

  clearStrokes: () => {
    set({ strokes: [] });
    scheduleSave();
  },
}));

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const s = useBoardStore.getState();
    if (!s.activeBoard) return;
    const board: Board = {
      ...s.activeBoard,
      nodes: s.nodes.map((n) => ({
        id: n.id,
        type: n.type as CardType,
        position: n.position,
        data: n.data,
      })),
      edges: s.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label as string | undefined,
      })),
      strokes: s.strokes,
      updatedAt: Date.now(),
    };
    useBoardStore.setState({ saving: true });
    try {
      await storage.saveBoard(board);
      useBoardStore.setState({
        saving: false,
        lastSavedAt: Date.now(),
        activeBoard: board,
      });
    } catch {
      useBoardStore.setState({ saving: false });
    }
  }, 500);
}