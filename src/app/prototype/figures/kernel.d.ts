// Types for the parts of the engine our figures call. The full index is at the
// top of kernel.js.
export type P2 = [number, number];
export type P3 = [number, number, number];
export interface Sample { u: number; v: number; nu: number; nv: number }
export type Project = (x: number, y: number, z: number) => P2;
export interface Camera { readonly __camera: never }
export interface Spring { x: number; t: number }
export interface Tween { readonly __tween: never }
export interface Solid { g: SVGGElement; sil: SVGPathElement; cr: SVGPathElement }
export interface Disposer { add(fn: () => void): void; dispose(): void }

export const HL: {
  Cam(azimuth: number, k: number, scale: number): Camera;
  fit(c: Camera, points: P3[], cx: number, cy: number): void;
  proj(c: Camera): Project;
  unproj(c: Camera, sx: number, sy: number, z: number): P2;
  facing(c: Camera): (s: Sample) => boolean;
  rrect(u0: number, v0: number, u1: number, v1: number, r: number, n: number): Sample[];
  rings(x0: number, y0: number, x1: number, y1: number, r: number, b: number): [Sample[], Sample[]];
  prism(P: Project, front: (s: Sample) => boolean, ring: Sample[], inner: Sample[], z0: number, z1: number): { sil: string; crease: string };
  ringAt(P: Project, ring: Sample[], z: number): P2[];
  run(ring: Sample[], keep: (s: Sample) => boolean): Sample[];
  hull(points: P2[]): P2[];
  fillet(points: P2[], radii: number[], n?: number): P2[];
  poly(points: P2[]): string;
  open(points: P2[]): string;
  seg(a: P2, b: P2): string;
  clamp(v: number, a: number, b: number): number;
  rad(deg: number): number;
  spring(x: number, opts?: { k?: number; c?: number; m?: number; eps?: number }): Spring;
  stepS(s: Spring, dt: number): boolean;
  tween(v: number, duration?: number): Tween;
  tset(t: Tween, to: number, now: number, delay: number): void;
  tval(t: Tween, now: number): number;
  tdone(t: Tween, now: number): boolean;
  mk<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element): SVGElementTagNameMap[K];
  solid(parent: Element): Solid;
  put(s: Solid, paths: { sil: string; crease: string }): void;
  flatDot(parent: Element, c: Camera, r: number, cls: string): SVGElement;
  place(el: SVGElement, at: P2): void;
  register(stage: Element, tick: (dt: number, now: number) => boolean): { wake(): void; unregister(): void };
  pointer(stage: HTMLElement, on: { move(p: P2): void; down?(p: P2): void; leave(): void }): () => void;
  disposer(): Disposer;
  inject(root: Document): void;
};
