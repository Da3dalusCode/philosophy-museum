import type {
  MuseumAmbientDiffuserDefinition,
  MuseumHallDefinition,
  MuseumLightingFixtureDefinition,
  MuseumSpatialCell,
} from './museumWorldTypes';

export type MuseumCollectionRail = {x: number; y: number; z: number; length: number; alongX: boolean};
export type MuseumCollectionTrackPlan = {
  rails: MuseumCollectionRail[];
  fixtures: MuseumLightingFixtureDefinition[];
  laylights: MuseumAmbientDiffuserDefinition[];
  ambientDiffusers: MuseumAmbientDiffuserDefinition[];
  circulationDownlights: [];
  passageIlluminators: [];
};

type Hall = Pick<MuseumHallDefinition, 'layout'>;
const bounds = (cell: MuseumSpatialCell) => cell.renderBounds ?? cell.bounds;
const signs = [-1, 1];
// Butt the ceiling plates against one another. Running the full side rails
// through the returns would leave two coincident metal faces at every corner.
const railWidth = .089;

function loop(rails: MuseumCollectionRail[], x: number, y: number, z: number, rx: number, rz: number) {
  for (const side of signs) rails.push(
    {x, y, z: z + side * rz, alongX: true, length: 2 * rx + railWidth},
    {x: x + side * rx, y, z, alongX: false, length: 2 * rz - railWidth},
  );
}

/** Optional ceiling installation for the twelve rollout halls with recessed
 * lighting. The rendering and baking paths consume the same poses. The
 * canonical hall, fixture ordering, target and source membership stay intact. */
export function museumCollectionTrackPlan({layout}: Hall): MuseumCollectionTrackPlan {
  const {lighting, spatialCells: cells, wallColliders} = layout;
  const rails: MuseumCollectionRail[] = [];
  const fixtures = (lighting.fixtures ?? []).map((fixture): MuseumLightingFixtureDefinition => ({
    ...fixture, kind: 'track-head', lightingRole: 'track-head', prototypeRole: undefined,
    mountPosition: {...fixture.mountPosition},
  }));
  const result: MuseumCollectionTrackPlan = {
    rails, fixtures, laylights: [], ambientDiffusers: [], circulationDownlights: [], passageIlluminators: [],
  };
  if (lighting.roomPlans?.[0]?.profile !== 'hub') {
    // Two- and five-room enfilades. A single centered loop replaces the
    // scattered gimbals. Retain each head's position along its display wall.
    for (const cell of cells) {
      const {minX, maxX, minZ, maxZ} = bounds(cell);
      const x = (minX + maxX) / 2, z = (minZ + maxZ) / 2, y = cell.ceilingHeight;
      const rx = (maxX - minX) / 2 - 3.5, rz = (maxZ - minZ) / 2 - 3.47;
      loop(rails, x, y, z, rx, rz);
      for (const {spatialCellId, mountPosition: p, target: t} of fixtures) {
        if (spatialCellId !== cell.id) continue;
        p.y = y - .205;
        if (Math.abs(t.x - p.x) > Math.abs(t.z - p.z)) p.x = x + Math.sign(t.x - x) * rx;
        else p.z = z + Math.sign(t.z - z) * rz;
      }
    }
    return result;
  }

  // Crossroads cells extend to the aisle axes. Find the actual partition
  // faces instead, including the wider and unequal aisles of the Forum.
  const innerX = Math.min(...wallColliders.filter(w => w.size.depth > w.size.width).map(w => Math.abs(w.center.x)));
  const innerZ = Math.min(...wallColliders.filter(w => w.size.width > w.size.depth).map(w => Math.abs(w.center.z)));
  const cx = (innerX + Math.max(...cells.map(cell => bounds(cell).maxX))) / 2;
  const cz = (innerZ + Math.max(...cells.map(cell => bounds(cell).maxZ))) / 2;
  const y = cells[0].ceilingHeight;
  for (const s of signs) {
    for (const q of signs) loop(rails, s * cx, y, q * cz, 1.8, 1.8);
    rails.push(
      {x: s * 11, y, z: 0, alongX: true, length: 2.35},
      {x: 0, y, z: s * 11, alongX: false, length: 2.35},
    );
  }
  const along = (v: number, c: number) => Math.sign(v) * Math.max(c - 1.4, Math.min(c + 1.4, Math.abs(v)));
  const side = (v: number, c: number) => Math.sign(v) * (c + (Math.abs(v) > c ? 1.8 : -1.8));
  for (const {mountPosition: p, target: t} of fixtures) {
    p.y = y - .205;
    if (Math.abs(t.x) < innerX || Math.abs(t.z) < innerZ) continue;
    const across = Math.abs(t.x - p.x) > Math.abs(t.z - p.z);
    p.x = across ? side(t.x, cx) : along(t.x, cx);
    p.z = across ? along(t.z, cz) : side(t.z, cz);
  }
  // The reverse faces of the partitions share a short, centered aisle rail.
  // Gallery 15 has three heads on one rail, including an axial display.
  for (const s of signs) for (const alongX of [true, false]) {
    const group = fixtures.filter(({target: t}) => alongX
      ? Math.abs(t.z) < innerZ && Math.sign(t.x) === s
      : Math.abs(t.x) < innerX && Math.sign(t.z) === s);
    group.sort(({target: a}, {target: b}) => alongX ? a.z - b.z : a.x - b.x);
    group.forEach(({mountPosition: p}, i) => {
      const offset = (i - (group.length - 1) / 2) * (group.length === 2 ? .76 : .62);
      p.x = alongX ? s * (11 + offset) : 0;
      p.z = alongX ? 0 : s * (11 + offset);
    });
  }
  return result;
}

/** Retain the existing track-head pivots and paired ambient glass. A clean
 * U on either side of the aisle avoids a rail across the luminous panels. */
export function museumCollectionLongTracks({layout}: Hall): MuseumCollectionTrackPlan {
  const rails: MuseumCollectionRail[] = [];
  for (const cell of layout.spatialCells) {
    const {minZ, maxZ} = bounds(cell);
    const y = cell.ceilingHeight, z = (minZ + maxZ) / 2, rz = (maxZ - minZ) / 2 - 3.05;
    const outside = 8.65 + railWidth / 2, inside = 3.7;
    for (const s of signs) {
      rails.push({x: s * 8.65, y, z, alongX: false, length: 2 * rz - railWidth});
      for (const q of signs) rails.push({
        x: s * (outside + inside) / 2, y, z: z + q * rz, alongX: true, length: outside - inside,
      });
    }
  }
  return {
    rails, fixtures: [...layout.lighting.fixtures ?? []], laylights: [],
    ambientDiffusers: [...layout.lighting.ambientDiffusers ?? []], circulationDownlights: [], passageIlluminators: [],
  };
}
