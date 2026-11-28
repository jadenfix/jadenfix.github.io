import Sheet, { type Scene } from './Sheet';

const memories: { scene: Scene; caption: string }[] = [
  { scene: 'pass', caption: 'donner summit' },
  { scene: 'spring', caption: 'eastern sierra' },
  { scene: 'bivy', caption: '10,000 ft' },
  { scene: 'gully', caption: 'avalanche gulch, mount shasta' },
];

/** A few days off the clock, painted like the rest of the valley. */
export default function Memories() {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-4">
      {memories.map((m) => (
        <figure key={m.scene} className="group">
          <Sheet scene={m.scene} shape="card" />
          <figcaption className="mt-2 text-[11px] text-faint transition-colors duration-short group-hover:text-dim">{m.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
