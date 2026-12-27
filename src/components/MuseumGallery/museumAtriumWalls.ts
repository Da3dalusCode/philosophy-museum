import {Color} from 'three';
import {MUSEUM_GRAND_ENTRANCE_PILASTER_SYSTEM, MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION} from '../../data/museum/museumGrandEntranceFurnishings';
import {MUSEUM_ATRIUM} from '../../data/museum/museumEntranceAtrium';
import {AtriumSurface, BRASS, STONE, tint, type Point} from './museumAtriumSurface';

// Each elevation faces local +z. Stay inside the wall's existing player
// setback below head height. The capitals can project above the visitor.
export const elevations = [
  {wall: 'east', x: -19.80, z: 0, yaw: Math.PI/2, width: 56, opening: -MUSEUM_ATRIUM.galleryZ, lamps: [-19.55,-4.98,12.58,26.1]},
  {wall: 'west', x: 19.80, z: 0, yaw: -Math.PI/2, width: 56, opening: 0, lamps: [-24,-14.5,-8.25,8.25,14.5,24]},
  {wall: 'north', x: 0, z: 27.80, yaw: Math.PI, width: 40, lamps: [-11,0,11]},
  {wall: 'south', x: 0, z: -27.80, yaw: 0, width: 40, lamps: [-11,0,11]},
] as const;

function pilaster(s: AtriumSurface, x: number) {
  // Ends of the concave flutes die into an uncut fillet at both collars.
  const shaft = (u: number, v: number): Point => {
    const angle = u * Math.PI * 16;
    const inset = (1 - Math.cos(angle)) * .016;
    const edge = Math.min(1, v * 16, (1-v) * 16);
    return [x + (u-.5) * 1.08, .52 + v * 6.52, .132 - inset * edge];
  };
  const heights = [0,.032,.09,.28,.6,.89,.96,1];
  s.grid(64,heights.length-1,STONE,(u,row) => {
    const v = heights[Math.round(row * (heights.length-1))];
    const theta = u * Math.PI * 16;
    const wash = .69 + .29 * Math.sin(v * Math.PI) - .4 * (1-v)**8 - .42 * v**15;
    const flute = .8 + .20 * Math.cos(theta) - .22 * Math.sin(theta);
    return [shaft(u,v),tint(0xf2e7d3,wash * (v && v < 1 ? flute : 1))];
  });
  for (const side of [-1,1]) {
    const a = x + side * .54, b = x + side * .59;
    s.quad([a,.52,.132],[a,7.04,.132],[b,7.04,.098],[b,.52,.098],0xe1d1b5,0xa9977f,STONE);
    s.quad([b,.52,.098],[b,7.04,.098],[b,7.04,0],[b,.52,0],0xbbaa95,0x6b5e4e,STONE);
  }
  // Profile extruded around the three exposed faces.
  function moulding(profile: number[][]) {
    for (let i=1; i<profile.length; i++) {
      const [a,w,h,c] = profile[i-1], [b,m,n,d] = profile[i];
      const material = c === 0xbf9152 ? BRASS : STONE;
      s.quad([x-w,a,h],[x+w,a,h],[x+m,b,n],[x-m,b,n],c,d,material);
      for (const side of [-1,1]) s.quad([x+w*side,a,h],[x+w*side,a,0],[x+m*side,b,0],[x+m*side,b,n],tint(c,.61),tint(d,.58),material);
    }
  }
  moulding([[0,.69,.148,0x39322b],[.075,.69,.148,0x706352],[.09,.682,.144,0x93816b],
    [.11,.655,.141,0xcdbda7],[.36,.655,.141,0xc1b09a],[.41,.62,.136,0xf0dfc3],
    [.43,.585,.13,0x624832],[.45,.60,.14,0xbf9152],[.49,.60,.14,0xe9c48c],[.52,.59,.132,0x938575]]);
  moulding([[7.04,.59,.132,0x988771],[7.08,.61,.185,0xbf9152],[7.14,.61,.185,0xf7ce8b],
    [7.18,.62,.19,0x766450],[7.22,.64,.215,0xc5ae90],[7.5,.83,.46,0xded0ba],
    [7.54,.88,.51,0xbfa78b],[7.58,.91,.53,0x806b54],[7.7,.91,.53,0xcdbda8]]);
}

function sconce(s: AtriumSurface, x: number) {
  s.box(x,3.65,.032,.315,2.76,.062,0x624730,BRASS);
  s.box(x,3.65,.073,.23,2.55,.024,0xc99754,BRASS);
  for (const y of [2.7,4.6]) s.box(x,y,.124,.233,.12,.088,0x92673b,BRASS);
  s.grid(10,1,0,(u,v) => [[x - Math.cos(u*Math.PI)*.104,2.76+v*1.78,.094 + Math.sin(u*Math.PI)*.068],
    tint(0xfff6d7,.8+.36*Math.sin(u*Math.PI))]);
}

export function makeAtriumElevation(e: typeof elevations[number]) {
  const s = new AtriumSurface();
  const piers = MUSEUM_GRAND_ENTRANCE_PILASTER_SYSTEM.placements
    .filter(p => p.wall === e.wall).map(p => p.x * Math.cos(e.yaw) - p.z * Math.sin(e.yaw));
  const half = e.width / 2;
  const warm = new Color(0xffbf71), daylight = new Color(0xf8f3ea);
  function wallLight(x: number, y: number) {
    const gap = Math.max(0,Math.min(half - Math.abs(x) - .25,...piers.map(p => Math.abs(x-p)-.54)));
    const occlusion = (1 - .42 * Math.exp(-gap*3.7)) * (1 - .46 * Math.exp(-y*2.3));
    const top = Math.exp(-Math.abs(7.68-y)*3.6);
    const light = new Color(0xbcae9a).lerp(daylight,.41 * Math.exp(-((x/15)**2 + ((y-5)/3)**2)));
    let spill = 0;
    for (const lamp of e.lamps) {
      const dx = (x-lamp)**2, dy = (y-3.65)**2;
      spill += .64 / (1 + dx*4.9 + dy*.7) + .39 * Math.exp(-dx*.52 - (Math.abs(y-3.65)-1.8)**2*.68);
    }
    let shadow = 1;
    if (e.wall === 'east') {
      // Shade the wall at the edges of the joinery. A broad focus over
      // each threshold keeps the portals distinct from the sconce rhythm.
      const door = Math.abs(x + MUSEUM_ATRIUM.auditoriumZ);
      const gallery = Math.abs(x + MUSEUM_ATRIUM.galleryZ);
      const desk = Math.abs(x + MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION.centerlineZ);
      const corner = Math.hypot(Math.max(0,door-2.1),Math.max(0,y-3.8));
      shadow -= .5 * Math.exp(-corner*4) + .43 * Math.exp(-Math.max(0,desk-4.56)*3.1);
      spill += .49 * Math.exp(-((Math.min(gallery,door)/1.97)**2 + ((y-4.7)/1.43)**2));
    }
    const falloff = (.49 + .30*Math.sin(y*.39)) * (y < 7.68 ? 1 - top*.53 : .92);
    return light.add(tint(warm,spill + 1.5*top)).multiplyScalar(shadow * occlusion * falloff);
  }

  // Cut the lining around every open threshold. The structural walls behind
  // it still own containment, gallery-side finishes and the opening reveals.
  const opening = 'opening' in e ? e.opening : undefined;
  function face(a: number, b: number, bottom: number) {
    const top = MUSEUM_ATRIUM.soffit;
    s.grid(Math.ceil((b-a)*2.4), Math.ceil((top-bottom)*2.6), STONE, (u,v) => {
      const x = a + (b-a)*u, y = bottom + (top-bottom)*v;
      return [[x,y,0],wallLight(x,y)];
    });
    if (!bottom) {
      s.box((a+b)/2,.125,.016,b-a,.25,.032,0x938572,STONE);
      s.box((a+b)/2,.265,.025,b-a,.035,.046,0xcbb491,BRASS);
    }
    // Fine recessed beds between courses of the limestone lining.
    for (let y=1.28; y<7.68; y+=1.28) {
      if (y < bottom) continue;
      s.grid(Math.ceil(b-a),1,0,(u,v) => {
        const x = a+(b-a)*u;
        return [[x,y+v*.012,.007],wallLight(x,y).multiplyScalar(.82)];
      });
    }
  }
  if (opening === undefined) face(-half,half,0);
  else {
    face(-half,opening-2,0);
    face(opening-2,opening+2,3.2);
    if (e.wall === 'east') {
      const theatre = -MUSEUM_ATRIUM.auditoriumZ;
      face(opening+2,theatre-2,0);
      face(theatre-2,theatre+2,3.2);
      face(theatre+2,half,0);
    } else face(opening+2,half,0);
  }
  piers.forEach(x => pilaster(s,x));
  e.lamps.forEach(x => sconce(s,x));
  s.box(0,7.71,.28,e.width,.20,.56,0xdbcdb7,STONE);
  s.box(0,7.84,.285,e.width,.065,.60,0xa77a46,BRASS);
  s.box(0,7.91,.37,e.width,.085,.76,0xffe8ba);
  s.box(0,8.55,.20,e.width,.15,.4,0xcab7a0,STONE);
  return s.geometry();
}
