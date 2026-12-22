// Reads content/corner/*.md into the list of pieces. This runs on the server
// only, when the site is built (and on each request while developing).
// A file that breaks a rule stops the build with a message that names it.

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { KINDS, SIZES, pictureSrc, type Kind, type Piece, type Size } from '../boards/corner';

const DIR = path.join(process.cwd(), 'content', 'corner');

function read(file: string): Piece & { order: number } {
  const wrong = (what: string) => new Error(`content/corner/${file}: ${what}. See content/corner/_how-to.md.`);
  const id = file.slice(0, -3);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw wrong('the file name may only have small letters, digits and dashes');

  const text = readFileSync(path.join(DIR, file), 'utf8').replace(/\r\n/g, '\n');
  const cut = /^---\n([\s\S]*?)\n?---[ \t]*(?:\n|$)([\s\S]*)$/.exec(text);
  if (!cut) throw wrong('it has to begin with a header between two lines of ---');

  const head: Record<string, string> = {};
  for (const line of cut[1].split('\n')) {
    if (!line.trim()) continue;
    const at = line.indexOf(':');
    if (at < 1) throw wrong(`the header line "${line}" is not of the form "name: value"`);
    const value = line.slice(at + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (value) head[line.slice(0, at).trim().toLowerCase()] = value;
  }

  if (!KINDS.includes(head.kind as Kind)) throw wrong(`kind has to be one of ${KINDS.join(', ')}`);
  if (head.size && !SIZES.includes(head.size as Size)) throw wrong(`size has to be one of ${SIZES.join(', ')}`);
  if (head.order && Number.isNaN(Number(head.order))) throw wrong('order has to be a number');

  return {
    id,
    kind: head.kind as Kind,
    size: (head.size as Size) ?? 'mid',
    title: head.title,
    image: head.image && pictureSrc(head.image),
    alt: head.alt,
    note: head.note,
    body: cut[2].trim(),
    order: head.order ? Number(head.order) : Infinity,
  };
}

export function loadPieces(): Piece[] {
  return readdirSync(DIR)
    .filter(f => f.endsWith('.md') && !f.startsWith('_'))
    .map(read)
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
    .map(({ order: _order, ...p }) => { void _order; return p; });
}
