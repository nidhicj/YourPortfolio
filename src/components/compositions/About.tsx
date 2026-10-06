import type { Chapter } from '@/data/chapters';
import { labels } from '@/data/profile';
import { fonts, typo, space } from '@/lib/theme';
import { BreathText } from '@/components/BreathText';

export default function About({ chapter }: { chapter: Chapter }) {
  return (
    <div
      className="content absolute inset-0"
      style={{
        display:       'flex',
        flexDirection: 'column',
        padding:       `${space.panelTop}px ${space.panelX}px ${space.panelBottom}px`,
      }}
    >
      {/* top: label + title + body */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {chapter.label && (
          <p style={{
            fontFamily:    fonts.mono,
            fontSize:      typo.metaSize,
            letterSpacing: typo.metaLetterSpacing,
            textTransform: 'uppercase',
            color:         'rgba(0,0,0,0.3)',
          }}>
            {chapter.label}
          </p>
        )}
        <BreathText as="h2" bg="light" style={{
          fontFamily:    fonts.clash,
          fontWeight:    700,
          fontSize:      'clamp(56px, 7vw, 96px)',
          letterSpacing: '-0.04em',
          lineHeight:    0.9,
        }}>
          {chapter.title.split('\n').map((l, i,arr) => (
            <span key={i}>
                {i === arr.length - 1
                  ? <>{l.slice(0, l.lastIndexOf(' ') + 1)}<span style={{ color: 'var(--color-amber)' }}>{l.slice(l.lastIndexOf(' ') + 1)}</span></>
                  : l}
                {i < arr.length - 1 && <br />}
              </span>
          ))}
        </BreathText>
        {chapter.body && (
          <p style={{
            fontFamily: fonts.satoshi,
            fontSize:   '20px',
            lineHeight: 1.72,
            fontWeight: 500,
            color:      'rgba(0,0,0,0.5)',
            maxWidth:   '560px',
            textAlign: 'justify',
          }}>
            {chapter.body}
          </p>
        )}
      </div>

      {/* bottom: experience + education side by side */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: '1fr 1fr',
        borderTop:           '1px solid rgba(0,0,0,0.08)',
        paddingTop:          '24px',
        gap:                 '48px',
      }}>
        {chapter.experience && (
          <div>
            <p style={{
              fontFamily:    fonts.mono,
              fontSize:      typo.metaSize,
              letterSpacing: typo.metaLetterSpacing,
              textTransform: 'uppercase',
              color:         'rgba(252,163,17,0.6)',
              marginBottom:  '10px',
            }}>
              {labels.experience}
            </p>
            <p style={{
              fontFamily:    fonts.clash,
              fontSize:      '20px',
              fontWeight:    600,
              color:         '#000',
              letterSpacing: '-0.02em',
            }}>
              {chapter.experience.company}
            </p>
            <p style={{
              fontFamily:    fonts.mono,
              fontSize:      '10px',
              letterSpacing: '0.1em',
              color:         'rgba(0,0,0,0.3)',
              marginTop:     '6px',
            }}>
              {chapter.experience.role} · {chapter.experience.period} · {chapter.experience.location}
            </p>
          </div>
        )}
        {chapter.education && (
          <div>
            <p style={{
              fontFamily:    fonts.mono,
              fontSize:      typo.metaSize,
              letterSpacing: typo.metaLetterSpacing,
              textTransform: 'uppercase',
              color:         'rgba(252,163,17,0.6)',
              marginBottom:  '10px',
            }}>
              {labels.education}
            </p>
            {chapter.education.map(e => (
              <div key={e.school} style={{ marginBottom: '8px' }}>
                <p style={{
                  fontFamily:    fonts.clash,
                  fontSize:      '17px',
                  fontWeight:    600,
                  color:         '#000',
                  letterSpacing: '-0.02em',
                }}>
                  {e.degree}
                </p>
                <p style={{
                  fontFamily:    fonts.mono,
                  fontSize:      '10px',
                  letterSpacing: '0.1em',
                  color:         'rgba(0,0,0,0.3)',
                  marginTop:     '3px',
                }}>
                  {e.school} · {e.years}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
