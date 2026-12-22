import type { Metadata } from 'next';
import { PIECES, piece, pieceName } from '../../boards/corner';
import { CornerPage } from '../CornerPage';

type Props = { params: Promise<{ id: string }> };

// One page per piece, built ahead of time. Any other id is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => PIECES.map(p => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${pieceName(piece((await params).id))} · Nidhi Joshi` };
}

export default async function Page({ params }: Props) {
  // The key gives each piece a fresh page, scrolled to its top
  const { id } = await params;
  return <CornerPage key={id} id={id} />;
}
