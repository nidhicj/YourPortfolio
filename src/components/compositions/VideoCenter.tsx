import type { Chapter } from '@/data/chapters';
import { fonts, space } from '@/lib/theme';

export default function VideoCenter({ chapter }: { chapter: Chapter }) {
  const paragraphs = chapter.body?.split('\n\n').filter(Boolean) ?? [];

  return (
    <div
      className="content absolute inset-0"
      style={{
        display:       'flex',
        flexDirection: 'column',
        alignItems:    'center',
        padding:       `50px ${space.panelX}px ${space.panelBottom}px`,
        gap:           '28px',
      }}
    >
      {/* title */}
      <h2 style={{
        fontFamily:    fonts.clash,
        fontWeight:    700,
        fontSize:      'clamp(48px, 6vw, 88px)',
        letterSpacing: '-0.04em',
        lineHeight:    0.9,
        textAlign:     'center',
        whiteSpace:    'pre-line',
      }}>
        {chapter.title}
      </h2>

      {/* demo + github links */}
      {(chapter.demoUrl || chapter.github) && (
        <div style={{ display: 'flex', gap: '100px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {chapter.demoUrl && (
            <a
              href={chapter.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily:     fonts.mono,
                fontSize:       '11px',
                letterSpacing:  '0.14em',
                textTransform:  'uppercase',
                color:          'var(--color-amber)',
                border:         '1px solid rgba(252,163,17,0.45)',
                padding:        '6px 16px',
                borderRadius:   '2px',
                textDecoration: 'none',
              }}
            >
              Live Demo ↗
            </a>
          )}
          {chapter.github && (
            <a
              href={chapter.github}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily:     fonts.mono,
                fontSize:       '11px',
                letterSpacing:  '0.14em',
                textTransform:  'uppercase',
                color:          'var(--color-amber)',
                border:         '1px solid rgba(252,163,17,0.45)',
                padding:        '6px 16px',
                borderRadius:   '2px',
                textDecoration: 'none',
              }}
            >
              GitHub ↗
            </a>
          )}
        </div>
      )}

      {/* body — separate \n\n-delimited paragraphs */}
      {paragraphs.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '1040px', width: '100%' }}>
          {paragraphs.map((p, i) => (
            <p key={i} style={{
              fontFamily: fonts.satoshi,
              fontSize:   '22px',
              lineHeight: 1.82,
              fontWeight: 1000,
              color:      'rgba(248,246,242,0.45)',
              textAlign:  'justify',
              margin:     0,
            }}>
              {p}
            </p>
          ))}
        </div>
      )}

      {/* video — right-click or ↗ icon opens in new tab for fullscreen */}
      {chapter.video && (
        <div style={{ position: 'relative', width: '100%', maxWidth: '1040px' }}>
          <video
            src={chapter.video}
            autoPlay
            loop
            muted
            playsInline
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
          <a
            href={chapter.video}
            target="_blank"
            rel="noopener noreferrer"
            title="Open video in new tab"
            style={{
              position:       'absolute',
              top:            '10px',
              right:          '10px',
              width:          '28px',
              height:         '28px',
              background:     'rgba(0,0,0,0.55)',
              border:         '1px solid rgba(255,255,255,0.14)',
              borderRadius:   '3px',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              color:          'rgba(255,255,255,0.65)',
              textDecoration: 'none',
              fontSize:       '13px',
              lineHeight:     '1',
            }}
          >
            ↗
          </a>
        </div>
      )}
    </div>
  );
}
