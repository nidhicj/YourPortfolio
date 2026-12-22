'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Piece } from './corner';

// The pieces are read from content/corner/ on the server (corner/load.ts) and
// handed down from layout.tsx, so the Corner board can list them without
// BoardRail.tsx having to pass anything along.
const Pieces = createContext<Piece[]>([]);
export const usePieces = () => useContext(Pieces);
export function PiecesProvider({ pieces, children }: { pieces: Piece[]; children: ReactNode }) {
  return <Pieces.Provider value={pieces}>{children}</Pieces.Provider>;
}
