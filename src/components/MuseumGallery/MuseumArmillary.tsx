import {useEffect, useMemo, useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group, Mesh, MeshBasicMaterial} from 'three';
import {MUSEUM_ATRIUM as roof} from '../../data/museum/museumEntranceAtrium';
import {armillaryHeight, eclipticTilt, makeArmillaryGeometry} from './museumArmillaryGeometry';
import {useAtriumMotion} from './museumAtriumMotion';

// Reflect the dark floor, cornice and luminous glass in a common world
// frame. The rings move through the highlights without a cube-map pass.
const brass = {
  vertexColors: true, toneMapped: false,
  customProgramCacheKey: () => 'museum-armillary-3',
  onBeforeCompile(shader: Parameters<MeshBasicMaterial['onBeforeCompile']>[0]) {
    const varyings = 'varying vec3 vAlloyNormal, vEye; varying vec2 vScale;\n';
    shader.vertexShader = varyings + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vAlloyNormal = mat3(modelMatrix) * normal;
      vEye = cameraPosition - (modelMatrix * vec4(position, 1.)).xyz;
      vScale = uv;
    `);
    shader.fragmentShader = varyings + `
      float graduation(float n, float width) {
        float d = abs(fract(n + .5) - .5);
        float aa = max(.0001, fwidth(n));
        return clamp(.5 + (width - d) / aa, 0., 1.) * min(1., 2. * width / aa);
      }
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 face = normalize(vAlloyNormal);
      vec3 eye = normalize(vEye);
      vec3 ray = reflect(-eye, face);
      // Broad, warm wall returns between the darker floor and coffer field.
      // Fade the reflected ribs on small parts instead of letting them alias.
      float wall = smoothstep(-.42, -.08, ray.y) * (1. - smoothstep(.02, .13, ray.y));
      float cornice = 1. - smoothstep(.008, .069, abs(ray.y - .18));
      float skylight = smoothstep(.31, .48, ray.y);
      vec2 h = ray.xz / max(.01, length(ray.xz));
      float radial = 4. * h.x * h.y * (h.x*h.x - h.y*h.y);
      float ribs = pow4(1. - radial * radial) * (1. - smoothstep(.08, .4, length(fwidth(h))));
      float key = saturate(dot(ray, normalize(vec3(-7.,18.,7.))));
      float room = .053 + .22 * wall + .55 * cornice;
      room += skylight * (.22 + .49 * key * key) * (1. - .44 * ribs);
      // A wide return from the sunlit floor and two highlights from the
      // sconce banks. Filter small highlights on distant bearings.
      float floorLight = saturate(dot(ray, normalize(vec3(.29,-1.,-.29))));
      room += .028 * pow4(floorLight) + .12 * pow4(pow4(floorLight));
      float sconce = max(dot(ray, normalize(vec3(19.8,-2.4,4.25))),
                         dot(ray, normalize(vec3(-11.,-2.4,-31.8))));
      float glint = pow(saturate(sconce), 220.) * (1. - smoothstep(.08,.58,length(fwidth(ray))));
      float rim = pow(1. - saturate(dot(face, eye)), 4.);
      vec3 tint = outgoingLight;
      if (vScale.y > .25) {
        float edge = abs(mod(vScale.y, 2.) - 1.);
        float aa = min(.17, .01 + .5 * fwidth(vScale.y));
        float field = 1. - smoothstep(.34-aa,.34+aa,edge);
        float bead = smoothstep(.41-aa,.41+aa,edge);
        if (vScale.y < 4.) {
          // Recessed hour divisions on the horizon. The moving ecliptic
          // carries gilded 3° and 15° rules in dark blue-green enamel.
          float major = graduation(24. * vScale.x, .026);
          float minor = graduation(120. * vScale.x, .068) * smoothstep(.12-aa,.12+aa,edge);
          float rule = max(major,minor);
          if (vScale.y > 2.) tint = mix(tint, vec3(.016,.082,.089), field * (1. - rule));
          else tint *= 1. - .80 * field * rule;
        }
        tint *= .52 + .48 * field + .94 * bead;
      }
      vec3 lustre = mix(tint, vec3(1.,.81,.57), .23 * rim);
      outgoingLight = tint * (.116 + .075 * face.y) + lustre * room;
      outgoingLight += (.60 * pow(key, 160.) + .65 * glint + .028 * rim) * vec3(1.,.74,.42);
      #include <opaque_fragment>
    `);
  },
};

export function MuseumArmillary() {
  const parts = useMemo(makeArmillaryGeometry, []);
  useEffect(() => () => Object.values(parts).forEach(piece => piece.dispose()), [parts]);
  const carriage = useRef<Group>(null);
  const rotor = useRef<Mesh>(null);
  const {time, showArmillary} = useAtriumMotion();
  const lastTime = useRef(-1);

  // A common drive with a 3:2 ratio. Derive the two angles from phase
  // so a dropped frame cannot change the gearing or introduce drift.
  useFrame(() => {
    if (lastTime.current === time.value) return;
    lastTime.current = time.value;
    const phase = time.value * Math.PI / 80;
    if (carriage.current) carriage.current.rotation.y = .19 - phase;
    if (rotor.current) rotor.current.rotation.z = .36 + 1.5 * phase;
  });

  return <group position={[roof.centerX, armillaryHeight, roof.centerZ]} userData={{museumEntranceFeature: 'armillary'}}>
    <mesh geometry={parts.frame}><meshBasicMaterial {...brass}/></mesh>
    <group ref={carriage}>
      <mesh geometry={parts.carriage} onBeforeRender={showArmillary}><meshBasicMaterial {...brass}/></mesh>
      <group rotation={[eclipticTilt, 0, 0]}>
        <mesh ref={rotor} geometry={parts.rotor}><meshBasicMaterial {...brass}/></mesh>
      </group>
    </group>
  </group>;
}
