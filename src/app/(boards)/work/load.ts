// Reads content/work/<project>/project.md into the list of projects. This runs
// on the server only, when the site is built (and on each request while
// developing). A file that breaks a rule stops the build with a message that names it.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  DRAWINGS, EXHIBITS, GROUND, SECTIONS, WIDGETS, WINDOWS, mediaHref,
  type Block, type Drawing, type Exhibit, type Fill, type Media, type Part, type Project, type SectionKey, type Widget, type WindowName,
} from '../boards/projects';
import { MAT_NAMES, matVar, type MatName } from '../palette';

const DIR = path.join(process.cwd(), 'content', 'work');
const PUBLIC = path.join(process.cwd(), 'public');

/** The kinds of file a project's folder may hold next to its project.md. */
export const MEDIA: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml',
  mp4: 'video/mp4', webm: 'video/webm',
};
const ext = (file: string) => file.slice(file.lastIndexOf('.') + 1).toLowerCase();
const isMedia = (file: string) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(file) && ext(file) in MEDIA;

const folders = () => readdirSync(DIR, { withFileTypes: true })
  .filter(d => d.isDirectory() && !/^[_.]/.test(d.name)).map(d => d.name);
/** The pictures and clips in one project's folder. */
export const mediaFiles = (id: string) => (folders().includes(id) ? readdirSync(path.join(DIR, id)).filter(isMedia) : []);
export const mediaPath = (id: string, file: string) => path.join(DIR, id, file);

const TITLES = SECTIONS.map(x => x.title);
const one = (lines: string[]) => lines.join(' ').replace(/\s+/g, ' ').trim();
/** Lines into paragraphs: a blank line starts a new one. */
const paragraphs = (lines: string[]) => lines.join('\n').split(/\n\s*\n/).map(x => one(x.split('\n'))).filter(Boolean);

function read(id: string): Project & { order: number } {
  const wrong = (what: string) => new Error(`content/work/${id}/project.md: ${what}. See content/work/_how-to.md.`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw wrong('the folder name may only have small letters, digits and dashes');
  const file = path.join(DIR, id, 'project.md');
  if (!existsSync(file)) throw wrong('the folder has no project.md');

  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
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

  // A name that begins with / is a file in public/. Any other is a file in the project's own folder.
  const media = (name: string, poster?: string): Media => {
    const src = (n: string) => {
      if (n.startsWith('/')) {
        if (!(ext(n) in MEDIA) || !existsSync(path.join(PUBLIC, n))) throw wrong(`"${n}" is not a picture or a clip in public/`);
        return n;
      }
      if (!isMedia(n)) throw wrong(`"${n}" is not a picture or a clip (${Object.keys(MEDIA).join(', ')}), or its name has spaces in it`);
      if (!existsSync(mediaPath(id, n))) throw wrong(`"${n}" is not in content/work/${id}/`);
      return mediaHref(id, n);
    };
    const video = /^(mp4|webm)$/.test(ext(name));
    if (poster && !video) throw wrong('poster goes with a tile that is a clip');
    if (poster && /^(mp4|webm)$/.test(ext(poster))) throw wrong('poster has to be a picture');
    return { src: src(name), video, poster: poster && src(poster) };
  };
  const named = <T extends string>(key: string, names: readonly T[]): T | undefined => {
    if (head[key] && !names.includes(head[key] as T)) throw wrong(`${key} has to be one of ${names.join(', ')}`);
    return head[key] as T | undefined;
  };
  // A ground is asked for by name. The colours themselves are in palette.ts, so a new palette reaches every project
  const mat = (key: string) => {
    const name = named<MatName>(key, MAT_NAMES);
    return name && matVar(name);
  };
  if (head.ink) throw wrong('ink is no longer used: "ground: dark" says the product is dark');

  if (!head.name) throw wrong('the header needs a name');
  if (!head.does) throw wrong('the header needs a "does" line');
  if (head.order && Number.isNaN(Number(head.order))) throw wrong('order has to be a number');
  if (head.tile && head.drawing) throw wrong('give a tile or a drawing, not both');
  if (head.poster && !head.tile) throw wrong('poster goes with a tile');
  let link: Project['link'];
  if (head.link) {
    const [label, href] = head.link.split('|').map(x => x.trim());
    if (!label || !/^https?:\/\/\S+$/.test(href ?? '')) throw wrong('link has to be of the form "Label | https://address"');
    link = { label, href };
  }

  // ─── The text under the header: the `# ` sections, each with its lines ───
  const body = cut[2].replace(/<!--[\s\S]*?-->/g, ''); // notes to yourself are left out
  const found: Record<string, string[]> = {};
  let now: string[] | null = null;
  for (const line of body.split('\n')) {
    if (line.startsWith('# ')) {
      const title = TITLES.find(x => x.toLowerCase() === line.slice(2).trim().toLowerCase());
      if (!title) throw wrong(`"${line}" is not one of the sections: ${TITLES.join(', ')}`);
      if (found[title]) throw wrong(`the section "${title}" is there twice`);
      now = found[title] = [];
    } else if (now) now.push(line);
    else if (line.trim()) throw wrong(`"${line.trim()}" comes before the first "# " section`);
  }

  /** The lines of one part, as the things the page shows, in the order they were written. */
  const blocks = (lines: string[], where: string): Block[] => {
    const bad = (what: string) => wrong(`${where} ${what}`);
    const out: Block[] = [];
    let prose: string[] = [];
    const flush = () => { for (const text of paragraphs(prose)) out.push({ kind: 'text', text }); prose = []; };
    const last = () => out[out.length - 1];
    for (const raw of lines) {
      const line = raw.trim();
      // "wide:" in front of a picture gives it more of the column
      const shown = /^(wide:\s*)?(!\[.*)$/i.exec(line);
      const wide = !!shown?.[1];
      const picture = /^!\[(.*)\]\((.+)\)$/.exec(shown?.[2] ?? '');
      const key = picture ? null : /^(widget|slot|point|wide):\s*(.*)$/i.exec(line);
      if (!key && !picture && !line.startsWith('- ')) { prose.push(line); continue; }
      flush();
      if (key) {
        const [k, value] = [key[1].toLowerCase(), key[2]];
        if (!value) throw bad(`has a "${k}:" line with nothing after it`);
        if (k === 'wide') throw bad('has a "wide:" line that is not a picture: wide: ![what it shows](flow.svg)');
        if (k === 'slot') out.push({ kind: 'fill', fill: { what: value } });
        else if (out.some(x => x.kind === k)) throw bad(`has two "${k}:" lines`);
        else if (k === 'point') out.push({ kind: 'point', text: value });
        else if (!WIDGETS.includes(value as Widget)) throw bad(`names a widget that is not one of ${WIDGETS.join(', ')}`);
        else out.push({ kind: 'widget', widget: value as Widget });
      } else if (picture) {
        if (!picture[1].trim()) throw bad(`has a picture without the words that say what it shows: ![what it shows](${picture[2]})`);
        const name = picture[2].trim();
        const m = media(name);
        // A wide drawing is put into the page itself, so it takes the page's own colours and letters
        if (wide && ext(name) === 'svg' && !name.startsWith('/')) m.svg = readFileSync(mediaPath(id, name), 'utf8').replace(/^[\s\S]*?(?=<svg[\s>])/, '');
        out.push({ kind: 'fill', fill: { what: picture[1].trim(), media: m, wide } });
      } else if (line.includes('|')) {
        const [value, label, more] = line.slice(2).split('|').map(x => x.trim());
        if (!value || !label || more !== undefined) throw bad(`has the number line "${line}", which is not of the form "- 13 | sources found"`);
        const b = last();
        if (b?.kind === 'nums') b.nums.push([value, label]); else out.push({ kind: 'nums', nums: [[value, label]] });
      } else {
        const item = line.slice(2).trim();
        if (!item) throw bad('has a "- " line with nothing after it');
        const b = last();
        if (b?.kind === 'list') b.items.push(item); else out.push({ kind: 'list', items: [item] });
      }
    }
    flush();
    return out;
  };

  /** A section's parts: what comes before the first `## ` line, then one part per `## ` line. */
  const parts = (title: string): Part[] => {
    const out: { title?: string; lines: string[] }[] = [{ lines: [] }];
    for (const line of found[title] ?? []) {
      if (!line.startsWith('## ')) { out[out.length - 1].lines.push(line); continue; }
      const sub = line.slice(3).trim();
      if (!sub) throw wrong(`a "## " line in "${title}" has no title`);
      if (out.some(x => x.title === sub)) throw wrong(`"${sub}" is in "${title}" twice`);
      out.push({ title: sub, lines: [] });
    }
    return out
      .map(x => ({ title: x.title, blocks: blocks(x.lines, x.title ? `"${x.title}" in "${title}"` : `"${title}"`) }))
      .filter(x => x.title || x.blocks.length); // a part with a title stays, even while it is empty
  };
  const sections = {} as Record<SectionKey, Part[]>;
  for (const x of SECTIONS) sections[x.key] = parts(x.title);
  // A project in a collection has no tile of its own. Its first wide picture leads its page instead,
  // and is taken out of the section it was written in.
  let lead: Fill | undefined;
  if (head.group && !head.tile && !head.drawing) {
    for (const x of SECTIONS) for (const part of sections[x.key]) {
      const at = lead ? -1 : part.blocks.findIndex(b => b.kind === 'fill' && b.fill.wide && b.fill.media);
      if (at >= 0) lead = (part.blocks.splice(at, 1)[0] as Extract<Block, { kind: 'fill' }>).fill;
    }
  }

  return {
    id,
    name: head.name,
    does: head.does,
    stack: head.stack,
    role: head.role,
    year: head.year,
    ground: mat('ground') ?? GROUND,
    dark: head.ground === 'dark' || undefined,
    link,
    tile: head.tile ? media(head.tile, head.poster) : undefined,
    drawing: named<Drawing>('drawing', DRAWINGS),
    window: named<WindowName>('window', WINDOWS),
    wall: mat('wall'),
    exhibit: named<Exhibit>('exhibit', EXHIBITS),
    says: head.says,
    group: head.group,
    lead,
    sections,
    order: head.order ? Number(head.order) : Infinity,
  };
}

export function loadProjects(): Project[] {
  const all = folders().map(read);
  for (const p of all) {
    if (!p.group) continue;
    const wrong = (what: string) => new Error(`content/work/${p.id}/project.md: ${what}. See content/work/_how-to.md.`);
    const group = all.find(x => x.id === p.group);
    if (!group || group === p) throw wrong(`group has to be the name of another folder in content/work/, and "${p.group}" is not one`);
    if (group.group) throw wrong(`"${p.group}" is in a group itself, so it cannot hold other projects`);
  }
  return all
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
    .map(({ order: _order, ...p }) => { void _order; return p; });
}
