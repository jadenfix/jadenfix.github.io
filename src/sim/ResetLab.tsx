import { useEffect, useState } from 'react';

type Row = { flip: number; cost: number; curve: number[]; best: number; rate: number; reads: number; policy: string[] };
const slots = [1, 9, 3, 3];

function replay(row: Row, truth: string) {
  const trace = [0];
  const ends: number[] = [];
  const q = slots.map((_, i) => row.flip / 8 + (1 - row.flip / 4) * (2 * i + 1) / 8);
  const weights = truth === 'A' ? slots : [...slots].reverse();
  let spent = 0;
  let total = 0;
  while (spent + row.cost < 512) {
    spent += row.cost;
    let pick = Math.random() * 16;
    const bias = q[weights.findIndex(w => (pick -= w) < 0)];
    const mirror = total < 0;
    let k = 0;
    for (let n = 1; n <= 128 && spent < 512; n++) {
      spent++;
      if (Math.random() < bias) k++;
      const mass = (j: number) => q.reduce((s, p, i) => s + slots[i] * p ** j * (1 - p) ** (n - j), 0);
      const score = total + Math.log(mass(k) / mass(n - k));
      trace.push(score);
      if (spent === 512 || n === 128 || row.policy[n][mirror ? n - k : k] === '0') {
        total = score;
        ends.push(trace.length - 1);
        break;
      }
    }
  }
  return { trace, ends, truth, total };
}

function Trial({ row }: { row: Row }) {
  const [run, setRun] = useState<ReturnType<typeof replay>>();
  const limit = run ? Math.max(1, ...run.trace.map(Math.abs)) : 1;
  const x = (i: number) => 8 + 584 * i / ((run?.trace.length ?? 2) - 1);
  return <div className="mt-6 border-t border-line pt-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="label">Blind trial · 512 cost units</span>
      <button className="border border-phos px-4 py-2 text-phos" onClick={() => setRun(replay(row, Math.random() < .5 ? 'A' : 'B'))}>Run a hidden inventory ↗</button>
    </div>
    <p className="mt-3 text-xs leading-6 text-dim">Each visit uses the rule for the current leader. The line tracks log odds by read. Above zero favors A, below favors B. Dots end visits.</p>
    {run && <>
      <svg className="mt-3 w-full" viewBox="0 0 600 172" role="img" aria-label="Log odds of A versus B by read">
        <path d="M8 86H592" stroke="currentColor" className="text-faint" strokeDasharray="5 5" />
        <polyline points={run.trace.map((v,i) => x(i)+','+(86-80*v/limit)).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" className="text-phos" />
        {run.ends.map(i => <circle key={i} cx={x(i)} cy={86-80*run.trace[i]/limit} r="2.7" fill="currentColor" className="text-ice" />)}
      </svg>
      <p aria-live="polite" className="text-sm">Truth {run.truth} · {Math.abs(run.total)<1e-12 ? 'tie' : 'picked '+(run.total>0?'A':'B')} · {run.total.toFixed(2)} log odds · {run.trace.length-1} reads</p>
    </>}
  </div>;
}

export default function ResetLab() {
  const [data, setData] = useState<Row[]>();
  const [flip, setFlip] = useState(0);
  const [cost, setCost] = useState(0);
  const [length, setLength] = useState(20);
  useEffect(() => {
    fetch(import.meta.env.BASE_URL + 'data/simulation/reset.json')
      .then(r => r.json()).then(setData).catch(() => setData([]));
  }, []);
  const row = data?.find(d => d.flip === flip && d.cost === cost);
  if (!row) return <div className="p-6">{data ? 'Could not load the sweep. The PDF below includes the results.' : 'Loading the policies…'}</div>;
  const rates = row.curve.map((v,n) => n ? 1000*v/(n+cost) : 0);
  const top = row.rate * 1000;
  const x = (n:number) => 12 + (n-1)*576/127;
  const y = (v:number) => 192 - 163*v/(top || 1);
  return <div className="p-3 text-bone sm:p-5">
    <div className="flex flex-wrap gap-6">
      {[{label:'Flip probability',options:[0,1,2,3,4],value:flip,set:setFlip},
        {label:'Cost per visit',options:[0,8,32],value:cost,set:setCost}].map(group =>
        <div key={group.label}><div className="label mb-2">{group.label}</div>
          <div className="flex flex-wrap gap-1">{group.options.map(v =>
            <button key={v} aria-pressed={group.value===v} className={'border px-2 py-2 text-xs '+(group.value===v?'border-phos text-phos':'border-line text-dim')} onClick={()=>group.set(v)}>
              {group.label==='Cost per visit'?v:v*12.5+'%'}
            </button>)}</div>
        </div>)}
    </div>
    <div className="mt-6 text-xs leading-6 text-dim">Expected log evidence under A · nats per 1,000 cost units</div>
    <div className="flex flex-wrap gap-x-5 text-sm tabular-nums">
      <span className="text-ice">Fixed {rates[length].toFixed(3)}</span>
      <span className="text-phos">Adaptive {top.toFixed(3)}</span>
    </div>
    <svg viewBox="0 0 600 230" className="w-full" role="img" aria-label="Fixed rate by visit length and adaptive rate benchmark">
      <path d="M12 192H588" stroke="currentColor" className="text-faint" />
      <path d={'M12 '+y(top)+'H588'} stroke="currentColor" strokeWidth="2" strokeDasharray="6 5" className="text-phos" />
      <polyline points={rates.slice(1).map((r,i)=>x(i+1)+','+y(r)).join(' ')} fill="none" stroke="currentColor" strokeWidth="3" className="text-ice" />
      <path d={'M'+x(length)+' 192V'+y(rates[length])} stroke="currentColor" className="text-dim" />
      <circle cx={x(length)} cy={y(rates[length])} r="6" fill="currentColor" />
      {[1,32,64,96,128].map(n=><text key={n} x={x(n)} y="221" fontSize="20" textAnchor={n===128?'end':'middle'} fill="currentColor">{n}</text>)}
    </svg>
    <label className="text-xs">Reads per visit · {length}
      <input className="mt-3 w-full accent-phos" type="range" min="1" max="128" value={length} onChange={e=>setLength(Number(e.target.value))} />
    </label>
    <p className="mt-3 text-sm leading-6 text-dim">{top ? <>Best fixed length in this sweep is <button className="link-u text-ice" onClick={()=>setLength(row.best)}>{row.best} reads</button>. Adaptive visits average {row.reads.toFixed(2)} reads under A and earn {(100*(top/rates[row.best]-1)).toFixed(1)}% more evidence per cost unit than the best fixed rule.</> : 'Every answer is now a fair coin. No schedule can distinguish the inventories.'}</p>
    <Trial key={flip+'-'+cost} row={row} />
    <Retention />
  </div>;
}


// Column-major percentages from simulation-theory/receipts/retention.csv.
const accuracy = [50.0, 50.0, 56.56, 60.53, 63.93, 50.45, 52.28, 56.96, 60.82, 63.93, 51.94, 54.68, 58.23, 61.39, 63.93, 55.04, 57.79, 60.27, 62.16, 63.93, 63.93, 63.93, 63.93, 63.93, 63.93];

function Retention() {
  const [selected, select] = useState(15);
  const spacing = 2 ** (selected % 5);
  const keep = Math.floor(selected / 5) * 25;
  return <div className="mt-7 border-t border-line pt-5">
    <div className="label text-phos">Follow-up · What if the reset sticks?</div>
    <p className="mt-3 text-xs leading-6 text-dim">A separate test with 16 clean reads and free visits. Each requested reset may secretly keep the coin. Pick a cell to see the best possible accuracy when you know how often the button sticks.</p>
    <div className="mt-5 text-right text-xs text-ice">Chance of keeping the coin →</div>
    <div className="mt-2 grid grid-cols-6 items-center gap-1 text-center text-[10px] tabular-nums sm:text-xs">
      <span>Every</span>
      {[0,25,50,75,100].map(v=><span className="py-2 text-dim" key={v}>{v}%</span>)}
      {[1,2,4,8,16].map((m,i)=><div className="contents" key={m}>
        <span className="text-dim">{m}×</span>
        {[0,1,2,3,4].map(j=>{
          const id = 5*j+i;
          return <button key={id} aria-label={'Every '+m+' reads, '+25*j+'% retention, '+accuracy[id]+'% accuracy'} aria-pressed={selected===id}
            className={'relative min-h-11 border '+(selected===id?'border-phos':'border-transparent')} onClick={()=>select(id)}>
            <span className="absolute inset-0 bg-ice" style={{opacity:(accuracy[id]-50)/48}} />
            <span className="relative">{accuracy[id].toFixed(2)}</span>
          </button>;
        })}
      </div>)}
    </div>
    <p className="mt-4 text-sm leading-6" aria-live="polite">{spacing===16?'No reset before the end':('Reset every '+spacing+(spacing===1?' read':' reads')+' with '+keep+'% retention')} · <span className="text-phos">{accuracy[selected].toFixed(2)}% accuracy</span></p>
    <p className="mt-2 text-xs leading-6 text-dim">Read down for longer visits. A working reset after every flip leaves you guessing. A sticky one sometimes gives you three flips of the same coin, enough to leave a trace. Each cell covers all 65,536 possible sequences. <a className="link-u text-ice" href="https://github.com/jadenfix/simulation-theory/blob/main/docs/retention.md">See the calculation ↗</a></p>
  </div>;
}
