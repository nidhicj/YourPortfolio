import type { Metadata } from 'next';
import { PROJECTS, project, type ProjectId } from '../../boards/projects';
import { ProjectPage } from '../../project/ProjectPage';

type Props = { params: Promise<{ id: ProjectId }> };

// One page per project, built ahead of time. Any other id is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map(p => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = project((await params).id);
  return { title: `${p.name} · Nidhi Joshi`, description: `${p.does}.` };
}

export default async function Page({ params }: Props) {
  // The key gives each project a fresh page, scrolled to its top
  const { id } = await params;
  return <ProjectPage key={id} id={id} />;
}
