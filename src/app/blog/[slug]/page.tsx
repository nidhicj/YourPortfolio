import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { marked } from 'marked';
import PostLayout from '@/components/PostLayout';

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');

export function generateStaticParams() {
  return fs
    .readdirSync(POSTS_DIR)
    .filter(f => f.endsWith('.md'))
    .map(f => ({ slug: f.replace(/\.md$/, '') }));
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const raw = fs.readFileSync(path.join(POSTS_DIR, `${slug}.md`), 'utf8');
  const { data, content } = matter(raw);
  const html = await marked.parse(content);

  return (
    <PostLayout
      title={data.title}
      subheading={data.subheading}
      date={data.date}
      html={html}
    />
  );
}
