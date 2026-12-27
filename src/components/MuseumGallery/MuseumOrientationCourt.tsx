import {useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import {useFrame, type ThreeEvent} from '@react-three/fiber';
import {DoubleSide, Vector2, Vector3, type Group, type Mesh, type MeshBasicMaterial} from 'three';
import {MUSEUM_ORIENTATION_MODEL as model, MUSEUM_ORIENTATION_SIGN as sign} from '../../data/museum/museumOrientationCourt';
import {MUSEUM_ATRIUM as roof} from '../../data/museum/museumEntranceAtrium';
import {Stonework} from './MuseumEntranceAtrium';
import {MuseumInteractionMaterial} from './MuseumInteractionMaterial';
import {makeOrientationCourt} from './museumOrientationCabinet';
import {cardHeight, cardOffset, cardWidth, cardY, floorY, unnumberedCards} from './museumOrientationModel';
import {orientationPrint} from './museumOrientationPrint';

type Program = Parameters<MeshBasicMaterial['onBeforeCompile']>[0];
type Halls = ReturnType<typeof makeOrientationCourt>['halls'];

const printing = (focus: Vector2) => ({
  customProgramCacheKey: () => 'museum-orientation-ink-1',
  onBeforeCompile(shader: Program) {
    shader.uniforms.focusCard = {value: focus};
    const varyings = 'varying float light; varying float highlight;\n';
    shader.vertexShader = varyings + 'attribute vec3 ink; uniform vec2 focusCard;\n' + shader.vertexShader
      .replace('#include <uv_vertex>', `
        #include <uv_vertex>
        vMapUv=ink.xy;
        light=ink.z;
        highlight = 1.-step(.18,distance(position.xz,focusCard));
      `);
    shader.fragmentShader = varyings + shader.fragmentShader
      .replace('#include <map_fragment>', '')
      .replace('#include <opaque_fragment>', `
        float ink = texture2D(map, vMapUv).r;
        vec3 gilding = mix(vec3(.76,.42,.116),vec3(1.,.86,.57),ink);
        vec3 label = mix(outgoingLight,gilding,ink);
        vec3 selected = mix(vec3(1.,.69,.23),outgoingLight,ink);
        outgoingLight = mix(label,selected,highlight) * light;
        #include <opaque_fragment>
      `);
  },
});

// Reflect the atrium's ceiling and circular skylight in the glass without a
// second camera, texture capture or live light at the gallery threshold.
const glazing = {
  customProgramCacheKey: () => 'museum-orientation-glass-1',
  onBeforeCompile(shader: Program) {
    const source = 'varying vec3 ray; varying vec3 at; varying vec3 surfaceNormal;\n';
    shader.vertexShader = source + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      at=position;
      surfaceNormal=normal;
      ray=transpose(mat3(modelMatrix)) * (cameraPosition-modelMatrix[3].xyz) - at;
    `);
    shader.fragmentShader = source + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 dir = normalize(ray);
      vec3 r = reflect(-dir,surfaceNormal);
      vec2 ceiling = at.xz + vec2(${model.center.x},${model.center.z})
        + r.xz * ((${roof.soffit} - 1.032 - at.y) / max(r.y,.01));
      float aperture=length(ceiling-vec2(${roof.centerX.toFixed(2)},${roof.centerZ.toFixed(2)}));
      float sky = 1.-smoothstep(${(roof.radius - .6).toFixed(2)},${(roof.radius + .3).toFixed(2)},aperture);
      vec2 grid = abs(fract(ceiling / 3.7) - .5);
      float bead = 1.-smoothstep(.02,.095,min(grid.x,grid.y));
      float glint = bead*(1.-smoothstep(.08,.77,length(fwidth(ceiling))));
      float edge = 1.-max(dot(surfaceNormal,dir),0.);
      outgoingLight = mix(vec3(.46,.59,.58),vec3(.59,.81,.97),sky);
      outgoingLight += step(.0,r.y)*glint*vec3(.54,.38,.22);
      diffuseColor.a = .042 + .079*edge*edge + step(.0,r.y) * (.079*sky + .064*glint);
      #include <opaque_fragment>
    `);
  },
};

type GalleryFocus = (number: number | undefined) => void;

// The camera and a tap both project into the same labelled miniature.
// A placard can obscure a more distant one at a shallow viewing angle.
function galleryAt(halls: Halls, group: Group, eye: Vector3, ray: Vector3) {
  group.worldToLocal(ray.add(eye));
  group.worldToLocal(eye);
  ray.sub(eye);
  if (ray.y >= -.02) return;
  const distance = (floorY - eye.y) / ray.y;
  let hit: Halls[number] | undefined;
  let nearest = distance;
  if (Math.abs(ray.z) > .0001) {
    const face = Math.sign(ray.z) * .012;
    for (const h of halls) {
      const t = (h.z + cardOffset - face - eye.z) / ray.z;
      if (t <= 0 || t >= nearest) continue;
      if (Math.abs(eye.x + t * ray.x - h.x) > cardWidth / 2 ||
          Math.abs(eye.y + t * ray.y - cardY) > cardHeight / 2) continue;
      hit = h;
      nearest = t;
    }
    // A nearer unnumbered placard opens the general map, never the gallery behind it.
    for (const card of unnumberedCards) {
      const t = (card.z - face - eye.z) / ray.z;
      if (t > 0 && t < nearest && Math.abs(eye.x + t * ray.x - card.x) <= card.width / 2 &&
          Math.abs(eye.y + t * ray.y - card.y) <= card.height / 2) return;
    }
  }
  if (hit) return hit;
  const fx = eye.x + distance * ray.x, fz = eye.z + distance * ray.z;
  return halls.find(h => Math.abs(fx - h.x) < h.width / 2 && Math.abs(fz - h.z) < h.depth / 2);
}

function HallLight({halls, focus, onFocus}: {halls: Halls; focus: Vector2; onFocus?: GalleryFocus}) {
  const root = useRef<Group>(null), lamp = useRef<Mesh>(null);
  const eye = useMemo(() => new Vector3(), []), ray = useMemo(() => new Vector3(), []);
  const current = useRef<number | undefined>(undefined);
  const callback = useRef(onFocus);
  useLayoutEffect(() => {callback.current = onFocus;}, [onFocus]);
  useLayoutEffect(() => () => {
    focus.set(0, 0);
    if (current.current !== undefined) callback.current?.(undefined);
    current.current = undefined;
  }, [focus]);
  useFrame(({camera}) => {
    if (!root.current || !lamp.current) return;
    const mesh = lamp.current;
    mesh.visible = false;
    focus.set(0, 0);
    camera.getWorldPosition(eye);
    camera.getWorldDirection(ray);
    const hall = galleryAt(halls, root.current, eye, ray);
    if (hall?.number !== current.current) {
      current.current = hall?.number;
      callback.current?.(hall?.number);
    }
    if (!hall) return;
    focus.set(hall.x, hall.z + cardOffset);
    mesh.position.set(hall.x, floorY + .001, hall.z);
    mesh.scale.set(hall.width - .01, hall.depth - .01, 1);
    mesh.userData.gallery = hall.number;
    mesh.visible = true;
  });
  return <group ref={root}>
    <mesh ref={lamp} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <planeGeometry />
      <meshBasicMaterial color="#db9e53" toneMapped={false} />
    </mesh>
  </group>;
}

export function MuseumOrientationCourt({nearby, signNearby, onSelect, onTour, onFocusGallery}: {
  nearby?: boolean;
  signNearby?: boolean;
  onSelect?: (number?: number) => void;
  onTour?: () => void;
  onFocusGallery?: GalleryFocus;
}) {
  const root = useRef<Group>(null);
  const court = useMemo(makeOrientationCourt, []);
  const print = useMemo(orientationPrint, []);
  const focus = useMemo(() => new Vector2(), []);
  const ink = useMemo(() => printing(focus), [focus]);
  useEffect(() => () => {
    print.dispose();
    court.printed.dispose();
    court.contact.dispose();
  }, [court, print]);
  const interact = (event: ThreeEvent<MouseEvent>, atModel: boolean) => {
    if (!root.current || event.delta > 7) return;
    event.stopPropagation();
    if (!atModel) return onTour?.();
    const {origin, direction} = event.ray;
    onSelect?.(galleryAt(court.halls, root.current, origin.clone(), direction.clone())?.number);
  };
  return <group ref={root} userData={{museumEntranceFeature: 'orientation-court'}}>
    <Stonework feature="orientation-furniture" geometry={court.joinery} />
    <mesh geometry={court.printed}>
      <meshBasicMaterial {...ink} map={print} vertexColors side={DoubleSide} toneMapped={false} />
    </mesh>
    <mesh geometry={court.contact}>
      <meshBasicMaterial transparent vertexColors depthWrite={false} side={DoubleSide} toneMapped={false} forceSinglePass />
    </mesh>
    <mesh position={[model.center.x, 1.032, model.center.z]}>
      <boxGeometry args={[model.size.width - .2, .327, model.size.depth - .2]} />
      <meshBasicMaterial {...glazing} transparent depthWrite={false} toneMapped={false} />
    </mesh>
    {nearby && <HallLight halls={court.halls} focus={focus} onFocus={onFocusGallery} />}
    {([[model, nearby], [sign, signNearby]] as const).map(([item, active]) =>
      <group key={item.id} position={[item.center.x, 0, item.center.z]} userData={{furnishingId: item.id}}>
        {active && <mesh position={[0, item === model ? .783 : .935, 0]}>
          <boxGeometry args={[item.size.width - .025, .018, item === model ? item.size.depth - .025 : .157]} />
          <meshBasicMaterial color="#ffdfa0" toneMapped={false} />
        </mesh>}
        {active && <mesh onClick={event => interact(event, item === model)} position={[0, item.height / 2, 0]}>
          <boxGeometry args={[item.size.width, item.height, item.size.depth]} />
          <MuseumInteractionMaterial />
        </mesh>}
      </group>)}
  </group>;
}
