import {useEffect, useMemo} from 'react';
import {
  BoxGeometry, BufferAttribute, type BufferGeometry, CircleGeometry, Color, CylinderGeometry,
  DoubleSide, Matrix4, PlaneGeometry, Quaternion, RingGeometry, Vector3,
} from 'three';
import {MuseumStaticInstances, type MuseumStaticInstance} from './MuseumStaticInstances';
import {gallery02Focused} from './gallery02LampStudy';
import {galleryFinish} from '../../data/museum/museumGalleryFinishes';
import {museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {G02_CEILING} from '../../data/museum/museumG02TrackPlan';
import type {MuseumCollectionTrackPlan} from '../../data/museum/museumCollectionTrackPlan';

type TrackPlan = Pick<MuseumCollectionTrackPlan, 'fixtures' | 'laylights' | 'ambientDiffusers'> & {
  rails: {x: number; y?: number; z: number; alongX: boolean; length: number}[];
};

function combine(pieces: BufferGeometry[]) {
  const geometry = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  if (!geometry) throw Error('Gallery track assembly could not be combined.');
  return geometry;
}

function enamel(shape: BufferGeometry, color: string) {
  const c = new Color(color);
  const colors = new Float32Array(shape.attributes.position.count * 3);
  for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i);
  shape.setAttribute('color', new BufferAttribute(colors, 3));
  return shape;
}

// The same four unit meshes serve every room. The Y axis points at the art.
// Pivot drop only changes the length of the straight stem above a swivel.
function makeTrackKit(drop: number) {
  const porcelain = '#faf9f5', recess = '#73706b';
  const rail = combine([
    enamel(new BoxGeometry(.089, .013, 1).translate(0, -.007, 0), '#9b998f'),
    enamel(new BoxGeometry(.078, .032, 1).translate(0, -.024, 0), porcelain),
    enamel(new BoxGeometry(.022, .003, 1).translate(0, -.041, 0), recess),
  ]);
  const extra = drop - .205;
  const adapter = combine([
    enamel(new CylinderGeometry(.064,.064,.048,16).translate(0, drop - .058, 0), porcelain),
    enamel(new CylinderGeometry(.025,.025,.142 + extra,12).translate(0, .061 + extra / 2, 0), '#a4a099'),
  ]);
  const head = combine([
    enamel(new CylinderGeometry(.113,.093,.058,24).translate(0,.012,0), porcelain),
    enamel(new CylinderGeometry(.113,.113,.212,32,1,true).translate(0,.147,0), porcelain),
    enamel(new CylinderGeometry(.112,.112,.009,32,1,true).translate(0,.2575,0), recess),
    enamel(new CylinderGeometry(.113,.113,.118,32,1,true).translate(0,.321,0), porcelain),
    enamel(new RingGeometry(.105,.113,32).rotateX(-Math.PI / 2).translate(0,.38,0), '#d9d6cd'),
    enamel(new CylinderGeometry(.105,.076,.035,48,1,true).translate(0,.3625,0), '#272321'),
  ]);
  const lens = new CircleGeometry(.076,32).rotateX(-Math.PI / 2).translate(0,.345,0);
  return {rail, adapter, head, lens};
}

const kits = new Map<number, ReturnType<typeof makeTrackKit>>();
function trackPlacement(plan: TrackPlan) {
  const up = new Vector3(0, 1, 0);
  const adapters: MuseumStaticInstance[] = [], heads: MuseumStaticInstance[] = [];
  const rails = plan.rails.map(({x, y = G02_CEILING, z, length, alongX}, i) => ({
    id: 'rail-' + i,
    matrix: new Matrix4().makeRotationY(alongX ? Math.PI / 2 : 0).scale(new Vector3(1,1,length)).setPosition(x,y,z),
  }));
  for (const {id, mountPosition: p, target} of plan.fixtures) {
    const axis = new Vector3(target.x - p.x, target.y - p.y, target.z - p.z).normalize();
    const matrix = new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(up, axis)).setPosition(p.x,p.y,p.z);
    heads.push({id, matrix});
    adapters.push({id, matrix: new Matrix4().makeTranslation(p.x, p.y, p.z)});
  }
  const drop = plan.ambientDiffusers.length ? .28 : .205;
  if (!kits.has(drop)) kits.set(drop, makeTrackKit(drop));
  return {kit: kits.get(drop)!, rails, heads, adapters};
}

// Offline ray tests expand the exact instanced meshes. Browser visits never
// allocate a separate cylinder assembly for each of the 603 installations.
export function buildGalleryTrack(plan: TrackPlan) {
  const {kit, rails, heads, adapters} = trackPlacement(plan);
  const at = (geometry: BufferGeometry, instances: MuseumStaticInstance[]) =>
    instances.map(({matrix}) => geometry.clone().applyMatrix4(matrix));
  return {
    hardware: combine([...at(kit.rail, rails), ...at(kit.adapter, adapters), ...at(kit.head, heads)]),
    lens: combine(at(kit.lens, heads)),
  };
}

// A splayed reveal provides depth and occludes the glass at oblique angles.
// The receiving surface stays in the approved ceiling plane at 6.2 m.
export function buildLaylights(plan: TrackPlan) {
  const pieces: BufferGeometry[] = [];
  for (const {center: {x, y, z}} of plan.laylights) {
    const shape = new CylinderGeometry(1.45 * Math.SQRT2, 1.54 * Math.SQRT2, y - G02_CEILING, 4, 1, true, Math.PI / 4);
    shape.translate(x, (y + G02_CEILING) / 2, z);
    pieces.push(shape);
  }
  const result = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return result;
}

function opalGlass(plan: TrackPlan) {
  const panes = plan.laylights.map(({center, size}) => {
    const pane = new PlaneGeometry(size.width, size.depth, 16, 16);
    const uv = pane.attributes.uv;
    const colors = new Float32Array(uv.count * 3);
    const c = new Color('#fffdf5');
    for (let i = 0; i < uv.count; i++) {
      const x = 2 * uv.getX(i) - 1, y = 2 * uv.getY(i) - 1;
      const gain = 1 - .024 * (x * x + y * y) - .14 * (x ** 16 + y ** 16);
      colors.set([c.r * gain, c.g * gain, c.b * gain], 3 * i);
    }
    pane.setAttribute('color', new BufferAttribute(colors, 3));
    return pane.rotateX(Math.PI / 2).translate(center.x, center.y, center.z);
  });
  const geometry = mergeGeometries(panes);
  for (const pane of panes) pane.dispose();
  return geometry;
}

const enamelKey = () => 'museum-track-enamel-1';
const ivoryEnamel: import('three').MeshStandardMaterial['onBeforeCompile'] = shader => {
  // Reflected light from the illuminated walls catches the enamel. Keep
  // black baffles dark even when the head is viewed from below.
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight += diffuseColor.rgb * (.27 + .11 * (1. - abs(dot(normal, geometryViewDir))));\n#include <opaque_fragment>');
};

// The diffuser samples in the lighting bake sit 30 mm below each center.
// Keep that exact face and surround it with a slim stepped reveal. Draw the
// opal panes and their divisions together, filtered at oblique distances.
const glassKey = () => 'museum-opal-lane-2';
const opalLane = (roundels: boolean): import('three').MeshBasicMaterial['onBeforeCompile'] => shader => {
  shader.uniforms.museumRoundels = {value: roundels};
  const vary = 'varying vec2 vPane; varying vec2 vSpan;\n';
  shader.vertexShader = vary + shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    vSpan = vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz));
    vPane = position.xz * vSpan;
  `);
  shader.fragmentShader = 'uniform bool museumRoundels;\n' + vary + shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec2 span = vSpan - .16;
    vec2 margin = span * .5 - abs(vPane);
    float edge = min(margin.x,margin.y);
    float aa = max(.002, fwidth(edge) * .6);
    float pitch = span.y / max(1., floor(span.y / 2.25 + .5));
    float joint = abs(fract((vPane.y + .5 * span.y) / pitch + .5) - .5) * pitch;
    float width = max(.002, fwidth(vPane.y));
    float mullion = clamp((.014 - joint) / width + .5, 0., 1.) * min(1., .028 / width);
    float soft = smoothstep(.0, .17, min(edge, joint));
    vec3 pane = diffuse * (.79 + .21 * soft);
    pane = mix(pane, vec3(.32,.285,.23), mullion);
    vec3 rim = mix(vec3(.51,.475,.408),vec3(.19,.16,.128),smoothstep(-.045-aa,-.03+aa,edge));
    // In the first gallery the existing slots carry linked amber and opal
    // roundels. Work in metres so the bronze leading survives a change of pitch.
    if (museumRoundels) {
      float radius = span.x * .5;
      float lengthY = span.y / max(1., floor(span.y / (radius * 2.9) + .5));
      vec2 p = vec2(abs(vPane.x), abs(fract(vPane.y / lengthY) - .5) * lengthY) / radius;
      float d = length(p);
      float lead = min(abs(d - .69), abs(d - .52));
      lead = min(lead, abs(p.x - .89));
      lead = min(lead, abs(p.x + p.y * .68 - .86));
      float blur = max(.009, max(fwidth(vPane.x), width) * .53 / radius);
      pane = mix(vec3(1., .63, .245), vec3(1., .90, .66), smoothstep(.52-blur,.52+blur,d));
      pane = mix(pane, vec3(.08,.25,.24), smoothstep(.89-blur,.89+blur,p.x));
      pane = mix(pane, vec3(.22,.112,.038), (1. - smoothstep(.03-blur,.03+blur,lead)) * min(1., .09/blur));
      rim = mix(vec3(.15,.075,.038),vec3(.82,.51,.21),smoothstep(-.072,-.02,edge));
    }
    outgoingLight = mix(rim,pane,smoothstep(-aa,aa,edge));
    #include <opaque_fragment>
  `);
};

export function MuseumGalleryTrackStudy({plan, daylight, hallId}: {plan: TrackPlan; daylight: boolean; hallId: string}) {
  const finish = museumCollectionStudy() ? galleryFinish(hallId) : undefined;
  const roundels = Boolean(finish) && hallId === 'mediterranean-beginnings-classical';
  const glassFinish = useMemo(() => opalLane(roundels), [roundels]);
  const {kit, rails, adapters, heads} = useMemo(() => trackPlacement(plan), [plan]);
  const lanes = useMemo(() => plan.ambientDiffusers.map(({id, center, size}) => ({
    id, matrix: new Matrix4().makeScale(size.width + .16, .036, size.depth + .16)
      .setPosition(center.x, center.y - .012, center.z),
  })), [plan]);
  const wells = useMemo(() => daylight ? buildLaylights(plan) : null, [daylight, plan]);
  const userData = {museumLightingHallId: hallId};
  const glass = useMemo(() => daylight ? opalGlass(plan) : null, [daylight, plan]);
  useEffect(() => () => {wells?.dispose(); glass?.dispose();}, [wells, glass]);
  return <group userData={{museumLampStudy: daylight ? 'daylight' : 'track'}}>
    {lanes.length > 0 && <MuseumStaticInstances instances={lanes} userData={userData}>
      <boxGeometry/>
      <meshBasicMaterial color={finish?.lamp ?? '#fff9ea'} onBeforeCompile={glassFinish} customProgramCacheKey={glassKey} toneMapped={false}/>
    </MuseumStaticInstances>}
    {([['rail', rails], ['adapter', adapters], ['head', heads]] as const).map(([part, instances]) =>
      <MuseumStaticInstances key={part} instances={instances} userData={userData}>
        <primitive attach="geometry" object={kit[part]}/>
        <meshStandardMaterial vertexColors color={roundels ? '#be9654' : gallery02Focused() ? '#c8c5c0' : '#ffffff'} side={DoubleSide}
          metalness={.03} roughness={.36} onBeforeCompile={ivoryEnamel} customProgramCacheKey={enamelKey}/>
      </MuseumStaticInstances>)}
    <MuseumStaticInstances instances={heads} userData={userData}>
      <primitive attach="geometry" object={kit.lens}/>
      <meshBasicMaterial color="#fffae9" toneMapped={false}/>
    </MuseumStaticInstances>
    {wells && <>
      <mesh geometry={wells}><meshBasicMaterial side={DoubleSide} color="#ddd5c7" toneMapped={false}/></mesh>
      {glass && <mesh geometry={glass}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>}
    </>}
  </group>;
}
