import {createContext, useContext, useEffect, useMemo, type ReactNode} from 'react';
import {DoubleSide, MeshBasicMaterial, PlaneGeometry, Vector3} from 'three';
import {MUSEUM_ATRIUM_PLANTS} from '../../data/museum/museumAtriumPlants';
import {museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import {MUSEUM_ATRIUM as roof} from '../../data/museum/museumEntranceAtrium';
import type {GalleryPlant, GallerySpecies} from '../../data/museum/museumGalleryPlants';
import {makeGalleryPlant} from './museumGalleryFoliage';
import {useAtriumMotion} from './museumAtriumMotion';
import {makeAtriumPlant} from './museumAtriumPlantGeometry';

// Daylight through the broad opening gives a soft sheen to the waxy leaves.
// The rib and side veins are in blade coordinates, filtered at distance.
function plantFinish(index: number, time: {value: number}, gallery = false) {
  const light = new Vector3(.32, 1, .19).normalize();
  if (!gallery) {
    const {center, rotation} = MUSEUM_ATRIUM_PLANTS[index];
    light.set(roof.centerX - center.x, roof.peak - 2, roof.centerZ - center.z)
      .applyAxisAngle(new Vector3(0, 1, 0), -rotation).normalize();
  }
  const onBeforeCompile: MeshBasicMaterial['onBeforeCompile'] = shader => {
    shader.uniforms.plantTime = time;
    shader.uniforms.plantLight = {value: light};
    shader.uniforms.plantPhase = {value: index * 2.4};
    const varyings = `
      varying vec3 vPlantNormal, vPlantEye, vPlantSurface;
      varying vec4 vBlade;
      varying float vSkyExposure;
    `;
    shader.vertexShader = varyings + `
      uniform float plantTime, plantPhase;
      attribute vec4 blade;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      // Each planting has its own proportions and rhythm, derived from
      // its permanent room position. Leave the vessel and roots untouched.
      float seed = dot(modelMatrix[3].xz, vec2(.715, 1.872));
      float age = .5 + .5*sin(seed);
      if (uv.x > 1.5) {
        transformed.y -= max(0., position.y - .65) * .135 * age;
        transformed.xz *= 1. - .13 * (.5+.5*cos(seed)) * smoothstep(.65,1.36,position.y);
      }
      if (blade.z > 0.) {
        // Millimetres at the free ends, tapering to zero at each root.
        float phase = plantPhase + seed + blade.w + blade.z * .57;
        float sway = sin(plantTime * .79 + phase);
        float tremor = sin(plantTime * 1.47 + 2.3 * phase);
        transformed += blade.z * vec3(.0046 * sway + .0015 * tremor, .0019 * tremor, .0035 * sway);
      }
      vPlantNormal = normal;
      float scale2 = dot(modelMatrix[0].xyz, modelMatrix[0].xyz);
      vPlantEye = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz) / scale2 - transformed;
      vPlantSurface = position;
      vBlade = vec4(blade.xy, uv.x, blade.w);
      vSkyExposure = uv.y * (.85 + .24 * age);
    `);
    shader.fragmentShader = varyings + `
      uniform vec3 plantLight;
      float speck(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * vec3(.1031, .103, .0973));
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z) - .5;
      }
      float mottle(vec2 p) {
        vec2 cell = floor(p), f = smoothstep(vec2(0.), vec2(1.), fract(p));
        return mix(mix(speck(cell), speck(cell+vec2(1.,0.)), f.x),
                   mix(speck(cell+vec2(0.,1.)), speck(cell+1.), f.x), f.y);
      }
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 n = normalize(vPlantNormal) * (gl_FrontFacing ? 1. : -1.);
      vec3 eye = normalize(vPlantEye);
      float diffuseSky = dot(n, plantLight);
      float gloss = max(0., dot(n, normalize(eye + plantLight)));
      if (vBlade.z > 2.5) {
        float w = abs(vBlade.x), t = vBlade.y, seed = vBlade.w;
        float aa = max(.001, fwidth(vBlade.x));
        // Irregular pigment in the tissue between the ribs, independent
        // of the other leaves and fixed to the blade when it flexes.
        vec2 p = vec2(vBlade.x * 2.8, t * 9. + 11. * seed);
        float pixel = length(fwidth(p));
        float film = (1. - smoothstep(.42, 1.7, pixel)) * mottle(p)
          + .63 * (1. - smoothstep(.13, .6, pixel)) * mottle(p * 3.7);
        float veins = (41. + 7. * seed) * t - .45 * w + .23 * sin(t * 32. + seed) + .24 * film;
        float fine = 1. - smoothstep(.15, .74, fwidth(veins));
        float arch = fract(veins) - .5;
        float vein = 1. - smoothstep(.016, .115, abs(arch));
        float ripple = (vein - .17 + .24 * sin(arch * 6.28)) * fine;
        float relief = mottle(vec2(vBlade.x * 1.6, veins * .46)) * .52 * (1. - smoothstep(.2, 1., pixel));
        outgoingLight *= (.47 + .93 * abs(diffuseSky)) * (1. + .22 * ripple + relief);
        outgoingLight *= vec3(1.) + film * vec3(.72, .40, .21);
        // Warm transmission from behind, a waxy blue-white reflection
        // towards the glass and a satin rim on the folded edge.
        outgoingLight += max(0., -diffuseSky) * vec3(.057, .061, .003);
        float rib = .034 - .024 * t;
        float midrib = (1. - smoothstep(rib - aa, rib + aa, w)) * min(1., rib * 2. / aa);
        float margin = smoothstep(.969 - aa, .997 + aa, w) * min(1., .035 / aa);
        outgoingLight *= .78 + .22 * smoothstep(.0, .16, w);
        outgoingLight += (midrib + .44 * margin) * vec3(.192, .221, .045);
        float fresnel = pow(max(0., 1. - abs(dot(n, eye))), 3.);
        float sheen = pow(gloss, 12.) + .65 * pow(gloss, 39.) + .24 * fresnel;
        outgoingLight += vec3(.12, .159, .16) * sheen * max(.1, 1. + film + .69 * ripple);
        outgoingLight *= .18 + .82 * vSkyExposure;
      } else if (vBlade.z > 1.5) {
        float fibre = mottle(vec2(vBlade.x * 19., vBlade.y * 3. + vBlade.w));
        outgoingLight *= (.44 + .77 * max(0., diffuseSky) + .31 * fibre) * (.46 + .54 * vSkyExposure);
        outgoingLight += vec3(.065, .062, .032) * pow(gloss, 13.);
      } else {
        bool bark = vBlade.z > .5;
        vec3 p = vPlantSurface * 344.;
        float detail = 1. - smoothstep(.9, 3., length(fwidth(p)));
        float fleck = speck(floor(p.xz + p.y));
        outgoingLight *= (.58 + .47 * max(0., diffuseSky)) * (1. + detail * fleck * (bark ? .47 : .167));
        if (bark) {
          float roots = smoothstep(.10, .26, length(vPlantSurface.xz));
          float chips = mottle(p.xz * vec2(.41, .29)) + .72 * mottle(p.xz * .11);
          outgoingLight *= (.24 + .76 * roots) * (1. + chips);
        } else {
          outgoingLight *= 1. + .062 * mottle((p.xy + p.z) * .024);
          outgoingLight += vec3(.11, .095, .075) * pow(gloss, 28.);
        }
      }
      #include <opaque_fragment>
    `);
  };
  return {onBeforeCompile, customProgramCacheKey: () => 'museum-atrium-plants-2'};
}

// One set per canvas. Hall crossings only place references to these meshes'
// buffers and materials. The entrance retains its own daylight directions.
function plantResources(time: {value: number}) {
  const entrance = [makeAtriumPlant(137), makeAtriumPlant(721)];
  function specimen(species: GallerySpecies, phase: number) {
    const material = new MeshBasicMaterial({color: 0xf9eddb, vertexColors: true, side: DoubleSide, toneMapped: false});
    Object.assign(material, plantFinish(phase, time, true));
    return {geometry: makeGalleryPlant(species), material};
  }
  const gallery = {
    palm: specimen('palm', 0), fig: specimen('fig', 1), calathea: specimen('calathea', 2),
    dracaena: specimen('dracaena', 3), sansevieria: specimen('sansevieria', 4),
  };
  const foot = new PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const shade = new MeshBasicMaterial({
    color: 0x0e0b07, transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetUnits: -1,
  });
  shade.customProgramCacheKey = () => 'gallery-planter-shadow';
  shade.onBeforeCompile = shader => {
    const varying = 'varying vec2 vFoot;\n';
    shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vFoot = position.xz;
    `);
    shader.fragmentShader = varying + shader.fragmentShader.replace('#include <opaque_fragment>', `
      float radius = length(vFoot);
      diffuseColor.a *= .51 * (1. - smoothstep(.23, .43, radius))
                      + .31 * (1. - smoothstep(.24, .98, radius));
      #include <opaque_fragment>
    `);
  };
  return {entrance, gallery, foot, shade};
}

const Plants = createContext<ReturnType<typeof plantResources> | undefined>(undefined);
export function MuseumPlantProvider({children}: {children: ReactNode}) {
  const {time} = useAtriumMotion();
  const resources = useMemo(() => museumCollectionStudy() ? plantResources(time) : undefined, [time]);
  useEffect(() => () => {
    if (!resources) return;
    resources.entrance.forEach(form => form.dispose());
    for (const {geometry, material} of Object.values(resources.gallery)) {
      geometry.dispose();
      material.dispose();
    }
    resources.foot.dispose();
    resources.shade.dispose();
  }, [resources]);
  return <Plants.Provider value={resources}>{children}</Plants.Provider>;
}

export function MuseumGalleryPlants({placements}: {placements: readonly GalleryPlant[]}) {
  const {showPlant} = useAtriumMotion();
  const {gallery, foot, shade} = useContext(Plants)!;
  return <>{placements.map(({id, center, rotation, species}) =>
    <group key={id} position={[center.x, 0, center.z]} rotation={[0, rotation, 0]} dispose={null}>
      <mesh {...gallery[species]}
        userData={{furnishingId: id}} onBeforeRender={showPlant}/>
      <mesh geometry={foot} material={shade} position={[0, .002, 0]}/>
    </group>
  )}</>;
}

export function MuseumAtriumPlants() {
  const {time, showPlant} = useAtriumMotion();
  const {entrance, gallery} = useContext(Plants)!;
  const finishes = useMemo(() => MUSEUM_ATRIUM_PLANTS.map((_, i) => plantFinish(i, time)), [time]);
  return <>{MUSEUM_ATRIUM_PLANTS.map(({id, center, rotation, species}, i) =>
    <mesh key={id} position={[center.x, 0, center.z]} rotation={[0, rotation, 0]}
      geometry={species === 'strelitzia' ? entrance[i % 2] : gallery[species].geometry}
      scale={species === 'strelitzia' ? 1 : 1.26} onBeforeRender={showPlant}
      userData={{museumEntranceFeature: 'planter', furnishingId: id}}>
      <meshBasicMaterial {...finishes[i]} vertexColors side={DoubleSide} toneMapped={false}/>
    </mesh>
  )}</>;
}
