import type { Metadata } from 'next';
import { pieceName } from '../../boards/corner';
import { CornerPage } from '../CornerPage';
import { loadPieces } from '../load';

type Props = { params: Promise<{ id: string }> };

// One page per file in content/corner/, built ahead of time. Any other id is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => loadPieces().map(p => ({ id: p.id }));

async function find(params: Props['params']) {
  const { id } = await params;
  const all = loadPieces();
  const at = all.findIndex(p => p.id === id);
  return { piece: all[at], next: all[(at + 1) % all.length] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${pieceName((await find(params)).piece)} · Nidhi Joshi` };
}

export default async function Page({ params }: Props) {
  // The key gives each piece a fresh page, scrolled to its top
  const { piece, next } = await find(params);
  return <CornerPage key={piece.id} piece={piece} next={next} />;
}
