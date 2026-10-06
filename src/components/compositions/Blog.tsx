import type { Chapter } from '@/data/chapters';
import { fonts, space } from '@/lib/theme';
import Image from 'next/image';

export default function Blog({ chapter }: { chapter: Chapter }) {
  const articles = chapter.articles ?? [];

  return (
    <div className="content absolute inset-0" style={{ display: 'flex', flexDirection: 'column' }}>

      {/* Cover photo — edge to edge, no padding, ~35% height */}
      <div style={{ position: 'relative', width: '100%', height: '35%', flexShrink: 0, overflow: 'hidden' }}>
        <Image
          src={chapter.cover ?? 'blogs/blog_02.jpg'}
          alt="Blog cover"
          fill
          style={{ objectFit: 'cover' }}
        />
      </div>

      {/* Content below cover */}
      <div style={{
        flex:          1,
        display:       'flex',
        flexDirection: 'column',
        padding:       `28px ${space.panelX}px ${space.panelBottom}px`,
      }}>

        {/* BLOG title */}
        <h2 style={{
          fontFamily:    fonts.clash,
          fontWeight:    700,
          fontSize:      'clamp(28px, 3.5vw, 52px)',
          letterSpacing: '-0.04em',
          lineHeight:    1,
          textAlign:     'center',
          marginBottom:  '28px',
          color:         'rgba(0,0,0,0.85)',
        }}>
          BLOG
        </h2>

        {/* Articles */}
        <div style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap:                 '28px',
          flex:                1,
        }}>
          {articles.map(a => (
            <a
              key={a.href + a.title}
              href={a.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <div style={{
                position:    'relative',
                width:       '100%',
                aspectRatio: '16/9',
                overflow:    'hidden',
                background:  'rgba(0,0,0,0.06)',
              }}>
                <Image
                  src={a.thumbnail}
                  alt={a.title}
                  fill
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <p style={{
                fontFamily:    fonts.clash,
                fontSize:      '14px',
                fontWeight:    600,
                textAlign:     'center',
                color:         'rgba(0,0,0,0.7)',
                letterSpacing: '-0.02em',
                lineHeight:    1.35,
              }}>
                {a.title}
              </p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
