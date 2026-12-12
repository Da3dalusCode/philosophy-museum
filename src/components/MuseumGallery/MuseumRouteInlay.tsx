import {useMemo} from 'react';
import {Matrix4} from 'three';
import {MUSEUM_ROUTE_INLAY_MATERIALS} from '../../data/museum/museumArchitectureMaterials';
import {MUSEUM_ROUTE_INLAY, type MuseumRouteInlayKind} from '../../data/museum/museumRouteInlay';
import {isMuseumCoherentPilotEnabled, museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import {museumMetalFinish} from './museumMaterialFinish';
import {MuseumStaticInstances} from './MuseumStaticInstances';

const ROUTE_WIDTHS = Object.freeze({
  main: {border: .3, core: .17},
  crosscut: {border: .17, core: .085},
});

/** The continuous floor route is fixed. Each kind needs one unit plane and
 * one unit disc per finish, independent of the number of halls visited. */
export function createMuseumInlayBatches(kind: MuseumRouteInlayKind) {
  const route = MUSEUM_ROUTE_INLAY;
  const base = route.floorElevation + route.renderOffset;
  const main = kind === 'main';
  const markers = route.markers.filter(marker => marker.kind === kind);
  const horizontal = new Matrix4().makeRotationX(-Math.PI / 2);
  return (['border', 'core'] as const).map(layer => {
    const core = layer === 'core';
    const y = base + (core ? .0005 : 0);
    const material = main
      ? core ? MUSEUM_ROUTE_INLAY_MATERIALS.mainCore : MUSEUM_ROUTE_INLAY_MATERIALS.mainBorder
      : core ? MUSEUM_ROUTE_INLAY_MATERIALS.crosscutCore : MUSEUM_ROUTE_INLAY_MATERIALS.crosscutBorder;
    // At an elbow the incoming band covers the outside corner and
    // the next starts at its inside edge. Join the core and border
    // independently so the brass stays centred through both turns.
    const path = route[kind].segments;
    const half = ROUTE_WIDTHS[kind][layer] / 2;
    const joined = museumCollectionStudy();
    const elbow = (i: number) => {
      const a = path[i], b = path[i+1];
      if (!joined || !a || !b || Math.hypot(a.to.x-b.from.x,a.to.z-b.from.z) > .0001) return false;
      return Math.abs((a.to.x-a.from.x)*(b.to.x-b.from.x) + (a.to.z-a.from.z)*(b.to.z-b.from.z)) < .0001;
    };
    const segments = path.map(({id, from, to}, i) => {
      const dx = to.x - from.x, dz = to.z - from.z;
      const length = Math.hypot(dx,dz);
      const start = elbow(i-1) ? half : 0;
      const end = elbow(i) ? half : 0;
      const center = .5 + (start+end)/(2*length);
      const matrix = new Matrix4().makeRotationY(-Math.atan2(dz, dx)).multiply(horizontal)
        .multiply(new Matrix4().makeScale(length + end - start, ROUTE_WIDTHS[kind][layer], 1))
        .setPosition(from.x + center*dx, y, from.z + center*dz);
      return {id, matrix};
    });
    const discs = markers.map(({id, role, point}) => {
      const radius = role === 'entrance' || role === 'exit' ? .25 : main ? .16 : .105;
      const scale = radius * (core ? .55 : 1);
      const matrix = horizontal.clone().multiply(new Matrix4().makeScale(scale, scale, 1))
        .setPosition(point.x, y + .0008, point.z);
      return {id, matrix};
    });
    return {layer, material, segments, discs};
  });
}

function RouteInlayBatches({kind}: {kind: MuseumRouteInlayKind}) {
  const batches = useMemo(() => createMuseumInlayBatches(kind), [kind]);
  const data = {museumRouteInlayKind: kind, museumRouteInlayCollisionOwner: false};
  return <>{batches.map(({layer, material, segments, discs}) => <group key={layer}>
    <MuseumStaticInstances instances={segments} userData={{...data, museumRouteInlayBatch: 'segments'}}>
      <planeGeometry/>
      <meshStandardMaterial {...material} {...(isMuseumCoherentPilotEnabled() ? museumMetalFinish(true) : {})}/>
    </MuseumStaticInstances>
    <MuseumStaticInstances instances={discs} userData={{...data, museumRouteInlayBatch: 'markers'}}>
      <circleGeometry args={[1, 24]}/>
      <meshStandardMaterial {...material} {...(isMuseumCoherentPilotEnabled() ? museumMetalFinish(true) : {})}/>
    </MuseumStaticInstances>
  </group>)}</>;
}

/** Zero-thickness, render-only wayfinding derived from the live building route. */
export function MuseumRouteInlay() {
  return <group userData={{
    museumRouteInlay: 'authoritative-runtime-route',
    museumRouteInlayPhysicalHeight: MUSEUM_ROUTE_INLAY.physicalHeight,
    museumRouteInlayCollisionOwnerCount: MUSEUM_ROUTE_INLAY.collisionOwnerIds.length,
  }}>
    <RouteInlayBatches kind="main"/>
    <RouteInlayBatches kind="crosscut"/>
  </group>;
}
