import { readFileSync } from 'node:fs';
import { MEDIA, loadProjects, mediaFiles, mediaPath } from '../../../load';

type Props = { params: Promise<{ id: string; file: string }> };

// The pictures and clips that sit in a project's folder, next to its project.md.
// Each is built ahead of time into a file of its own. Any other name is a 404.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => loadProjects().flatMap(p => mediaFiles(p.id).map(file => ({ id: p.id, file })));

export async function GET(_request: Request, { params }: Props) {
  const { id, file } = await params;
  if (!mediaFiles(id).includes(file)) return new Response(null, { status: 404 });
  const type = MEDIA[file.slice(file.lastIndexOf('.') + 1).toLowerCase()];
  return new Response(new Uint8Array(readFileSync(mediaPath(id, file))), { headers: { 'Content-Type': type } });
}
