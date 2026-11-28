// What the paintings share: the crossfade curve, and the torn, washed edge (a
// mask) that lets a sheet sit on the page like paper.

export const ramp = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// a rectangle whose edge has been pushed around by noise, then softened: the edge of a wash
const EDGE = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200' preserveAspectRatio='none'><filter id='e' x='-5%' y='-5%' width='110%' height='110%'><feTurbulence type='fractalNoise' baseFrequency='0.045' numOctaves='3' seed='11' result='n'/><feDisplacementMap in='SourceGraphic' in2='n' scale='9' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='0.9'/></filter><rect x='6' y='6' width='388' height='188' rx='3' filter='url(#e)'/></svg>",
)}")`;
export const edgeMask = { maskImage: EDGE, WebkitMaskImage: EDGE, maskSize: '100% 100%', WebkitMaskSize: '100% 100%' };
