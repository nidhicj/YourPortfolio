import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { heldBy, onWall, pageOf } from '../../boards/projects';
import { ProjectPage } from '../../project/ProjectPage';
import { loadProjects } from '../load';

type Props = { params: Promise<{ id: string }> };

// One page per project on the wall, built ahead of time. A project in a collection is read on the
// collection's page, so it has none. Any other id is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => onWall(loadProjects()).map(p => ({ id: p.id }));

async function find(params: Props['params']) {
  const { id } = await params;
  const all = loadProjects();
  const wall = onWall(all);
  const at = wall.findIndex(p => p.id === id);
  if (at < 0) {
    // While developing, any id reaches here. A project in a collection is sent to its place on that page.
    const inside = all.find(p => p.id === id);
    if (inside) redirect(pageOf(inside));
    notFound();
  }
  return { project: wall[at], next: wall[(at + 1) % wall.length], held: heldBy(all, id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = (await find(params)).project;
  return { title: `${p.name} · Nidhi Joshi`, description: `${p.does}.` };
}

export default async function Page({ params }: Props) {
  // The key gives each project a fresh page, scrolled to its top
  const { project, next, held } = await find(params);
  return <ProjectPage key={project.id} project={project} next={next} held={held} />;
}
