import type {Color} from 'three';
import {MUSEUM_RUNTIME_NODES, museumRuntimePointToWorld} from '../../data/museum/museumBuildingRuntime';
import {MUSEUM_ROUTE_INLAY} from '../../data/museum/museumRouteInlay';
import {MUSEUM_VISITOR_MAP_MANIFEST as plan} from '../../data/museum/museumVisitorMap';
import {MUSEUM_ATRIUM as atrium} from '../../data/museum/museumEntranceAtrium';
import {MUSEUM_ORIENTATION_MODEL as model} from '../../data/museum/museumOrientationCourt';
import {galleryLabels} from '../../data/museum/museumMapLabels';
import {MUSEUM_VISITOR_MAP_VIEWBOX as bounds} from '../../data/museum/museumVisitorMapProjection';
import {AtriumSurface, tint, type Point} from './museumAtriumSurface';
import {glyphBlock, northBlock, scaleBlock, type Block} from './museumOrientationPrint';

type Labels = {
  panel(block: Block, dye: number, point: (u: number, v: number) => Point): void;
};

export const floorY = .878;
export const cardY = floorY + .148;
export const cardOffset = .081;
export const cardWidth = .352;
export const cardHeight = .113;
const scale = 1 / 65;
const tau = Math.PI * 2;
// The visitor looking north from the dome faces +Z, with -X to the right.
// Restore the runtime orientation of the north-up printed plan on the table.
const toX = (x: number) => model.center.x + (x + bounds.minX + bounds.width / 2) * scale;
const toZ = (z: number) => model.center.z + (z + bounds.minY + bounds.height / 2) * scale;
const entrance = MUSEUM_RUNTIME_NODES.find(node => node.id === plan.mainEntrance.nodeId)!;
const table = museumRuntimePointToWorld(entrance, model.center);
const entranceCard = {x: toX(table.x), y: 1.118, z: toZ(table.z), width: .489, height: .145};
const auditorium = MUSEUM_RUNTIME_NODES.find(node => node.kind === 'auditorium')!;
const auditoriumCard = {
  x: toX(auditorium.worldTransform.x), y: cardY, z: toZ(auditorium.worldTransform.z),
  width: .415, height: .135,
};
export const unnumberedCards = [entranceCard, auditoriumCard];

type Glazing = {
  glass(cols: number, rows: number, sample: (u: number, v: number) => [Point, Color, number]): void;
};

function cupola(s: AtriumSurface, glazing: Glazing, x: number, z: number) {
  const {radius, peak, spring, soffit, ribs, glazingBars} = atrium;
  const rise = peak - spring, curve = (radius ** 2 + rise ** 2) / (2 * rise);
  const dome = (r: number) => peak - curve + Math.sqrt(curve ** 2 - r ** 2);
  const point = (a: number, r: number, h: number): Point => [
    x + scale * r * Math.cos(a), floorY + h * scale, z + scale * r * Math.sin(a),
  ];
  // A cutaway drum on eight piers carries the same shallow spherical
  // skylight, brass ribs and glazing bars as the roof over the visitor.
  for (let i = 0; i < 8; i++) {
    const [px, , pz] = point(tau * (i + .5) / 8, radius, 0);
    s.box(px, floorY + soffit * scale / 2, pz, .018, soffit * scale, .018, 0xffda9b);
    s.box(px, floorY + soffit * scale - .008, pz, .026, .017, .026, 0xd69e53);
  }
  const courses = [[-.5, soffit, .68], [.86, soffit, .85], [.86, spring - .85, 1.2],
    [.5, spring - .72, .42], [.5, spring - .24, .62], [.86, spring, 1.2], [0, spring, 1.36]];
  s.grid(48, courses.length - 1, 0, (u, v) => {
    const [r, h, light] = courses[Math.round(v * (courses.length - 1))];
    return [point(tau * u, radius + r, h), tint(0xffc270, light * (.8 + .3 * Math.cos(tau * u)))];
  });
  glazing.glass(48, 9, (u, v) => {
    const a = tau * u, r = radius * v;
    const glint = Math.exp(-((v * Math.sin(a) + .28) ** 2 + (v * Math.cos(a) - .47) ** 2) * 22);
    return [point(a, r, dome(r)), tint(0x93cbef, 1.24 - .84 * v + 1.64 * glint), .82 - .15 * v];
  });
  for (let i = 0; i < ribs; i++) {
    const inner = i % 2 ? glazingBars[0] : 1;
    s.grid(1, 8, 0, (u, v) => {
      const r = inner + v * (radius - inner);
      const a = tau * i / ribs + (u - .5) * (i % 2 ? .175 : .31) / r;
      return [point(a, r, dome(r) + .09), tint(0xffcb7b, .5 + u)];
    });
  }
  for (const bar of glazingBars) s.grid(48, 1, 0, (u, v) => {
    const r = bar + (v - .5) * .19;
    return [point(tau * u, r, dome(r) + .07), tint(0xffda92, 1.15 - .7 * v)];
  });
  s.grid(24, 1, 0, (u, v) => [point(tau * u, 1.32 * v, peak + .47 - .39 * v), tint(0xffc55d, 1.5 - .6 * v)]);
}

type Line = [text: string, cx: number, cy: number, width: number, height: number];

// Both sides use the same small glyph atlas, even for the entrance marker.
function plaque(s: AtriumSurface, p: Labels, x: number, y: number, z: number,
  width: number, height: number, enamel: number, lines: Line[]) {
  s.box(x, (y + floorY) / 2, z, .011, y - floorY, .011, 0x856139);
  s.box(x, y, z, width, height, .019, 0xd3ae76);
  for (const direction of [-1, 1]) {
    const label = (text: string, cx: number, cy: number, w: number, h: number) => {
      const cells = [...text.toUpperCase()].map(glyph => {
        const [a, b] = glyphBlock(glyph);
        const width = 'I, '.includes(glyph) ? 15 : 'JFL0123456789'.includes(glyph) ? 25 : 31;
        return {a, b, width};
      });
      const pixels = cells.reduce((sum, cell) => sum + cell.width, 0);
      const unit = Math.min(h / 42, w / pixels);
      let left = cx - unit * pixels / 2;
      for (const {a, b, width} of cells) {
        p.panel([a + (33 - width) / 2, b, width, 42], enamel, (u, v) => [
          x + direction * (left + unit * width * u), y + cy + (.5 - v) * h, z + direction * .012,
        ]);
        left += unit * width;
      }
    };
    p.panel(glyphBlock(' '), enamel, (u, v) => [
      x + direction * (u - .5) * (width - .009), y + (.5 - v) * (height - .009), z + direction * .0105,
    ]);
    for (const line of lines) label(...line);
  }
}

function placard(s: AtriumSurface, p: Labels, n: number, x: number, z: number) {
  const lines = galleryLabels[n - 1];
  plaque(s, p, x, cardY, z, cardWidth, cardHeight, 0x0d2e2d, [
    [String(n).padStart(2, '0'), -.125, 0, .081, .079],
    ...lines.map((line, i): Line => [line, .043, (.5 * (lines.length - 1) - i) * .048,
      .242, lines.length === 1 ? .06 : .048]),
  ]);
}

function entrancePin(s: AtriumSurface, p: Labels) {
  const {x, y, z, width, height} = entranceCard;
  plaque(s, p, x, y, z, width, height, 0x752329, [
    ['GRAND ENTRANCE', 0, .032, .456, .065], ['YOU ARE HERE', .032, -.032, .36, .062],
  ]);
  // An enamel dot on both faces and a brass foot the size of this very table.
  for (const side of [-1, 1]) s.grid(16, 2, 0, (u, v) => {
    const r = .022 * v;
    return [[x - side * .188 + r * Math.cos(tau * u), y - .032 + r * Math.sin(tau * u), z + side * .013],
      v === 1 ? 0xffdc84 : 0xff5d35];
  });
  s.box(x, floorY + .011, z, model.size.width * scale, .022, model.size.depth * scale, 0xf7b850);
}

function auditoriumPin(s: AtriumSurface, p: Labels) {
  const {x, y, z, width, height} = auditoriumCard;
  plaque(s, p, x, y, z, width, height, 0x552731, [
    ['GRAND', 0, .031, .36, .054], ['AUDITORIUM', 0, -.029, .39, .058],
  ]);
  const {position, transitionBounds: {size}} = auditorium.entrances[0];
  const sill = museumRuntimePointToWorld(auditorium, position);
  s.box(toX(sill.x), floorY + .002, toZ(sill.z), size.width * scale, .004, size.depth * scale, 0xffdbab);
}

// A gold compass rose and a measured fifty-metre bar on the south margin.
function cartouche(s: AtriumSurface, p: Labels) {
  const x = model.center.x - 2.05, z = model.center.z - 1.03;
  const point = (a: number, r: number): Point => [x + Math.sin(a) * r, floorY, z + Math.cos(a) * r];
  const gilt = 0xe3ba76, enamel = 0x1a3838;
  s.grid(48, 1, 0, (u, v) => [point(tau * u, .133 + .009 * v), gilt]);
  for (let i = 0; i < 8; i++) {
    const a = tau * i / 8;
    const tip = point(a, i === 0 ? .22 : i % 2 ? .112 : .172);
    const center = point(0, 0);
    s.quad(center, point(a - tau / 16, .052), tip, center, 0xffdd96);
    s.quad(center, point(a + tau / 16, .052), tip, center, 0xb9884a);
  }
  p.panel(northBlock, enamel, (u, v) => [x + (.5 - u) * .081, floorY, z + .317 - v * .09]);
  const bar = model.center.x - .72, width = 50 * scale, step = width / 10;
  const edge = model.center.z - 1.47;
  s.box(bar, floorY, edge, width, .002, .009, gilt);
  for (let i = -5; i <= 5; i++) {
    s.box(bar + i * step, floorY, edge, .009, .002, i % 5 === 0 ? .061 : .03, gilt);
  }
  p.panel(scaleBlock, enamel, (u, v) => [bar + (.5 - u) * width / .8, floorY, edge - .03 - v * .2]);
}

export function buildMiniature(s: AtriumSurface, p: Labels, glazing: Glazing) {
  const halls = [];
  cartouche(s, p);
  for (const node of MUSEUM_RUNTIME_NODES) {
    const entry = node.id === plan.mainEntrance.nodeId;
    const color = entry ? 0x8e5535 : node === auditorium ? 0x85423d : node.kind === 'hall' ? 0x426764 : 0x284b52;
    for (const cell of node.layout.spatialCells) {
      const {minX, maxX, minZ, maxZ} = cell.renderBounds ?? cell.bounds;
      const a = museumRuntimePointToWorld(node, {x: minX, z: minZ});
      const b = museumRuntimePointToWorld(node, {x: maxX, z: maxZ});
      s.box(toX((a.x + b.x) / 2), floorY - .005, toZ((a.z + b.z) / 2),
        Math.abs(a.x - b.x) * scale, .01, Math.abs(a.z - b.z) * scale, color);
    }
    // Every real partition and open doorway survives in the cutaway. Thicken
    // only the exposed wall edges enough to catch light at walking distance.
    for (const wall of node.layout.wallColliders) {
      // The entrance already supplies the shared wall on either side of this door.
      if (node === auditorium && wall.center.x === auditorium.entrances[0].position.x) continue;
      const {x, z} = museumRuntimePointToWorld(node, wall.center);
      const {width, depth} = wall.size;
      const rotated = Math.abs(Math.sin(wall.rotation + node.worldTransform.yaw)) > .5;
      // Cut away the tall auditorium above the doorway to keep the name and
      // floor visible below the glass, which sits 31.75 cm above the model.
      const h = (entry ? atrium.soffit : node === auditorium ? 4 : wall.height) * scale;
      s.box(toX(x), floorY + h / 2, toZ(z), Math.max(.012, scale * (rotated ? depth : width)),
        h, Math.max(.012, scale * (rotated ? width : depth)), entry ? 0xffce88 : 0xf2d9b0);
    }
    if (entry) {
      const dome = museumRuntimePointToWorld(node, {x: atrium.centerX, z: atrium.centerZ});
      cupola(s, glazing, toX(dome.x), toZ(dome.z));
      entrancePin(s, p);
    }
    if (node === auditorium) auditoriumPin(s, p);
    if (node.publicGalleryNumber) {
      const {minX, maxX, minZ, maxZ} = plan.nodes.find(n => n.id === node.id)!.bounds;
      const x = toX((maxX + minX) / 2), z = toZ((maxZ + minZ) / 2);
      const width = (maxX - minX) * scale, depth = (maxZ - minZ) * scale;
      const number = node.publicGalleryNumber;
      placard(s, p, number, x, z + cardOffset);
      halls.push({x, z, width, depth, number});
    }
  }
  // The lit path is sourced directly from the floor inlay, including its bends.
  for (const kind of ['main', 'crosscut'] as const) {
    const main = kind === 'main', band = main ? .024 : .016;
    for (const {from, to} of MUSEUM_ROUTE_INLAY[kind].segments) {
      s.box(toX((from.x + to.x) / 2), floorY + (main ? .004 : .0025), toZ((from.z + to.z) / 2),
        Math.abs(from.x - to.x) * scale + band, .002, Math.abs(from.z - to.z) * scale + band, main ? 0xffc557 : 0x86d6db);
    }
  }
  // Closed reserves stay empty, as on the full visitor plan.
  for (const {bounds: b} of plan.reserves) {
    const x = toX((b.minX + b.maxX) / 2), z = toZ((b.minZ + b.maxZ) / 2);
    s.box(x, floorY - .008, z, (b.maxX - b.minX) * scale, .007, (b.maxZ - b.minZ) * scale, 0x35494a);
  }
  return halls;
}
