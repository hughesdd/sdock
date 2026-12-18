import { Board, BoardMeta } from '../types';

export const listBoards = (): Promise<BoardMeta[]> => window.sdock.listBoards();
export const loadBoard = (id: string): Promise<Board | null> =>
  window.sdock.loadBoard(id);
export const saveBoard = (board: Board): Promise<void> =>
  window.sdock.saveBoard(board);
export const deleteBoard = (id: string): Promise<void> =>
  window.sdock.deleteBoard(id);