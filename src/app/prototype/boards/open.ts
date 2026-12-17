// Pressing a board's spine is how the rail already moves, so reuse that.
export const openBoard = (i: number) => document.querySelector<HTMLElement>(`[data-spine="${i}"]`)?.click();

// Picks the project on the Work board first, so it is already open when the board arrives.
export function openProject(id: string) {
  document.querySelector<HTMLElement>(`[data-project="${id}"]`)?.click();
  openBoard(1);
}
