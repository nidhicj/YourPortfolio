// The pieces on the Corner board: artwork, photographs and writing.
//
// The pieces themselves are not here. Each one is a file in content/corner/,
// and content/corner/_how-to.md says how to write one. corner/load.ts reads the
// folder when the site is built, and boards/pieces.tsx hands the list to the board.
// This file holds only what the board and the pages share.

export type Kind = 'artwork' | 'photo' | 'writing';
export type Size = 'wide' | 'tall' | 'big' | 'mid' | 'small';
export const KINDS: Kind[] = ['artwork', 'photo', 'writing'];
export const SIZES: Size[] = ['wide', 'tall', 'big', 'mid', 'small'];

export interface Piece {
  id: string;       // the file's name, and the address: /corner/<id>
  kind: Kind;
  size: Size;
  title?: string;
  image?: string;   // artwork and photographs
  alt?: string;     // what the picture shows, for anyone who cannot see it
  note?: string;    // writing: a line about the piece
  body: string;     // the story behind an artwork or a photograph; for writing, the piece itself
}

export const KIND: Record<Kind, string> = { artwork: 'Artwork', photo: 'Photograph', writing: 'Writing' };
export const A_KIND: Record<Kind, string> = { artwork: 'artwork', photo: 'photograph', writing: 'piece of writing' };

export const pieceHref = (id: string) => `/corner/${id}`;
export const pieceName = (p: Piece) => p.title ?? KIND[p.kind];
/** A picture named in a piece's file is a file in public/corner/. */
export const pictureSrc = (name: string) => (name.startsWith('/') ? name : `/corner/${name}`);

export type Part = { is: 'p' | 'h'; text: string } | { is: 'img'; src: string; alt: string };
/** The text of a piece, by the rules in _how-to.md: paragraphs, `## ` headings and pictures. */
export function parts(body: string): Part[] {
  return body.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map((x): Part => {
    const img = /^!\[(.*)\]\((.+)\)$/.exec(x);
    if (img) return { is: 'img', alt: img[1], src: pictureSrc(img[2].trim()) };
    if (x.startsWith('## ')) return { is: 'h', text: x.slice(3).trim() };
    return { is: 'p', text: x.replace(/\s*\n\s*/g, ' ') };
  });
}
