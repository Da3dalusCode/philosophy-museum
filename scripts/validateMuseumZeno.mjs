// Sample the actual frieze and its moving leaves without rendering or audio.
import assert from 'node:assert/strict';
import {Box3} from 'three';
import {createServer} from 'vite';

const server = await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false}, optimizeDeps:{noDiscovery:true,include:[]},
});
try {
  const load = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');
  const {makeZeno, zenoCrossingSeconds} = await load('museumZenoMechanism');
  const {ground, run} = await load('museumZenoRelief');
  const {group, duration, sample, dispose} = makeZeno();
  const [panel,athlete,index,trail,interval] = group.children;
  assert.equal(group.children.length,5);
  assert(group.children.every(mesh => mesh.material === panel.material && !mesh.material.map));
  const triangles = group.children.reduce((total,m) => total+m.geometry.index.count/3,0);
  assert(triangles < 10000);
  const check = (a,b) => assert(Math.abs(a-b)<.000001, a+' vs '+b);
  const wall = new Box3().setFromObject(panel,true);
  assert(wall.min.x >= -1.576 && wall.max.x <= 1.576 && wall.min.y >= -.931 && wall.max.y <= .931);
  assert(wall.min.z >= 0 && wall.max.z < .279);
  let previous = -Infinity, low = Infinity, high = -Infinity;
  const bounds = new Box3();
  const frames = Math.ceil(duration*60);
  for (let i=0;i<=frames;i++) {
    sample(i/60);
    bounds.setFromObject(athlete,true);
    assert(wall.min.x < bounds.min.x && wall.max.x > bounds.max.x && bounds.max.y < .68);
    assert(bounds.min.z > 0 && bounds.max.z < .279);
    low = Math.min(low,bounds.min.y-ground);
    high = Math.max(high,bounds.min.y-ground);
    assert(athlete.position.x >= previous, 'Runner reversed');
    previous = athlete.position.x;
    check(index.position.x,previous);
    check(trail.scale.x,previous+run/2);
    if (interval.visible) {
      assert(previous >= interval.position.x && previous <= interval.position.x+interval.scale.x);
      check(interval.scale.x*2,run/2-interval.position.x);
    }
  }
  assert(low > -.004 && high < .065, 'Ground contact '+low+' to '+high);
  check(previous,run/2);
  assert(!interval.visible);
  // Seek backwards through the first six divisions and repeat the opening.
  for (let i=6;i>=0;i--) {
    sample(zenoCrossingSeconds*(1-Math.sqrt(2**-i)));
    check(athlete.position.x, run*(.5-2**-i));
  }
  let released = 0;
  for (const mesh of group.children) mesh.geometry.addEventListener('dispose',()=>released++);
  panel.material.addEventListener('dispose',()=>released++);
  dispose();
  assert.equal(released,group.children.length+1);
  console.log('Zeno passed', {frames:frames+1,triangles,draws:group.children.length,low,high,released});
} finally {
  await server.close();
}
