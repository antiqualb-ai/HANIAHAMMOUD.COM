import { t, type Lang } from '@/lib/i18n';

export const DIMC: Record<string, string> = { family: 'var(--c-family)', business: 'var(--c-business)', owner: 'var(--c-owner)', gov: 'var(--c-gov)', indiv: 'var(--c-indiv)' };
/** Four circles; the individual sits at the center. */
export const POS: Record<string, [number, number]> = { family: [250, 170], business: [330, 250], owner: [250, 330], gov: [170, 250] };

/** The four-circle model. Static version: each circle links to the explorer page. */
export function EcoSvg({ lang, sel, onPick }: { lang: Lang; sel?: string; onPick?: (k: string) => void }) {
  const d = t(lang, 'eco.dims');
  return (
    <div className={`eco${sel ? ' dim' : ''}`}>
      <svg viewBox="0 0 500 500" role="group" aria-label={t(lang, 'eco.title')}>
        <g className="orbit" aria-hidden="true">
          <circle cx="250" cy="250" r="232" fill="none" stroke="#c6a664" strokeOpacity=".35" strokeDasharray="2 9" />
          <circle cx="250" cy="18" r="5" fill="#c6a664" />
        </g>
        {Object.keys(POS).map((k) => {
          const [x, y] = POS[k];
          const inner = (
            <>
              <circle cx={x} cy={y} r="118" fill={DIMC[k]} stroke={DIMC[k]} />
              <text x={x + (x - 250) * 1.05} y={y + (y - 250) * 1.05 + 6} textAnchor="middle" fontSize="25" fill="currentColor">{d[k].name}</text>
            </>
          );
          return onPick ? (
            <g key={k} className={`c${sel === k ? ' on' : ''}`} tabIndex={0} role="button" aria-pressed={sel === k} aria-label={d[k].name}
              onClick={() => onPick(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(k); } }}>{inner}</g>
          ) : (
            <a key={k} href={`/${lang}/ecosystem?d=${k}`} className="c" aria-label={d[k].name}>{inner}</a>
          );
        })}
        {onPick ? (
          <g className={`pulse ctr${sel === 'indiv' ? ' on' : ''}`} tabIndex={0} role="button" aria-pressed={sel === 'indiv'} aria-label={t(lang, 'eco.centre')} style={{ cursor: 'pointer' }}
            onClick={() => onPick('indiv')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick('indiv'); } }}>
            <circle cx="250" cy="250" r="50" fill="#0f1b33" stroke="#c6a664" strokeWidth="2" />
            <text x="250" y="256" textAnchor="middle" fontSize="16" fill="#e2c98d" fontFamily="var(--serif)" fontWeight="600">{t(lang, 'eco.centre')}</text>
          </g>
        ) : (
          <a href={`/${lang}/ecosystem?d=indiv`} className="pulse" aria-label={t(lang, 'eco.centre')}>
            <circle cx="250" cy="250" r="50" fill="#0f1b33" stroke="#c6a664" strokeWidth="2" />
            <text x="250" y="256" textAnchor="middle" fontSize="16" fill="#e2c98d" fontFamily="var(--serif)" fontWeight="600">{t(lang, 'eco.centre')}</text>
          </a>
        )}
      </svg>
    </div>
  );
}
