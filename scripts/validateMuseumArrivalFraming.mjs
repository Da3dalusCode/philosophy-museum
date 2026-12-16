// Project the actual reading surfaces from independent arrivals. The guided
// camera, instrument poses, and physical room assignments have separate tests.
import assert from 'node:assert/strict';
import {PerspectiveCamera, Vector3} from 'three';
import {createServer} from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
try {
  globalThis.window = {location: {search: ''}};
  const {MUSEUM_RUNTIME_NODES} = await server.ssrLoadModule('/src/data/museum/museumBuildingRuntime.ts');
  const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');
  const {resolvePrimaryPlaqueConfiguration} = await component('primaryPlaqueContract');
  const {museumWalkingFov, museumRouteViewpoint} = await component('museumExhibitArrival');
  const {resolveMuseumInteractionTargetAtPose} = await component('museumInteractionTarget');
  const {isValidMuseumPosition} = await component('museumMovement');
  const up = new Vector3(0,1,0);

  for (const aspect of [16/9, 390/551, .54, .46, .405]) {
    let count = 0, maxX = 0, maxY = 0;
    for (const node of MUSEUM_RUNTIME_NODES.filter(n => n.publicHallId)) {
      const {layout} = node;
      const obstacles = [...layout.wallColliders, ...layout.obstacleColliders];
      const fov = museumWalkingFov(layout.cameraFov, aspect);
      if (aspect >= 1) assert.equal(fov, layout.cameraFov);
      const camera = new PerspectiveCamera(fov, aspect, .08, layout.cameraFar);
      for (const item of [...layout.exhibits, ...layout.supplementalExhibits ?? []]) {
        const {id} = item;
        const pose = museumRouteViewpoint(layout, id, aspect);
        if (aspect >= 1) assert.deepEqual(pose, museumRouteViewpoint(layout, id));
        assert(isValidMuseumPosition(pose, layout.playerRadius, layout.bounds, obstacles, layout.spatialCells), id);
        const target = resolveMuseumInteractionTargetAtPose(node, pose);
        assert.equal(target?.exhibitId ?? target?.supplementalExhibitId, id);
        camera.position.set(pose.x, layout.eyeHeight, pose.z);
        camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
        camera.updateMatrixWorld();
        let label = item.label;
        if (item.scene) {
          const backing = item.scene.objectBounds.find(b => b.id.endsWith('-backing'));
          const cfg = resolvePrimaryPlaqueConfiguration({id: node.publicHallId, layout}, item);
          const y = backing.center.y + (item.scene.mediaMounts.length ? backing.size.height/2 - .28 : 0);
          label = {position: [0, y, backing.center.z + backing.size.depth/2 + .017],
            width: cfg.physicalWidth, height: cfg.physicalHeight};
        }
        for (const x of [-1,1]) for (const y of [-1,1]) {
          const corner = new Vector3(label.position[0] + x*label.width/2, label.position[1] + y*label.height/2, label.position[2])
            .applyAxisAngle(up, item.rotationY).add(new Vector3(item.position.x, 0, item.position.z)).project(camera);
          assert(Math.abs(corner.x) < 1 && Math.abs(corner.y) < 1 && Math.abs(corner.z) < 1, id);
          if (id === 'greek-philosophy-reception' && aspect === 390/551) {
            const top = 113 + (1-corner.y)*551/2;
            assert(top > 201, 'Title covered on touch arrival at ' + top);
          }
          maxX = Math.max(maxX, Math.abs(corner.x));
          maxY = Math.max(maxY, Math.abs(corner.y));
        }
        if (id === 'greek-philosophy-reception' && aspect === 390/551) {
          const mark = item.mediaMount.position;
          for (const x of [-1.635, 1.635]) {
            const corner = new Vector3(mark[0]+x, mark[1]-1.605, mark[2]+.2)
              .add(new Vector3(item.position.x,0,item.position.z)).project(camera);
            const bottom = 113 + (1-corner.y)*551/2;
            assert(bottom < 438 && Math.abs(corner.x) < 1, 'Reel covered on touch arrival at ' + bottom);
          }
        }
        count++;
      }
    }
    assert.equal(count, 603);
    console.log({aspect, count, maxX, maxY});
  }
} finally {
  delete globalThis.window;
  await server.close();
}
