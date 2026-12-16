import {useEffect, useLayoutEffect, useMemo} from 'react';
import {BoxGeometry, CanvasTexture, Color, MathUtils, RepeatWrapping, SRGBColorSpace, type MeshBasicMaterial} from 'three';
import type {MuseumLightingDefinition, MuseumSpatialCell, MuseumWallDefinition, MuseumWorldTransform} from '../../data/museum/museumWorldTypes';
import {
  MUSEUM_COHERENT_FLOOR_ALBEDO_SPEC,
  MUSEUM_COHERENT_FLOOR_TILE_METERS,
  MUSEUM_ORIGINAL_FIRST_ROOM_ID,
  museumCoherentFloorTextureSpec,
} from '../../data/museum/museumSurfacePilot';
import {addMuseumStoneGrain} from './museumMineralSurface';
import {museumDisplayBounce, gallery02Focused, museumCollectionStudy} from './gallery02LampStudy';
import {
  drawMuseumFloorContacts, forumThreshold, forumThresholdLight, isForumFloor,
  MUSEUM_PASSAGE_LIGHT, useMuseumStoneFinish, type FloorContact,
} from './museumFloorFinish';
import {MuseumPilotFloorMaterial} from './MuseumPilotSurfaceMaterial';

type FloorProps = {
  cell: MuseumSpatialCell;
  contacts?: readonly FloorContact[];
  reflectionBounds?: MuseumSpatialCell['bounds'];
  walls: readonly MuseumWallDefinition[];
  lighting?: MuseumLightingDefinition;
  color: string;
  worldTransform: MuseumWorldTransform;
};

const canvas = (width: number, height: number) => {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  return {image, context: image.getContext('2d')!};
};

function makeStoneTile() {
  const {width, height} = MUSEUM_COHERENT_FLOOR_ALBEDO_SPEC;
  const {image, context} = canvas(width, height);
  const pixelsPerMeter = width / MUSEUM_COHERENT_FLOOR_TILE_METERS;
  const slabPixels = pixelsPerMeter * 2;
  for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) {
    const value = 224 + ((Math.imul(x + 43, 17) ^ Math.imul(z + 61, 31)) & 15);
    context.fillStyle = `rgb(${value},${value},${value})`;
    context.fillRect(x * slabPixels, z * slabPixels, slabPixels, slabPixels);
  }
  // Draw every joint once. Both half-joints at the repeating tile edges meet
  // at exactly the same width as an internal joint, without a dark tile seam.
  context.strokeStyle = 'rgba(40,35,29,.32)';
  context.lineWidth = .02 * pixelsPerMeter;
  context.beginPath();
  for (let edge = 0; edge <= 4; edge++) {
    context.moveTo(edge * slabPixels, 0);
    context.lineTo(edge * slabPixels, height);
    context.moveTo(0, edge * slabPixels);
    context.lineTo(width, edge * slabPixels);
  }
  context.stroke();
  addMuseumStoneGrain(context, MUSEUM_COHERENT_FLOOR_TILE_METERS, MUSEUM_COHERENT_FLOOR_TILE_METERS);
  const texture = new CanvasTexture(image);
  texture.name = 'coherent-floor:shared-honed-stone';
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 2;
  return texture;
}

type SharedStone = {texture: CanvasTexture; references: number};
let sharedStone: SharedStone | null = null;

function useSharedStoneTile() {
  // One owner, no per-material clones. Reference counts change on commit,
  // never during React's speculative/StrictMode renders.
  const owner = useMemo(() => sharedStone ?? (sharedStone = {texture: makeStoneTile(), references: 0}), []);
  useLayoutEffect(() => {
    owner.references++;
    return () => {
      owner.references--;
      // A same-commit remount can retain the resource before disposal. Once
      // the last Museum floor leaves, release both GPU and canvas ownership.
      queueMicrotask(() => {
        if (owner.references === 0 && sharedStone === owner) {
          owner.texture.dispose();
          sharedStone = null;
        }
      });
    };
  }, [owner]);
  return owner.texture;
}

function floorField(lighting: MuseumLightingDefinition) {
  const bounce = museumDisplayBounce(lighting);
  const hub = lighting.prototypeId === 'gallery-02-option-a' || lighting.roomPlans?.[0]?.profile === 'hub';
  return (x: number, z: number) => {
    const doorway = hub ? Math.max(0, 1 - ((14 - Math.abs(x)) ** 2 + z * z) / 22)
      : Math.max(0, 1 - x * x / 20) * .65;
    return Math.min(1, bounce(x, 0, z) * 9 + .23 * doorway);
  };
}

type FloorPool = [x: number, z: number, radiusX: number, radiusZ: number, strength: number];
function galleryPools(cell: MuseumSpatialCell, lighting?: MuseumLightingDefinition) {
  const pools: FloorPool[] = [];
  for (const {center, size} of lighting?.ambientDiffusers ?? []) {
    pools.push([center.x, center.z, size.width / 2 + center.y * .7, size.depth / 2 + center.y * .7, .55]);
  }
  if (museumCollectionStudy() && isForumFloor(cell)) {
    for (const side of [-1, 1]) pools.push([0, side * 14, 6.2, 5.5, .52]);
  }
  return pools;
}

/** Shared world-space UVs for detailed floors, circulation and distant rooms. */
export function createMuseumCoherentFloorGeometry(cell: MuseumSpatialCell, worldTransform: MuseumWorldTransform,
  thickness = .22, lit = false, distantLighting?: MuseumLightingDefinition) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const width = bounds.maxX - bounds.minX, depth = bounds.maxZ - bounds.minZ;
  const centerX = (bounds.minX + bounds.maxX) / 2, centerZ = (bounds.minZ + bounds.maxZ) / 2;
  const pitch = distantLighting ? 1.75 : 1;
  const geometry = lit || distantLighting
    ? new BoxGeometry(width, thickness, depth, Math.ceil(width / pitch), 1, Math.ceil(depth / pitch))
    : new BoxGeometry(width, thickness, depth);
  const uv = geometry.attributes.uv;
  const uv1 = uv.clone();
  const positions = geometry.attributes.position;
  const cosine = Math.cos(worldTransform.yaw), sine = Math.sin(worldTransform.yaw);
  for (let i = 0; i < positions.count; i++) {
    const x = centerX + positions.getX(i), z = centerZ + positions.getZ(i);
    const worldX = worldTransform.x + cosine * x + sine * z;
    const worldZ = worldTransform.z - sine * x + cosine * z;
    uv.setXY(i, worldX / MUSEUM_COHERENT_FLOOR_TILE_METERS, -worldZ / MUSEUM_COHERENT_FLOOR_TILE_METERS);
    uv1.setXY(i, (x - bounds.minX) / width, 1 - (z - bounds.minZ) / depth);
  }
  if (distantLighting) {
    // Match the large-scale shape and color of the full light field without
    // building floor canvases or reflection maps outside the resident set.
    const field = floorField(distantLighting), pools = galleryPools(cell, distantLighting);
    const colors = positions.clone(), multiplier = new Color();
    const forum = isForumFloor(cell);
    for (let i = 0; i < positions.count; i++) {
      if (geometry.attributes.normal.getY(i) < .5) {
        colors.setXYZ(i, .48, .46, .43);
        continue;
      }
      const x = centerX + positions.getX(i), z = centerZ + positions.getZ(i);
      const level = field(x, z);
      let r = 130 + level * 91, g = 127 + level * 79, b = 121 + level * 66;
      for (const [cx, cz, rx, rz, strength] of pools) {
        const t = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (t >= 1) continue;
        const alpha = strength * (t < .5 ? 1 - .9 * t : 1.1 * (1 - t));
        const center = Math.max(0, 1 - 2 * t);
        r += alpha * (218 + 27 * center - r);
        g += alpha * (200 + 22 * center - g);
        b += alpha * (169 + 13 * center - b);
      }
      multiplier.setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
      // The honed finish adds a soft, low-frequency reflection in the distance.
      multiplier.setRGB(multiplier.r * 1.33 + .12, multiplier.g * 1.36 + .11, multiplier.b * 1.4 + .10);
      if (forum) {
        const {end, halfWidth, fade} = forumThreshold;
        const edge = 1 - MathUtils.smoothstep(end - Math.abs(z), 0, fade);
        const opening = 1 - MathUtils.smoothstep(Math.abs(x), halfWidth, halfWidth + 1);
        multiplier.lerp(forumThresholdLight, edge * opening);
      }
      colors.setXYZ(i, multiplier.r, multiplier.g, multiplier.b);
    }
    geometry.setAttribute('color', colors);
  } else if (lit) {
    // Soft daylight under each lantern, interpolated on a one-metre grid.
    // Return to the common floor exposure at every cell boundary.
    const colors = positions.clone();
    const alongX = cell.guidanceAxis === 'x';
    const bays = Math.max(1, Math.round((alongX ? width : depth) / 6));
    for (let i = 0; i < positions.count; i++) {
      const u = positions.getX(i) / width, v = positions.getZ(i) / depth;
      const cross = Math.cos(Math.PI * (alongX ? v : u));
      const run = Math.sin(Math.PI * bays * (.5 + (alongX ? u : v)));
      const pool = cross ** 2 * run ** 2;
      colors.setXYZ(i, 1 + 1.12*pool, 1 + .97*pool, 1 + .78*pool);
    }
    geometry.setAttribute('color', colors);
  }
  geometry.setAttribute('uv1', uv1);
  return geometry;
}

// The last room's sunrise is centred on the end of the brass line. Continue
// its gold ripples in the existing stone, without a reflection texture/pass.
const sunriseFloor = {
  customProgramCacheKey: () => 'museum-sunrise-floor',
  onBeforeCompile(shader: Parameters<MeshBasicMaterial['onBeforeCompile']>[0]) {
    const vary = 'varying vec2 vLake;\n';
    shader.vertexShader = vary + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vLake = vec2(5.82 - position.x, position.z);
    `);
    shader.fragmentShader = vary + shader.fragmentShader.replace('#include <opaque_fragment>', `
      float r = length(vLake);
      float penumbra = 1. / (1. + .07 * r * r + .52 * vLake.y * vLake.y);
      float ring = min(abs(r - 3.4), min(abs(r - 3.54), abs(r - 6.8)));
      float aa = max(.001, fwidth(r) * .6);
      float gilding = (1. - smoothstep(.018 - aa, .018 + aa, ring)) * min(1., .025 / aa);
      outgoingLight += vec3(.59, .232, .058) * penumbra * (.32 + 12. * outgoingLight.r);
      outgoingLight = mix(outgoingLight, vec3(.46, .242, .068), .66 * gilding);
      #include <opaque_fragment>
    `);
  },
};

/** Continuous stone detail without a separate light/contact map per corridor. */
export function MuseumCoherentCirculationFloor({cell, color, worldTransform, lit = false, lighting, sunrise}: Pick<FloorProps, 'cell' | 'color' | 'worldTransform' | 'lighting'> & {lit?: boolean; sunrise?: boolean}) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const map = useSharedStoneTile();
  const geometry = useMemo(() => createMuseumCoherentFloorGeometry(cell, worldTransform, .2, lit, lighting), [cell, worldTransform, lit, lighting]);
  // Match the base field of the detailed floor. Per-gallery contact/light maps
  // remain residency-bound; connecting cells share only this existing tile.
  const baseColor = useMemo(() => new Color(color).multiply(MUSEUM_PASSAGE_LIGHT), [color]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={[(bounds.minX + bounds.maxX) / 2, -.1, (bounds.minZ + bounds.maxZ) / 2]} geometry={geometry} receiveShadow>
    <meshBasicMaterial {...(sunrise && sunriseFloor)} vertexColors={lit || Boolean(lighting)} color={lighting ? color : baseColor} map={map} toneMapped={false}/>
  </mesh>;
}

function makeLightMap(cell: MuseumSpatialCell, walls: readonly MuseumWallDefinition[], lighting?: MuseumLightingDefinition, contacts?: readonly FloorContact[]) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const width = bounds.maxX - bounds.minX, depth = bounds.maxZ - bounds.minZ;
  const spec = museumCoherentFloorTextureSpec(cell);
  const {image, context: ctx} = canvas(spec.width, spec.height);
  const sx = spec.width / width, sz = spec.height / depth;
  // Match the recovered room's exposure; brightening the base field caused
  // the first proof's conspicuous tone step at the Room 1 doorway.
  ctx.fillStyle = '#99958d';
  ctx.fillRect(0, 0, spec.width, spec.height);
  if (lighting && (museumCollectionStudy() || (lighting.prototypeId === 'gallery-02-option-a' && gallery02Focused()))) {
    // Sample a low-frequency field once per mounted cell. The same room
    // coordinates on both sides of an aisle prevent seams between cells.
    const sample = floorField(lighting);
    const n = 64, tile = canvas(n, n);
    const field = tile.context.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = bounds.minX + (i + .5) / n * width;
      const z = bounds.minZ + (j + .5) / n * depth;
      const level = sample(x, z);
      const index = (j * n + i) * 4;
      field.data[index] = 130 + level * 91;
      field.data[index + 1] = 127 + level * 79;
      field.data[index + 2] = 121 + level * 66;
      field.data[index + 3] = 255;
    }
    tile.context.putImageData(field, 0, 0);
    ctx.drawImage(tile.image, 0, 0, spec.width, spec.height);
  }
  const pool = (x: number, z: number, rx: number, rz: number, strength: number) => {
    ctx.save();
    ctx.translate((x - bounds.minX) * sx, (z - bounds.minZ) * sz);
    ctx.scale(rx * sx, rz * sz);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(245,222,182,${strength})`);
    gradient.addColorStop(.5, `rgba(218,200,169,${strength * .55})`);
    gradient.addColorStop(1, 'rgba(218,200,169,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  // Identical hall-local fields are sampled by every cell, independent of
  // cell center or shape. These are soft design hints, not calibrated GI.
  for (const params of galleryPools(cell, lighting)) pool(...params);
  for (const source of lighting?.circulationDownlights ?? []) {
    const radius = source.position.y * .8;
    pool(source.position.x, source.position.z, radius, radius, .4);
  }
  for (const source of lighting?.passageIlluminators ?? []) {
    pool(source.position.x, source.position.z,
      (source.size?.width ?? 0) / 2 + source.position.y * .7,
      (source.size?.depth ?? 0) / 2 + source.position.y * .7, .35);
  }
  if (cell.id === 'med-being-change-plurality') {
    // The approved reference deliberately fades to this color at z=14.
    // Continue that exact edge, then feather into Room 2 over three metres.
    // This corrects the new room only; the approved texture is untouched.
    const fade = ctx.createLinearGradient(0, spec.height * (1 - 3 / depth), 0, spec.height);
    fade.addColorStop(0, 'rgba(145,138,121,0)');
    fade.addColorStop(1, '#918a79');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, spec.width, spec.height);
  }
  for (const wall of walls) {
    if ((wall.bottom ?? 0) > 0) continue;
    const center = wall.renderCenter ?? wall.center, size = wall.renderSize ?? wall.size;
    ctx.save();
    ctx.scale(sx, sz);
    ctx.translate(center.x - bounds.minX, center.z - bounds.minZ);
    ctx.rotate(-wall.rotation);
    for (let step = 10; step >= 0; step--) {
      const spread = step * .055;
      ctx.fillStyle = 'rgba(22,18,13,.035)';
      ctx.fillRect(-size.width / 2 - spread, -size.depth / 2 - spread, size.width + spread * 2, size.depth + spread * 2);
    }
    ctx.restore();
  }
  if (contacts) drawMuseumFloorContacts(ctx, cell, contacts);
  // Let the GPU decode the sRGB light field at sampling time. This avoids
  // a blocking canvas readback and a full JS pixel conversion on entry.
  const texture = new CanvasTexture(image);
  texture.name = `coherent-floor:${cell.id}:light-contact`;
  texture.colorSpace = SRGBColorSpace;
  texture.channel = 1;
  texture.anisotropy = 2;
  return texture;
}

function SharedStoneFloor({cell, walls, lighting, color, worldTransform, contacts, reflectionBounds}: FloorProps) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const map = useSharedStoneTile();
  const geometry = useMemo(() => createMuseumCoherentFloorGeometry(cell, worldTransform), [cell, worldTransform]);
  const lightMap = useMemo(() => makeLightMap(cell, walls, lighting, contacts), [cell, walls, lighting, contacts]);
  const finish = useMuseumStoneFinish(cell, walls, lighting, contacts, false, true, reflectionBounds);
  useEffect(() => () => {geometry.dispose(); lightMap.dispose();}, [geometry, lightMap]);
  return <mesh position={[(bounds.minX + bounds.maxX) / 2, -.11, (bounds.minZ + bounds.maxZ) / 2]} geometry={geometry} receiveShadow>
    {/* Three r184's Basic lightmap shader applies RECIPROCAL_PI. Undo that
        unit factor so the stored diffuse multiplier preserves floor exposure. */}
    <meshBasicMaterial {...finish} color={color} map={map} lightMap={lightMap} lightMapIntensity={Math.PI} toneMapped={false}/>
  </mesh>;
}

/** Opt-in complete floor; recovered Room 1 retains its exact original path. */
export function MuseumCoherentFloor(props: FloorProps) {
  const {cell, walls, color} = props;
  if (cell.id !== MUSEUM_ORIGINAL_FIRST_ROOM_ID) return <SharedStoneFloor {...props}/>;
  const bounds = cell.renderBounds ?? cell.bounds;
  return <mesh position={[(bounds.minX + bounds.maxX) / 2, -.11, (bounds.minZ + bounds.maxZ) / 2]} receiveShadow>
    <boxGeometry args={[bounds.maxX - bounds.minX, .22, bounds.maxZ - bounds.minZ]}/>
    <MuseumPilotFloorMaterial cell={cell} walls={walls} color={color} lighting={props.lighting} contacts={props.contacts}/>
  </mesh>;
}
