import { useRef, useState } from 'react';
import { edgeMask, ramp } from './paper';
import { useReveal } from './scroll';
import { useTime } from './theme';

// The paintings that sit through the site: scenes from the hero's valley, each
// standing for the thing beside it (a branching pine for the credit paper, a
// bear for the bear markets, a chain bridge for the chain). Every one is
// painted twice, by day and at night, in register, and the pair is crossfaded
// by the time of day like the hero.

/** what each scene shows, for people who can't see it */
const SCENES = {
  pine: 'An old pine on a crag whose trunk forks into many boughs; one bough curls back into a loop, one reaches out toward the highest peak.',
  bear: 'A brown bear standing in a forest stream, looking for fish.',
  ferry: 'A cable ferry carrying crates across an arm of the lake.',
  crab: 'A red crab on a lakeshore rock beside a rusted iron mooring ring.',
  clouds: 'A small weather hut on a ridge above a sea of clouds.',
  sail: 'A small boat under full sail crossing the lake below the peaks.',
  observatory: 'A wooden observatory on a ridge, its telescope pointing at the sky.',
  stones: 'Stepping stones crossing a stream and forking toward both banks.',
  market: 'A lakeside market stall with a brass balance scale between baskets of fish and fruit.',
  bridge: 'A footbridge hung on iron chains across a gorge.',
  steps: 'Stone steps climbing a mountainside in stages, a lantern at each landing.',
  paints: 'A painter’s table by a window: a palette, dishes of pigment, eggs, brushes in a jar.',
  cairns: 'A switchback path to a high pass, marked by stone cairns.',
  confluence: 'Mountain streams joining one after another into a single river.',
  writing: 'A low writing desk by a window: inkstone, brushes, blank paper, a cup of tea.',
  teahouse: 'A small mountain teahouse with its door standing open and a kettle steaming.',
  pass: 'A snowed-in road over a mountain pass, the pines on either side fading into a whiteout.',
  spring: 'Steam rising off a hot spring pool among boulders, the sun low behind it.',
  bivy: 'A sleeping bag laid out on a rocky ledge below a rounded snow summit.',
  gully: 'A long, steep snow gully high on a volcano, the valley far below.',
} as const;
export type Scene = keyof typeof SCENES;

/** how much of the night painting shows at position p (0 noon … 1 midnight) */
const nightAt = (p: number) => ramp(0.36, 0.62, p);

/** the boxes a painting is hung in; every painting is 2:1 and is cropped to fit, centred */
const SHAPES = {
  /** across the top of a page or under a section head */
  band: 'aspect-[2/1] sm:aspect-[5/2]',
  /** beside the thing it stands for */
  plate: 'aspect-[2/1] lg:aspect-[3/2]',
  /** the whole sheet */
  sheet: 'aspect-[2/1]',
  /** one of a row */
  card: 'aspect-[3/2]',
} as const;

/** One scene, lit for the hour. `shape` is its box; `className` is for placing it. */
export default function Sheet({ scene, shape = 'band', className = '' }: { scene: Scene; shape?: keyof typeof SHAPES; className?: string }) {
  const p = useTime();
  const night = nightAt(p);
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  // each painting is fetched the first time its hour comes round
  const [seen, setSeen] = useState({ day: night < 1, night: night > 0 });
  if ((night < 1 && !seen.day) || (night > 0 && !seen.night)) setSeen({ day: seen.day || night < 1, night: seen.night || night > 0 });
  const img = 'absolute inset-0 h-full w-full object-cover';
  return (
    <div ref={ref} role="img" aria-label={`${SCENES[scene]} Ink and watercolour.`} className={`reveal relative overflow-hidden ${SHAPES[shape]} ${className}`} style={edgeMask}>
      {seen.day && <img src={`/media/art/${scene}-day.webp`} alt="" loading="lazy" decoding="async" className={img} />}
      {seen.night && <img src={`/media/art/${scene}-night.webp`} alt="" loading="lazy" decoding="async" className={img} style={{ opacity: seen.day ? night : 1 }} />}
    </div>
  );
}
