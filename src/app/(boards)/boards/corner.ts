// The pieces on the Corner board: artwork, photographs and writing.
//
// To add or fill a piece:
//   1. Put the picture in public/corner/ (writing needs none).
//   2. Give the piece its `image` ('/corner/name.jpg') and `alt`, or its `text`.
//   3. Write `title` and `story`. A blank line in `text` or `story` starts a new paragraph.
// The `id` becomes the address: /corner/<id>. A piece with nothing in it yet
// shows as an empty slot, on the board and on its page.
//
// `size` is the block's place in the 12-column grid (corner.module.css):
//   wide 7 x 3, tall 5 x 5, big 5 x 3, mid 4 x 2, small 3 x 2.
// A row fills when its widths add up to 12; the order here is the order on the board.

export type Kind = 'artwork' | 'photo' | 'writing';
export type Size = 'wide' | 'tall' | 'big' | 'mid' | 'small';

export interface Piece {
  id: string;
  kind: Kind;
  size: Size;
  title?: string;
  image?: string;   // artwork and photographs
  alt?: string;     // what the picture shows, for anyone who cannot see it
  text?: string;    // writing: the piece itself
  story?: string;   // the caption or back story, on the piece's own page
}

export const KIND: Record<Kind, string> = { artwork: 'Artwork', photo: 'Photograph', writing: 'Writing' };

// Empty on purpose: the pieces and their stories are Nidhi's to add.
export const PIECES: Piece[] = [
  { id: 'artwork-1', kind: 'artwork', size: 'wide' },
  { id: 'photo-1', kind: 'photo', size: 'tall' },
  { id: 'writing-1', kind: 'writing', size: 'mid' },
  { id: 'photo-2', kind: 'photo', size: 'small' },
  { id: 'artwork-2', kind: 'artwork', size: 'big' },
  { id: 'writing-2', kind: 'writing', size: 'wide' },
  { id: 'photo-3', kind: 'photo', size: 'mid' },
];

export const piece = (id: string) => PIECES.find(p => p.id === id)!;
export const pieceHref = (id: string) => `/corner/${id}`;
export const pieceName = (p: Piece) => p.title ?? KIND[p.kind];
export const paragraphs = (words: string) => words.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
