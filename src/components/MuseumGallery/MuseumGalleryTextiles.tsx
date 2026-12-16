import {useEffect, useMemo} from 'react';
import {Color, DoubleSide, Float32BufferAttribute, type MeshBasicMaterial, type Texture} from 'three';
import {designs, galleryHangings} from '../../data/museum/museumGalleryTextiles';
import type {MuseumHallDefinition} from '../../data/museum/museumWorldTypes';
import {AtriumSurface, tint, type Point} from './museumAtriumSurface';

const {sin, cos, PI} = Math;

// The two fold patterns repeat across all 26 galleries. Store just their
// dimensionless drape and lighting. Positions and pigments stay hall-local.
const folds: {depth: number; drape: number; light: number}[][] = [[],[]];
function fold(u: number, v: number, side: number) {
  const a = 2*PI*u;
  const wave = a*5 + side*.38*sin(a*2.5 + v*3) + v*.52;
  const depth = .085 + (.027 - .009*v)*sin(wave) + .011*sin(2*a+v) + .006*cos(2*wave);
  const drape = .018*v*(1-cos(a)) + .008*sin(wave)*v;
  const light = (.78 + .23*cos(wave) + .1*sin(2*wave) + .15*cos(2*a+v)) * (1.24-.55*v);
  return {depth,drape,light};
}

export function hangingGeometry(hall: MuseumHallDefinition) {
  const cloth = new AtriumSurface(), shadow = new AtriumSurface();
  const thread: number[] = [], shade: number[] = [];
  for (const panel of galleryHangings(hall)) {
    const {width, height, top, color, side, yaw} = panel;
    const tile = designs.indexOf(panel.design);
    const dye = new Color(color);
    const cx = cos(yaw), sx = sin(yaw);
    const world = (along: number, below: number, lift: number): Point =>
      [panel.x + along*cx + lift*sx, top - below, panel.z - along*sx + lift*cx];

    // A suspended woven panel, narrow gathered folds at the pole with
    // a more relaxed hem. Bake light from the tracks into the folds.
    const pattern = folds[side > 0 ? 1 : 0];
    let stitch = 0;
    cloth.grid(56, 15, 0, (u,v) => {
      const {depth,drape,light} = pattern[stitch++] ??= fold(u,v,side);
      thread.push((tile%4 + (side > 0 ? u : 1-u))/4, (Math.floor(tile/4)+v)/2, light);
      return [world((u-.5)*width, height*v+drape, depth), dye];
    });

    // Turned brass pole and end caps. Negative u marks solid hardware.
    const profile = [[-.13,.003],[-.126,.036],[-.102,.047],[-.079,.04],[-.068,.025],
      [-.043,.025],[-.04,.039],[-.025,.039],[-.019,.029],[0,.029]];
    const pole = [...profile, ...profile.slice().reverse().map(([x,r]) => [width-x,r])];
    const brass = Array.from({length: 15}, (_, i) => {
      const a = i/14*2*PI;
      return tint(0xc19757, .48 + .4*cos(a) + 1.45*Math.max(0,cos(a+.6))**12);
    });
    cloth.grid(pole.length-1, 14, 0, (u,v) => {
      const [x,r] = pole[Math.round(u*(pole.length-1))], a = v*2*PI;
      thread.push(-1,0,1);
      return [world(x-width/2, r*sin(a), .086 + r*cos(a)),
        brass[Math.round(v*14)]];
    });
    for (const sign of [-1,1]) {
      cloth.grid(10,1,0,(u,v) => {
        thread.push(-1,0,1);
        return [world(sign*(width/2+.052)+.017*cos(2*PI*u),.017*sin(2*PI*u),.085*v),0x735436];
      });
    }

    // A feathered contact shadow on the wall. Avoid a second lighting pass.
    const falloff = [[-.16,0],[-.07,.08],[0,.31],[.08,.45]];
    const axis = (length: number) => [...falloff, ...falloff.slice().reverse().map(([x,k]) => [length-x,k])];
    const across = axis(width), down = axis(height);
    shadow.grid(7,7,0,(u,v) => {
      const [x,k] = across[Math.round(u*7)], [y,l] = down[Math.round(v*7)];
      shade.push(.018,.009,.003,k*l*2.1);
      return [world(x-width/2,y+.065,.006),0];
    });
  }
  const textile = cloth.geometry(), contact = shadow.geometry();
  textile.setAttribute('thread', new Float32BufferAttribute(thread, 3));
  contact.setAttribute('color', new Float32BufferAttribute(shade, 4));
  return {textile, contact};
}

const finish = {
  customProgramCacheKey: () => 'museum-gallery-weave-v1',
  onBeforeCompile: (shader: Parameters<MeshBasicMaterial['onBeforeCompile']>[0]) => {
    shader.vertexShader = 'attribute vec3 thread; varying float vFold;\n' +
      shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = thread.xy; vFold = thread.z;');
    shader.fragmentShader = 'varying float vFold;\n' + shader.fragmentShader
      .replace('#include <map_fragment>', '')
      .replace('#include <opaque_fragment>', `
        float yarn = texture2D(map, vMapUv).r;
        if (vMapUv.x >= 0.) {
          vec2 p = vMapUv * 768.;
          float detail = 1. - smoothstep(.12,.65,length(fwidth(p)));
          float weave = 1. + detail * (.06*sin(15.*p.x) + .12*sin(9.*p.y));
          outgoingLight = mix(outgoingLight,vec3(.86,.55,.217),yarn) * vFold * weave;
        }
        #include <opaque_fragment>
      `);
  },
};

export function MuseumGalleryTextiles({hall, map}: {hall: MuseumHallDefinition; map: Texture}) {
  const {textile, contact} = useMemo(() => hangingGeometry(hall), [hall]);
  useEffect(() => () => {textile.dispose(); contact.dispose();}, [textile, contact]);
  return <>
    <mesh geometry={textile} userData={{galleryTextiles: hall.id}}>
      <meshBasicMaterial {...finish} map={map} side={DoubleSide} vertexColors toneMapped={false}/>
    </mesh>
    <mesh geometry={contact}>
      <meshBasicMaterial transparent depthWrite={false} vertexColors side={DoubleSide} toneMapped={false}/>
    </mesh>
  </>;
}
