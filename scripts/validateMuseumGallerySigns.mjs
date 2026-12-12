import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
try {
  const data = name => server.ssrLoadModule('/src/data/museum/' + name + '.ts');
  const {gallerySignPlan, gallerySignAllowance, adjacentGallerySigns, BOARD_DEPTH, DISTANT_SIGN_BYTES} = await data('museumGallerySigns');
  const {isCrosscutLintel} = await data('museumCrosscut');
  const {MUSEUM_PERMANENT_STRUCTURAL_HALLS: halls, MUSEUM_CIRCULATION_NODES: passages} = await data('museumBuildingRuntime');
  const {getMuseumManifestHallNode} = await data('museumBuildingManifest');
  const {MUSEUM_PUBLIC_ROUTE_HALL_IDS: route} = await data('museumPublicRoute');
  const {museumHallHasPermanentSignFaces} = await data('museumStructuralResidency');
  const {persistentTextureEstimate} = await data('museumTextureBudget');
  const definitions = route.map(id => halls.find(h => h.hallId === id).definition);
  const permanent = definitions.filter(h => museumHallHasPermanentSignFaces(h.id));
  const permanentBytes = permanent.reduce((sum, h) => sum + gallerySignAllowance(h), 0);
  const limit = persistentTextureEstimate(true).permanentStructuralSignBytes;

  // Four plain joins and two Forum entries share one uninterrupted sightline.
  // Keep side doors, wall segments and closed ends out of the omission set.
  const headers = [...passages, ...definitions].flatMap(node =>
    node.architectureWalls.filter(wall => isCrosscutLintel(node.physicalNodeId ?? node.id, wall)));
  assert.equal(headers.length, 6);
  for (const wall of headers) {
    assert.equal(wall.bottom, 3.2);
    assert.equal(wall.size.width, 10);
    assert.equal(wall.center.x, 0);
    assert.equal(wall.rotation, 0);
  }

  let panels = 0, faces = 0, openings = 0, directions = 0;
  for (const [i, hall] of definitions.entries()) {
    const {layout, id} = hall;
    const {routePortals, templateId} = getMuseumManifestHallNode(id);
    const boards = gallerySignPlan(hall);
    const adjacent = definitions.filter(h => !museumHallHasPermanentSignFaces(h.id) && adjacentGallerySigns(id, h.id));
    assert(permanentBytes + adjacent.length * DISTANT_SIGN_BYTES <= limit, id + ' sign budget');
    assert.equal(new Set(boards.map(b => b.id)).size, boards.length, id);
    for (const board of boards) {
      panels++;
      faces += board.rear ? 2 : 1;
      assert.equal(!!board.rear, !!board.ceiling, board.id + ' exposed reverse');
      assert(board.center.y - board.height / 2 > 3.2, board.id + ' clearance');
      assert(board.center.y + board.height / 2 < layout.spatialCells[0].ceilingHeight, board.id);
      for (const face of [board.front, board.rear].filter(Boolean)) {
        assert(face.title.trim() && !face.title.includes('…'), board.id);
        if (!face.travel) assert.equal(face.gallery, i + 1, board.id);
      }
    }
    for (const [role, slot] of Object.entries(routePortals)) {
      const port = hall.entrances.find(p => p.id === slot);
      const panel = boards.find(b => b.id === id + ':portal:' + slot);
      const welcome = !panel && boards.find(b => b.id.endsWith(':entrance-sign'));
      const front = panel?.front ?? welcome?.rear;
      assert(front?.travel, id + ' ' + role);
      const yaw = panel ? panel.yaw : welcome.yaw + Math.PI;
      const {x, z} = port.inwardNormal;
      assert(x * Math.sin(yaw) + z * Math.cos(yaw) > .999, id + ' portal normal');
      if (panel) {
        const depth = (panel.center.x - port.position.x) * x + (panel.center.z - port.position.z) * z;
        assert(depth > .18 + BOARD_DEPTH / 2, id + ' embedded portal');
      }
      const target = role === 'entry' ? i - 1 : i + 1;
      if (role.startsWith('crosscut')) {
        assert.equal(panel.crosscutSlot, slot);
        assert.equal(panel.ceiling, layout.spatialCells[0].ceilingHeight);
        assert.equal(panel.rear.gallery, i + 1);
        assert.equal(panel.rear.title, layout.title);
        assert(panel.rear.travel);
        assert.equal(front.title, role === 'crosscutNorth' ? 'North crosscut' : 'South crosscut');
      } else if (definitions[target]) {
        assert.equal(front.gallery, target + 1, id);
        assert.equal(front.title, definitions[target].layout.title, id);
      } else assert.equal(front.title, target < 0 ? 'Main Entrance' : 'Return and Exit');
      directions++;
    }
    if (templateId === 'crossroads-4') {
      for (const label of layout.signs.filter(s => !s.id.endsWith(':entrance-sign'))) {
        const board = boards.find(b => b.id === label.id);
        assert.equal(board.front.title, label.title);
        assert.equal(board.yaw, label.rotationY);
      }
      continue;
    }
    for (const cut of layout.spatialConnections) {
      const {minX, maxX, minZ, maxZ} = cut.openingBounds;
      const z = (minZ + maxZ) / 2;
      const panelsHere = boards.filter(b => Math.abs(b.center.z - z) < .3);
      assert.equal(panelsHere.reduce((s, b) => s + (b.rear ? 2 : 1), 0), 2, cut.id);
      for (const side of [-1, 1]) {
        const board = panelsHere.find(b => Math.cos(b.yaw) * side > .99 || b.rear);
        assert(board && board.width < maxX - minX, cut.id + ' overhang');
        const face = Math.cos(board.yaw) * side > 0 ? board.front : board.rear;
        // Walk half a metre through the opening from this approach.
        const beyond = z - side * .5;
        const room = layout.spatialCells.find(c => c.bounds.minZ < beyond && c.bounds.maxZ > beyond);
        const label = layout.signs.find(s => s.id === room.id + ':room-sign');
        const expected = room.id === 'med-orientation-nature' ? 'Could nature explain nature?'
          : label.title === layout.title ? room.title : label.title;
        assert.equal(face.title, expected, cut.id + ' incorrect destination');
        if (!board.rear) assert((board.center.z - z) * side > .18 + BOARD_DEPTH / 2, board.id);
      }
      openings++;
    }
  }
  assert.equal(openings, 52);
  assert.equal(directions, 54);
  console.log({galleries: definitions.length, panels, faces, openings, directions, permanentBytes, limit});
} finally {
  await server.close();
}
