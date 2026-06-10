import type { Chapter } from '@/data/chapters';
import { profile } from '@/data/profile';
import { fonts, typo, space } from '@/lib/theme';
import { BreathText } from '@/components/BreathText';

export default function Cta({ chapter }: { chapter: Chapter }) {
  return (
    <div
      className="content absolute inset-0"
      style={{
        display:             'grid',
        gridTemplateColumns: '1fr 1fr',
        padding:             `${space.panelTop}px ${space.panelX}px ${space.panelBottom}px`,
        gap:                 '48px',
      }}
    >
      {/* left: title + label at bottom */}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          {chapter.label && (
            <p style={{
              fontFamily:    fonts.mono,
              fontSize:      typo.metaSize,
              letterSpacing: typo.metaLetterSpacing,
              textTransform: 'uppercase',
              color:         'rgba(252,163,17,0.5)',
              marginBottom:  '24px',
            }}>
              {chapter.label}
            </p>
          )}
          <BreathText as="h2" bg="dark" style={{
            fontFamily:    fonts.clash,
            fontWeight:    700,
            fontSize:      'clamp(56px, 7vw, 100px)',
            letterSpacing: '-0.04em',
            lineHeight:    0.9,
          }}>
            {chapter.title.split('\n').map((l, i, arr) => (
              <span key={i}>
                {i === arr.length - 1
                  ? <>{l.slice(0, l.lastIndexOf(' ') + 1)}<span style={{ color: 'var(--color-amber)' }}>{l.slice(l.lastIndexOf(' ') + 1)}</span></>
                  : l}
                {i < arr.length - 1 && <br />}
              </span>
            ))}
          </BreathText>
        </div>
        <p style={{
          fontFamily:    fonts.clash,
          fontSize:      '13px',
          fontWeight:    600,
          color:         'rgba(248,246,242,0.2)',
          letterSpacing: '-0.01em',
        }}>
          {profile.name}
        </p>
      </div>

      {/* right: links list large + name at bottom */}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {chapter.links?.map(l => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display:        'flex',
                justifyContent: 'space-between',
                alignItems:     'center',
                fontFamily:     fonts.clash,
                fontSize:       'clamp(24px, 3vw, 40px)',
                fontWeight:     700,
                letterSpacing:  '-0.03em',
                color:          'rgba(248,246,242,0.75)',
                textDecoration: 'none',
                padding:        '12px 0',
                borderBottom:   '1px solid rgba(248,246,242,0.08)',
                transition:     'color 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-amber)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(248,246,242,0.75)')}
            >
              <span>{l.label}</span>
              <span style={{ fontSize: '0.6em', opacity: 0.5 }}>↗</span>
            </a>
          ))}
        </div>
        <p style={{
          fontFamily:    fonts.mono,
          fontSize:      '10px',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color:         'rgba(248,246,242,0.12)',
        }}>
          {profile.location} · {profile.status}
        </p>
      </div>
    </div>
  );
}
