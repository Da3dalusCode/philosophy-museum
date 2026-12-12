import type {MuseumAmbientDiffuserDefinition, MuseumHallDefinition, MuseumLightingFixtureDefinition} from './museumWorldTypes';

export const G02_CEILING = 6.2;
const along = (value: number) => Math.max(7.6, Math.min(10.4, Math.abs(value))) * Math.sign(value);

/** The four corner bays start at the inside face of the crosswalls (±4),
 * not on the circulation axes. A 3.6 m track square centres on each actual
 * 10 m bay. The back faces of the partitions share a short rail in the aisle.
 * Coordinates are hall-local and shared by the renderer and offline bake. */
export function museumG02TrackPlan({layout}: Pick<MuseumHallDefinition, 'layout'>) {
  const rails: {x: number; z: number; alongX: boolean; length: number}[] = [];
  const laylights: MuseumAmbientDiffuserDefinition[] = [];
  for (const cell of layout.spatialCells) {
    const x = Math.sign(cell.bounds.minX + cell.bounds.maxX) * 9;
    const z = Math.sign(cell.bounds.minZ + cell.bounds.maxZ) * 9;
    for (const delta of [-1.8, 1.8]) {
      rails.push({x, z: z + delta, alongX: true, length: 3.68}, {x: x + delta, z, alongX: false, length: 3.52});
    }
    laylights.push({
      id: 'opal:' + cell.id, spatialCellId: cell.id, center: {x, y: G02_CEILING + .27, z},
      size: {width: 2.9, height: .02, depth: 2.9}, colorTemperatureK: 3800,
    });
  }
  for (const sign of [-1, 1]) rails.push(
    {x: sign * 11, z: 0, alongX: true, length: 2.35},
    {x: 0, z: sign * 11, alongX: false, length: 2.35},
  );
  const fixtures: MuseumLightingFixtureDefinition[] = (layout.lighting.fixtures ?? []).map(fixture => {
    const target = fixture.target;
    const sx = Math.sign(target.x), sz = Math.sign(target.z);
    const surface = (coordinate: number) => Math.sign(coordinate) * (Math.abs(coordinate) > 9 ? 10.8 : 7.2);
    let x: number, z: number;
    if (Math.abs(target.x) < 4) {
      x = 0;
      z = sz * (11 + sx * .38);
    } else if (Math.abs(target.z) < 4) {
      x = sx * (11 + sz * .38);
      z = 0;
    } else if (Math.abs(target.x - fixture.mountPosition.x) > Math.abs(target.z - fixture.mountPosition.z)) {
      x = surface(target.x);
      z = along(target.z);
    } else {
      x = along(target.x);
      z = surface(target.z);
    }
    return {...fixture, kind: 'track-head', prototypeRole: undefined, lightingRole: 'track-head',
      mountPosition: {x, y: G02_CEILING - .205, z}};
  });
  return {rails, fixtures, laylights, ambientDiffusers: [], circulationDownlights: [], passageIlluminators: []};
}
