'use client';
import Link from 'next/link';
import { fonts, typo } from '@/lib/theme';

interface PostLayoutProps {
  title: string;
  subheading?: string;
  date?: string;
  html: string;
}

export default function PostLayout({ title, subheading, date, html }: PostLayoutProps) {
  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : null;

  return (
    <div style={{
      minHeight:       '100vh',
      background:      '#ffffff',
      color:           '#0a0a0a',
      fontFamily:      fonts.satoshi,
      maxWidth:       '1260px',
      margin:         '0 auto',
      display:        'flex',
      flexDirection:  'column',
    }}>

      {/* top bar */}
      <div style={{
        position:   'sticky',
        top:        0,
        zIndex:     100,
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        padding:    '16px 48px',
        display:    'flex',
        alignItems: 'center',
      }}>
        <Link
          href="/?goto=blog"
          style={{
            fontFamily:    fonts.mono,
            fontSize:      '11px',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color:         'rgba(0,0,0,0.45)',
            textDecoration: 'none',
            display:       'flex',
            alignItems:    'center',
            gap:           '6px',
            transition:    'color 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-amber)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(0,0,0,0.45)')}
        >
          ← Blog
        </Link>
      </div>

      {/* article */}
      <article style={{
        maxWidth: '1020px',
        margin:   '0 auto',
        padding:  '72px 32px 120px',
      }}>

        {/* header */}
        <header style={{ textAlign: 'center', marginBottom: '56px' }}>
          {date && (
            <p style={{
              fontFamily:    fonts.mono,
              fontSize:      '11px',
              letterSpacing: typo.metaLetterSpacing,
              textTransform: 'uppercase',
              color:         'rgba(0,0,0,0.3)',
              marginBottom:  '20px',
            }}>
              {formattedDate}
            </p>
          )}
          <h1 style={{
            fontFamily:    fonts.clash,
            fontWeight:    700,
            fontSize:      'clamp(36px, 5vw, 64px)',
            letterSpacing: '-0.04em',
            lineHeight:    1,
            color:         '#0a0a0a',
            marginBottom:  subheading ? '20px' : '0',
          }}>
            {title}
          </h1>
          {subheading && (
            <p style={{
              fontFamily: fonts.satoshi,
              fontSize:   '19px',
              fontWeight: 400,
              lineHeight: 1.5,
              color:      'rgba(0,0,0,0.45)',
              maxWidth:   '560px',
              margin:     '0 auto',
            }}>
              {subheading}
            </p>
          )}
          <div style={{
            width:      '32px',
            height:     '2px',
            background: 'var(--color-amber)',
            margin:     '36px auto 0',
          }} />
        </header>

        {/* body */}
        <div
          className="post-body"
          dangerouslySetInnerHTML={{ __html: html }}
          style={{
            fontSize:   '18px',
            lineHeight: 1.78,   
            textAlign: 'justify',
          }}
        />
      </article>
    </div>
  );
}
