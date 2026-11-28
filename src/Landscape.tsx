import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { canHover } from './motion';
import { edgeMask, ramp } from './paper';
import { setTime, useTime } from './theme';

// The hero: one view over a mountain lake, painted three times in ink and
// watercolour (day, dusk, night). The three sheets are stacked in register and
// crossfaded by the time of day, so dragging the sun in the header relights
// the valley: alpenglow on the snow at sunset, then the lanterns and the Milky
// Way. The pointer carries a patch of the other half of the day with it.
// (The companion scenes through the rest of the site are in src/Sheet.tsx.)

const SHEETS = { day: '/media/lake-day.webp', dusk: '/media/lake-dusk.webp', night: '/media/lake-night.webp' };

/** how much of the dusk and night sheets show at position p (0 noon … 1 midnight) */
const duskAt = (p: number) => ramp(0.2, 0.44, p);
const nightAt = (p: number) => ramp(0.56, 0.86, p);

// where the lit things are, as fractions of the sheet: the stone lantern on the ledge and the string along the pier
const GLOWS = [
  { x: 0.1645, y: 0.698, r: 0.05, delay: '0s' },
  { x: 0.655, y: 0.745, r: 0.07, delay: '-2.1s' },
];
// paper lanterns let go from the hamlet: start point, drift and timing of each
const LANTERNS = [
  { x: 0.7, y: 0.7, dx: 34, dur: 26, delay: -3 },
  { x: 0.735, y: 0.68, dx: -22, dur: 31, delay: -14 },
  { x: 0.67, y: 0.72, dx: 48, dur: 36, delay: -22 },
  { x: 0.76, y: 0.66, dx: 16, dur: 29, delay: -9 },
  { x: 0.715, y: 0.71, dx: -40, dur: 40, delay: -30 },
];

const HOURS = [
  ['day', 0],
  ['dusk', 0.5],
  ['night', 1],
] as const;

export default function Landscape() {
  const p = useTime();
  const dusk = duskAt(p);
  const night = nightAt(p);
  const lens = useRef<HTMLImageElement>(null);

  // a sheet is fetched the first time it is needed, and the rest a moment after the page settles
  const [seen, setSeen] = useState({ dusk: dusk > 0 && night < 1, night: night > 0 });
  if ((dusk > 0 && night < 1 && !seen.dusk) || (night > 0 && !seen.night)) {
    setSeen({ dusk: seen.dusk || (dusk > 0 && night < 1), night: seen.night || night > 0 });
  }
  useEffect(() => {
    const id = window.setTimeout(() => setSeen({ dusk: true, night: true }), 2500);
    return () => window.clearTimeout(id);
  }, []);

  // the pointer shows the other half of the day: night by day, day by night
  const other = p < 0.5 ? 'night' : 'day';
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = lens.current;
    if (!el || e.pointerType !== 'mouse' || !canHover()) return;
    const r = e.currentTarget.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
    el.style.opacity = '1';
  };
  const onLeave = () => {
    if (lens.current) lens.current.style.opacity = '0';
  };

  const part = night > 0.5 ? 'at night, under the Milky Way, with the lanterns lit' : dusk > 0.5 ? 'at dusk, with alpenglow on the snow' : 'by day';
  const hour = p < 0.25 ? 'day' : p < 0.7 ? 'dusk' : 'night';

  return (
    <div className="relative">
      <div
        className="relative aspect-[3/2] overflow-hidden sm:aspect-[2/1]"
        style={edgeMask}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <img
          src={SHEETS.day}
          alt={`A mountain lake below craggy peaks with steep, fluted white snow faces, a stone lantern on the near ledge and a small red gate in the shallows, painted in ink and watercolour: ${part}.`}
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
          decoding="async"
        />
        {seen.dusk && <img src={SHEETS.dusk} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ opacity: dusk }} decoding="async" />}
        {seen.night && <img src={SHEETS.night} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ opacity: night }} decoding="async" />}

        {/* after dark: the lanterns breathe, and a few paper ones drift up from the hamlet */}
        {night > 0 && (
          <div className="pointer-events-none absolute inset-0" style={{ opacity: night }} aria-hidden>
            {GLOWS.map((g) => (
              <span
                key={g.x}
                className="lantern-glow absolute rounded-full"
                style={{ left: `${g.x * 100}%`, top: `${g.y * 100}%`, width: `${g.r * 100}%`, aspectRatio: '1', animationDelay: g.delay }}
              />
            ))}
            {LANTERNS.map((l) => (
              <span
                key={l.x}
                className="sky-lantern absolute"
                style={{ left: `${l.x * 100}%`, top: `${l.y * 100}%`, ['--dx' as string]: `${l.dx}px`, animationDuration: `${l.dur}s`, animationDelay: `${l.delay}s` }}
              />
            ))}
          </div>
        )}

        <img
          ref={lens}
          src={SHEETS[other]}
          alt=""
          aria-hidden
          loading="lazy"
          className="lens pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ opacity: 0 }}
        />
      </div>

      <div className="mt-1 flex justify-end gap-3 text-[11px]" role="group" aria-label="Time of day in the painting">
        {HOURS.map(([name, at]) => (
          <button key={name} onClick={() => setTime(at, { sweep: true })} className={hour === name ? 'text-phos' : 'text-faint hover:text-dim'} aria-pressed={hour === name}>
            [ {name} ]
          </button>
        ))}
      </div>
    </div>
  );
}
