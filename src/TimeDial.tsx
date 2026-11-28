import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { HOURS, clockAt, hourAt, minutesAt, partOfDay, positionAt, type Hour } from './palette';
import { setTime, useTime } from './theme';

// The theme control: a clock, and three buttons that say what it does.
//
// The buttons are the easy way: day, dusk, night. The clock is the fine one.
// Its hour hand makes one turn from noon (top) round to midnight (top again),
// and points at the sun on the rim, which becomes the moon once it passes six.
// The right half of the face is the day, the left half the night. Click or
// drag anywhere on the face to set the hour; when the time is set from afar
// the hands run forward to it. A role="slider" with the usual keys. Everything
// has a fixed size, so moving it never nudges the header.

const C = 24; // centre of the 48-unit face
const RIM = 18.5;
const STEP = 10; // minutes per arrow press
const TAU = Math.PI * 2;

const at = (r: number, a: number) => [C + r * Math.sin(a), C - r * Math.cos(a)] as const;
const TICKS = Array.from({ length: 12 }, (_, i) => (i * TAU) / 12);
const RAYS = Array.from({ length: 8 }, (_, i) => (i * TAU) / 8);

const ICON: Record<Hour, ReactNode> = {
  day: (
    <>
      <circle cx={6} cy={6} r={2.1} fill="currentColor" stroke="none" />
      {RAYS.map((a) => (
        <line key={a} x1={6 + 3.5 * Math.cos(a)} y1={6 + 3.5 * Math.sin(a)} x2={6 + 5 * Math.cos(a)} y2={6 + 5 * Math.sin(a)} />
      ))}
    </>
  ),
  dusk: (
    <>
      <path d="M3.2 8a2.8 2.8 0 0 1 5.6 0Z" fill="currentColor" stroke="none" />
      <line x1={0.8} y1={8} x2={11.2} y2={8} />
      <line x1={6} y1={2} x2={6} y2={3.4} />
      <line x1={2.3} y1={3.8} x2={3.2} y2={4.8} />
      <line x1={9.7} y1={3.8} x2={8.8} y2={4.8} />
      <line x1={3} y1={10.2} x2={9} y2={10.2} opacity={0.6} />
    </>
  ),
  night: <path d="M9.4 7.6A4.3 4.3 0 0 1 4.4 2.6a4.3 4.3 0 1 0 5 5Z" fill="currentColor" stroke="none" />,
};

export default function TimeDial() {
  const p = useTime();
  const face = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const last = useRef(0);
  const over = useRef(false);
  const [active, setActive] = useState(false);

  // where on the face the pointer is, as a position: 0 at the top, once round clockwise
  const fromPointer = (e: PointerEvent) => {
    const r = face.current!.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.height / 2 - e.clientY);
    return ((a + TAU) % TAU) / TAU;
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    setActive(true);
    last.current = fromPointer(e);
    // a click runs the hands there; a drag then holds the sun under the finger
    setTime(last.current, { sweep: true });
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const raw = fromPointer(e);
    // the top of the face is both noon and midnight: a drag stops there, it doesn't jump across
    if (Math.abs(raw - last.current) > 0.5) {
      setTime(last.current > 0.5 ? 1 : 0);
      return;
    }
    last.current = raw;
    setTime(raw);
  };
  const onUp = () => {
    dragging.current = false;
    setActive(over.current);
  };

  const onKey = (e: KeyboardEvent) => {
    const m = minutesAt(p);
    const big = e.shiftKey ? 60 : STEP;
    let next: number | null = null;
    let sweep = false;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = positionAt(m + big);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = positionAt(m - big);
    else if (e.key === 'PageUp') [next, sweep] = [positionAt(m + 60), true];
    else if (e.key === 'PageDown') [next, sweep] = [positionAt(m - 60), true];
    else if (e.key === 'Home') [next, sweep] = [0, true];
    else if (e.key === 'End') [next, sweep] = [1, true];
    if (next === null) return;
    e.preventDefault();
    setTime(next, { sweep });
  };

  const minutes = minutesAt(p);
  const hourA = p * TAU;
  const minA = ((minutes % 60) / 60) * TAU;
  const [sx, sy] = at(RIM, hourA);
  const [hx, hy] = at(10, hourA);
  const [mx, my] = at(14.5, minA);
  const up = p < 0.5;
  const name = partOfDay(p);
  const clock = clockAt(p);
  const hour = hourAt(p);
  // the part of the rim already travelled
  const travelled =
    p > 0.999
      ? `M${C} ${C - RIM}A${RIM} ${RIM} 0 1 1 ${C - 0.01} ${C - RIM}`
      : `M${C} ${C - RIM}A${RIM} ${RIM} 0 ${p > 0.5 ? 1 : 0} 1 ${sx.toFixed(2)} ${sy.toFixed(2)}`;

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Time of day. Sets the page from day, light, to night, dark"
        aria-valuemin={720}
        aria-valuemax={1440}
        aria-valuenow={Math.round(minutes)}
        aria-valuetext={`${clock}, ${name}`}
        data-cursor="hot"
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
        onMouseEnter={() => {
          over.current = true;
          setActive(true);
        }}
        onMouseLeave={() => {
          over.current = false;
          if (!dragging.current) setActive(false);
        }}
        className="group relative -my-2 shrink-0 cursor-pointer select-none rounded-full"
        style={{ touchAction: 'none' }}
        title="the page’s hour: turn the clock to change it"
      >
        <svg ref={face} viewBox="0 0 48 48" aria-hidden className="block h-11 w-11 overflow-visible transition-transform duration-short group-hover:scale-[1.06] sm:h-12 sm:w-12">
          <defs>
            <mask id="moon-bite" maskContentUnits="userSpaceOnUse" maskUnits="userSpaceOnUse" x={-10} y={-10} width={20} height={20}>
              <rect x={-10} y={-10} width={20} height={20} fill="white" />
              <circle cx={2.6} cy={-1.6} r={3.7} fill="black" />
            </mask>
          </defs>
          <circle cx={C} cy={C} r={RIM} className="fill-panel" />
          {/* the rim: the day down the right side, the night (dashed) up the left */}
          <path d={`M${C} ${C - RIM}A${RIM} ${RIM} 0 0 1 ${C} ${C + RIM}`} fill="none" className="stroke-dim/70" strokeWidth={1.2} />
          <path d={`M${C} ${C + RIM}A${RIM} ${RIM} 0 0 1 ${C} ${C - RIM}`} fill="none" className="stroke-faint" strokeWidth={1.2} strokeDasharray="1.6 2.4" />
          {TICKS.map((a, i) => {
            const [x1, y1] = at(i % 3 ? 15.4 : 14, a);
            const [x2, y2] = at(16.6, a);
            return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} className={i % 3 ? 'stroke-faint/70' : 'stroke-dim'} strokeWidth={1} />;
          })}
          {p > 0.002 && <path d={travelled} fill="none" className="stroke-phos" strokeWidth={2.2} strokeLinecap="round" />}
          {/* the hands: minutes run round as the hour is set */}
          <line x1={C} y1={C} x2={mx} y2={my} className="stroke-dim" strokeWidth={1.1} strokeLinecap="round" />
          <line x1={C} y1={C} x2={hx} y2={hy} className="stroke-bone" strokeWidth={2} strokeLinecap="round" />
          <circle cx={C} cy={C} r={1.7} className="fill-phos" />
          {/* the sun on the rim, the moon once it has set */}
          <g transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)})`}>
            <circle r={6} className="fill-void" />
            {up ? (
              <g transform={`rotate(${(p * 540).toFixed(1)})`}>
                {RAYS.map((a) => (
                  <line
                    key={a}
                    x1={Math.cos(a) * 4.4}
                    y1={Math.sin(a) * 4.4}
                    x2={Math.cos(a) * (active ? 6.6 : 5.8)}
                    y2={Math.sin(a) * (active ? 6.6 : 5.8)}
                    className="stroke-phos"
                    strokeWidth={1.1}
                    strokeLinecap="round"
                  />
                ))}
                <circle r={3.1} className="fill-phos" />
              </g>
            ) : (
              <circle r={active ? 4.6 : 4.2} className="fill-phos" mask="url(#moon-bite)" transform="rotate(-20)" />
            )}
          </g>
        </svg>
        {/* the hour in figures, while it is being set */}
        <span
          aria-hidden
          className={`pointer-events-none absolute left-1/2 top-full z-10 mt-1.5 -translate-x-1/2 whitespace-nowrap border border-line bg-panel px-1.5 py-px text-[10px] tabular-nums text-bone transition-opacity duration-micro ${active ? 'opacity-100' : 'opacity-0'}`}
        >
          {clock} <span className="text-phos">{name}</span>
        </span>
      </div>

      <div role="group" aria-label="Light or dark: the hour the page is set to" className="flex border border-line text-[11px]">
        {HOURS.map(([h, to]) => (
          <button
            key={h}
            type="button"
            onClick={() => setTime(to, { sweep: true })}
            aria-pressed={hour === h}
            aria-label={`${h}${h === 'day' ? ': light' : h === 'night' ? ': dark' : ''}`}
            title={h === 'day' ? 'day: light' : h === 'night' ? 'night: dark' : 'dusk'}
            className={`seg flex h-7 items-center gap-1.5 border-l border-line px-[11px] transition-colors first:border-l-0 sm:px-2.5 ${hour === h ? 'bg-phos/15 text-phos' : 'text-dim hover:bg-panel hover:text-bone'}`}
          >
            <svg viewBox="0 0 12 12" width={12} height={12} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round">
              {ICON[h]}
            </svg>
            <span className="hidden sm:inline">{h}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
