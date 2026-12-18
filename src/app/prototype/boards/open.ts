// Pressing a board's spine is how the rail already moves, so reuse that.
export const BOARD = { intro: 0, work: 1, blog: 2, contact: 3 } as const;
export const openBoard = (i: number) => document.querySelector<HTMLElement>(`[data-spine="${i}"]`)?.click();

// A letter started somewhere else, for the Contact board to pick up.
export const LETTER = 'prototype:letter';
export interface Draft { kind: number; text: string }
export function startLetter(draft: Draft) {
  window.dispatchEvent(new CustomEvent<Draft>(LETTER, { detail: draft }));
  openBoard(BOARD.contact);
}
