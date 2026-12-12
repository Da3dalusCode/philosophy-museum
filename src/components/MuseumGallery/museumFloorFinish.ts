import {useEffect, useMemo} from 'react';
import {CanvasTexture, SRGBColorSpace, Vector2, Vector4, type MeshBasicMaterial} from 'three';
import type {MuseumHallDefinition, MuseumLightingDefinition, MuseumSpatialCell, MuseumWallDefinition} from '../../data/museum/museumWorldTypes';
import {museumSupplementalLightingParts, museumSupplementalLightingProfile} from '../../data/museum/museumSupplementalLightingGeometry';
import {MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE} from '../../data/museum/museumCoherentPilot';
import {MUSEUM_FLOOR_REFLECTION_SPEC} from '../../data/museum/museumSurfacePilot';
import {resolveMuseumWallRenderGeometry} from '../../data/museum/museumWallGeometry';
import {MUSEUM_GRAND_ENTRANCE_PILASTER_SYSTEM, MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION} from '../../data/museum/museumGrandEntranceFurnishings';
import {MUSEUM_ATRIUM} from '../../data/museum/museumEntranceAtrium';
import {museumCollectionStudy} from './gallery02LampStudy';

// Four soft, low-frequency elevations packed in quadrants, one for each side
// of the room. We only need the broad contrast of the wall and installation,
// never a copy of the artwork. Empty stretches (e.g. doors) stay dark.
function roomReflections(cell: MuseumSpatialCell, walls: readonly MuseumWallDefinition[],
  contacts: readonly FloorContact[], entrance: boolean, atrium: boolean) {
  const b = cell.renderBounds ?? cell.bounds;
  const top = atrium ? MUSEUM_ATRIUM.soffit : cell.ceilingHeight;
  const canvas = document.createElement('canvas');
  const {width, height} = MUSEUM_FLOOR_REFLECTION_SPEC;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#373636';
  ctx.fillRect(0, 0, width, height);
  for (const facingX of [false, true]) for (const positive of [false, true]) {
    const side = facingX ? positive ? b.maxX : b.minX : positive ? b.maxZ : b.minZ;
    const start = facingX ? b.minZ : b.minX;
    const span = (facingX ? b.maxZ : b.maxX) - start;
    ctx.save();
    ctx.translate(positive ? width / 2 : 0, facingX ? height / 2 : height);
    ctx.scale(width / (2 * span), -height / (2 * top));
    ctx.beginPath();
    ctx.rect(0, 0, span, top);
    ctx.clip();
    ctx.translate(-start, 0);
    let limestone: CanvasGradient | undefined;
    if (atrium) {
      limestone = ctx.createLinearGradient(0, 0, 0, top);
      limestone.addColorStop(0, '#978673');
      limestone.addColorStop(.36, '#d3c4af');
      limestone.addColorStop(.81, '#dbcbb6');
      limestone.addColorStop(1, '#fff0cd');
      ctx.fillStyle = limestone;
      // Include the shared wall strips owned by Gallery 01 as well.
      ctx.fillRect(start, 0, span, top);
    }
    for (const wall of walls) {
      const {center, size} = resolveMuseumWallRenderGeometry(wall);
      const c = Math.abs(Math.cos(wall.rotation)), s = Math.abs(Math.sin(wall.rotation));
      const w = c * size.width + s * size.depth, d = c * size.depth + s * size.width;
      if (Math.abs((facingX ? center.x : center.z) - side) > .65 || (facingX ? d < w : w < d)) continue;
      const length = facingX ? d : w;
      ctx.fillStyle = limestone ?? '#bcb3a5';
      ctx.fillRect((facingX ? center.z : center.x) - length / 2, wall.bottom ?? 0, length, wall.height);
    }
    for (const p of contacts) {
      if (Math.abs((facingX ? p.x : p.z) - side) > 1.6 || p.width < .6) continue;
      const u = facingX ? p.z : p.x;
      ctx.fillStyle = '#ecd29e';
      ctx.fillRect(u - p.width * .56, .2, p.width * 1.12, 3.2);
      ctx.fillStyle = '#625444';
      ctx.fillRect(u - p.width * .43, .4, p.width * .86, 2.6);
    }
    if (atrium && facingX && !positive) {
      ctx.fillStyle = '#403932';
      ctx.fillRect(MUSEUM_ATRIUM.galleryZ-2,0,4,3.2);
      const welcome = MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION.centerlineZ;
      ctx.fillStyle = '#5c3928';
      ctx.fillRect(welcome - 4.6, .1, 9.2, 7.5);
      ctx.fillStyle = '#ccab7a';
      ctx.fillRect(welcome - 2.7, 2.55, 5.4, 1);
      ctx.fillStyle = '#402b20';
      ctx.fillRect(MUSEUM_ATRIUM.auditoriumZ - 2, 0, 4, 3.4);
    }
    if (entrance) for (const p of MUSEUM_GRAND_ENTRANCE_PILASTER_SYSTEM.placements) {
      if (Math.abs((facingX ? p.x : p.z) - side) > 1.2) continue;
      const u = facingX ? p.z : p.x;
      ctx.fillStyle = atrium ? '#90806b' : '#64533a';
      ctx.fillRect(u - .7, 0, 1.4, atrium ? top - .5 : 5.7);
      if (atrium) {
        ctx.fillStyle = '#ead8bc';
        ctx.fillRect(u - .4, .5, .8, top - 1.3);
      }
    }
    ctx.restore();
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.name = 'coherent-floor:' + cell.id + ':reflection';
  return map;
}

// Intersect the reflected view with both ends of the circular drum. The
// well hides the far edge of the glass at a grazing angle. Resolve the large
// divisions only, as a honed finish scatters the finer details of the roof.
const atriumReflection = `
  vec3 roof = vec3(.010, .007, .005);
  if (wall < 1.) {
    vec2 slope = vRay / max(cameraPosition.y, .1);
    vec2 ceiling = vFloor + slope * museumHeight;
    vec2 mouth = ceiling - museumDome.xy;
    vec2 drum = mouth + slope * (museumDome.w - museumHeight);
    float radius = museumDome.z;
    float blur = .74 + .42 * distanceXZ;
    float edge = max(length(mouth), length(drum)) - radius;
    float aperture = 1. - smoothstep(-blur, blur, edge);
    vec2 grid = abs(mod(ceiling + 2., 4.) - 2.);
    float outsideWell = smoothstep(11.3, 12.7, max(abs(mouth.x), abs(mouth.y)));
    float coffers = mix(.72, 1. - smoothstep(.02, .95, min(grid.x, grid.y)), outsideWell);
    vec2 margin = museumRoom - abs(ceiling);
    float cove = 1. - smoothstep(.0, 1.8, abs(min(margin.x, margin.y) - .7));
    float ring = 1. - smoothstep(.0, blur + .5, abs(length(mouth) - 11.25));
    roof += vec3(.012, .011, .009) * coffers + vec3(.043, .032, .019) * (cove + .8 * ring);
    if (aperture > 0.) {
      // Upper intersection of this ray with the spherical cap.
      float rise = museumPeak - museumDome.w;
      float centerDepth = .5 * (radius * radius / rise - rise);
      float a = 1. + dot(slope, slope);
      float b = centerDepth + dot(slope, drum);
      float c = dot(drum, drum) - radius * radius;
      vec2 pane = drum + slope * (sqrt(max(0., b*b - a*c)) - b) / a;
      float r = length(pane);
      vec2 n = pane / max(.01, r);
      float divisions = abs(4. * n.x * n.y * (n.x*n.x - n.y*n.y));
      float ribs = (1. - smoothstep(.0, .55, divisions)) * smoothstep(1., 6., r);
      float sky = 1. - .16 * ribs + .13 * (pane.y - pane.x) / radius;
      roof = mix(roof, vec3(.129, .136, .143) * sky, aperture);
    }
  }
  vec3 bounce = mix(roof, room * (.038 + .063 * grazing), wall);
  outgoingLight = outgoingLight * vec3(1.98, 2.02, 2.06) + stone * bounce;
`;

// Box projection keeps the soft reflection attached to the architecture as
// the visitor moves. The specularMap slot lets Three own the sampler and
// lets render preparation clone the descriptor without retaining its pixels.
function stoneResponse(cell: MuseumSpatialCell, lighting?: MuseumLightingDefinition, entrance = false, origin?: MuseumSpatialCell['bounds'], atrium = false) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const x = (bounds.minX + bounds.maxX) / 2, z = (bounds.minZ + bounds.maxZ) / 2;
  const half = new Vector2(bounds.maxX - x, bounds.maxZ - z);
  const panels = atrium ? [] : entrance
    ? [-12, 0, 12].flatMap(cx => [-13, 12].map(cz => new Vector4(cx - x, cz - z, 4.36, 9.86)))
    : (lighting?.ambientDiffusers ?? [])
      .filter(light => light.spatialCellId === cell.id)
      .map(light => new Vector4(light.center.x - x, light.center.z - z, light.size.width / 2, light.size.depth / 2));
  const height = atrium ? MUSEUM_ATRIUM.soffit : entrance ? 5.675 : Math.max(cell.ceilingHeight, ...(lighting?.ambientDiffusers ?? []).map(light => light.center.y));
  const key = atrium ? 'museum-honed-atrium-1' : 'museum-honed-floor-2-' + panels.length;
  const onBeforeCompile: MeshBasicMaterial['onBeforeCompile'] = shader => {
    if (atrium) {
      const {centerX, centerZ, radius, spring, peak} = MUSEUM_ATRIUM;
      shader.uniforms.museumDome = {value: new Vector4(centerX - x, centerZ - z, radius, spring)};
      shader.uniforms.museumPeak = {value: peak};
    }
    if (panels.length) shader.uniforms.museumPanels = {value: panels};
    shader.uniforms.museumRoom = {value: half};
    shader.uniforms.museumHeight = {value: height};
    shader.uniforms.museumFloorOffset = {value: origin ? new Vector2(
      (origin.minX + origin.maxX) / 2 - x, (origin.minZ + origin.maxZ) / 2 - z,
    ) : new Vector2()};
    const varyings = 'varying vec2 vFloor; varying vec2 vRay;\n';
    shader.vertexShader = varyings + 'uniform vec2 museumFloorOffset;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vec3 eye = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz);
      vFloor = position.xz + museumFloorOffset;
      vRay = position.xz - eye.xz;
    `);
    const panelUniform = atrium ? 'uniform vec4 museumDome; uniform float museumPeak;\n'
      : panels.length ? 'uniform vec4 museumPanels[' + panels.length + '];\n' : '';
    shader.fragmentShader = varyings + panelUniform + 'uniform vec2 museumRoom; uniform float museumHeight;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <specularmap_fragment>', '')
      .replace('#include <opaque_fragment>', `
      float distanceXZ = length(vRay);
      vec2 toEdge = museumRoom - sign(vRay) * vFloor;
      vec2 times = toEdge / max(abs(vRay), vec2(0.0001));
      float t = min(times.x, times.y);
      float wallY = t * max(cameraPosition.y, 0.1);
      vec2 hit = (vFloor + t * vRay) / museumRoom;
      vec2 tile = times.x < times.y ? vec2(step(0.,vRay.x),1.) : vec2(step(0.,vRay.y),0.);
      vec2 coord = vec2((times.x < times.y ? hit.y : hit.x) * .5 + .5, wallY / museumHeight);
      vec2 uvWall = .5 * (tile + clamp(coord, vec2(.035, .07), vec2(.965, .93)));
      float grazing = smoothstep(.6, 12., distanceXZ);
      vec3 room = textureLod(specularMap, uvWall, 1.25 + .75 * grazing).rgb;
      float wall = 1.0 - smoothstep(museumHeight * .7, museumHeight * 1.21, wallY);
      float sheen = 0.;
      ${panels.length ? `
      vec2 reflected = vFloor + vRay * museumHeight / max(cameraPosition.y, .1);
      float blur = .48 + .28 * distanceXZ;
      for (int i = 0; i < ${panels.length}; ++i) {
        vec4 panel = museumPanels[i];
        vec2 delta = abs(reflected - panel.xy);
        vec2 weight = 1.0 - smoothstep(max(vec2(0.), panel.zw - blur), panel.zw + blur, delta);
        sheen += weight.x * weight.y;
      }` : ''}
      // Floor irradiance is separate in the galleries and pre-composited in
      // the Entrance and first room. Damp the response in grout and contact.
      float stone = smoothstep(.004, .028, outgoingLight.g);
      ${atrium ? atriumReflection : `
      vec3 roof = vec3(.006, .0055, .005) + min(1.,sheen) * vec3(.054,.047,.036);
      vec3 bounce = mix(roof, room * (.045 + .067 * grazing), wall);
      outgoingLight = outgoingLight * vec3(1.33, 1.36, 1.4) + stone * bounce;`}
      #include <opaque_fragment>
    `);
  };
  return {onBeforeCompile, customProgramCacheKey: () => key};
}

export function useMuseumStoneFinish(cell: MuseumSpatialCell, walls: readonly MuseumWallDefinition[],
  lighting?: MuseumLightingDefinition, contacts?: readonly FloorContact[], entrance = false, enabled = true,
  reflectionBounds?: MuseumSpatialCell['bounds']) {
  // Where the aisle cuts a room into cells, reflect the actual perimeter.
  // The individual slabs still own exactly the same small texture budgets.
  const room = useMemo(() => reflectionBounds ? {...cell, renderBounds: reflectionBounds} : cell, [cell, reflectionBounds]);
  const atrium = entrance && museumCollectionStudy();
  const map = useMemo(() => enabled ? roomReflections(room, walls, contacts ?? [], entrance, atrium) : null,
    [room, walls, contacts, entrance, enabled, atrium]);
  useEffect(() => () => map?.dispose(), [map]);
  return useMemo(() => map ? {specularMap: map, ...stoneResponse(room, lighting, entrance, cell.renderBounds ?? cell.bounds, atrium)} : {},
    [map, room, cell, lighting, entrance, atrium]);
}

export type FloorContact = {x: number; z: number; width: number; depth: number; angle: number};

/** Footprints of the actual ground-level solids in hall coordinates. Do not
 * use encounter zones or label bounds, which would shade empty walking space. */
export function museumFloorContacts({id, layout}: MuseumHallDefinition) {
  const contacts: FloorContact[] = [];
  const add = (origin: {x: number; z: number}, angle: number, x: number, z: number, width: number, depth: number, scale = 1) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    contacts.push({
      x: origin.x + (x * c + z * s) * scale, z: origin.z + (z * c - x * s) * scale,
      width: width * scale, depth: depth * scale, angle,
    });
  };
  for (const exhibit of layout.exhibits) {
    const base = exhibit.scene.objectBounds.find(volume => volume.id.endsWith('-plinth'));
    if (base) add(exhibit.position, exhibit.rotationY, base.center.x, base.center.z, base.size.width, base.size.depth);
  }
  for (const exhibit of layout.supplementalExhibits ?? []) {
    const profile = museumSupplementalLightingProfile(id, exhibit.id);
    if (!profile) continue;
    const base = museumSupplementalLightingParts(exhibit, profile).find(part => part.kind === 'plinth');
    if (base) add(exhibit.position, exhibit.rotationY, base.position[0], base.position[2], base.size[0], base.size[2],
      profile === 'forum' ? MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE : 1);
  }
  for (const bench of layout.furnishings.filter(item => item.kind === 'bench')) {
    for (const sign of [-1, 1]) add(bench.center, bench.rotation, sign * bench.size.width * .34, 0, .14, bench.size.depth * .72);
  }
  return contacts;
}

export function drawMuseumFloorContacts(ctx: CanvasRenderingContext2D, cell: MuseumSpatialCell, contacts: readonly FloorContact[]) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const sx = ctx.canvas.width / (bounds.maxX - bounds.minX);
  const sz = ctx.canvas.height / (bounds.maxZ - bounds.minZ);
  for (const {x, z, angle, width, depth} of contacts) {
    const radius = Math.hypot(width, depth) / 2 + .48;
    if (x + radius < bounds.minX || x - radius > bounds.maxX || z + radius < bounds.minZ || z - radius > bounds.maxZ) continue;
    ctx.save();
    ctx.scale(sx, sz);
    ctx.translate(x - bounds.minX, z - bounds.minZ);
    ctx.rotate(-angle);
    // Soft occlusion around the foot, tightest where the stone touches stone.
    for (let i = 10; i >= 0; i--) {
      const d = .035 + .44 * (i / 10) ** 2;
      ctx.fillStyle = 'rgba(8,6,4,.069)';
      ctx.fillRect(-width / 2 - d, -depth / 2 - d, width + 2 * d, depth + 2 * d);
    }
    ctx.restore();
  }
}
