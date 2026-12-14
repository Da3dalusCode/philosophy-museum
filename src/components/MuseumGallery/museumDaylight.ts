import {MUSEUM_ATRIUM as dome} from '../../data/museum/museumEntranceAtrium';

// Shared angular projection for the view through the dome and the sun's
// transmission to the floor. The tile repeats smoothly on both axes.
export const cloudField = `
  uniform sampler2D cloudLayer;
  uniform float seconds;
  const vec2 sunSlope = vec2(-1.,1.) * ${dome.sunSlope};
  vec2 cloudUV(vec2 slope) {
    return slope * .32 + vec2(.392,.231) - seconds * vec2(.0031, .00086);
  }
`;

const {radius, spring, peak, ribs, sunSlope: slope, armillaryHeight} = dome;
const rise = peak - spring;
const curvature = (radius ** 2 + rise ** 2) / (2 * rise);
const y0 = peak - curvature;
const a = 1 + 2 * slope ** 2;
const soft = (d: number, width: number) => Math.exp(-(d*d) / (width*width));

// Once at floor construction, trace the sunward ray through the drum and
// spherical glass. Wide penumbrae resolve only the fixed parts of the
// instrument, the horizon ring and the central ball.
export function directSun(x: number, z: number) {
  const dx = x - spring*slope, dz = z + spring*slope;
  const distance = Math.sqrt(dx*dx + dz*dz);
  if (distance > radius + .5) return 0;
  const b = slope*(z-x) - y0;
  const c = x*x + z*z + y0*y0 - curvature*curvature;
  const y = (Math.sqrt(Math.max(0, b*b - a*c)) - b) / a;
  const u = x - y*slope, v = z + y*slope;
  const r = Math.sqrt(u*u + v*v);
  const angle = Math.atan2(v, u);
  // The lower lip clips oblique rays on the sunward side.
  const lip = Math.hypot(x - dome.soffit*slope, z + dome.soffit*slope);
  const t = Math.min(1, Math.max(0, radius + .5 - Math.max(distance, lip)));
  let transmission = t*t*(3-2*t) * (1 - .89*soft(r,.96));
  const offset = (n: number) => r * Math.sin(angle*n) / n;
  transmission *= 1 - .56*soft(offset(ribs/4),.19) - (r < dome.glazingBars[0] ? 0 : .19*soft(offset(ribs/2),.15));
  for (const bar of dome.glazingBars) transmission *= 1 - (bar === 7.59 ? .39 : .20)*soft(r-bar,.16);
  const px = x - armillaryHeight*slope, pz = z + armillaryHeight*slope;
  const instrument = Math.sqrt(px*px + pz*pz);
  return transmission * (1 - .78*soft(instrument,.55) - .36*soft(instrument-dome.horizonRadius,.185));
}
