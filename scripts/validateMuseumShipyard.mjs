import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';

const server=await createServer({
  configFile:false,appType:'custom',logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});
globalThis.window={location:{search:''}};
try {
  const data=name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
  const scene=name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
  const {shipyard,parts,yardView,shipQuestion}=await data('museumShipyard');
  const {MUSEUM_RUNTIME_NODES:nodes}=await data('museumBuildingRuntime');
  const {MUSEUM_TEXTURE_SPECS:specs}=await data('museumTexturePolicy');
  const {MUSEUM_ATRIUM}=await data('museumEntranceAtrium');
  const {resolveMuseumInteractionTargetAtPose:target}=await scene('museumInteractionTarget');
  const {isValidMuseumPosition:valid}=await scene('museumMovement');
  const {createShipClock}=await scene('museumShipClock');
  const {makeTheseusFleet,yardSpacing,shipyardFrame}=await scene('museumTheseusRelief');
  const entry=nodes.find(node=>node.kind==='entrance');
  const l=entry.layout;
  const wall=l.wallColliders.find(w=>w.center.x===-20);
  assert(wall);
  const {width,height}=specs.shipHarbour;
  const art=readFileSync(new URL('../src/data/museum/theseusHarbour.svg',import.meta.url),'utf8');
  assert(art.includes('width="'+width+'" height="'+height+'"'));
  assert(shipyard.z-shipyard.width/2 > MUSEUM_ATRIUM.auditoriumZ+2.65);
  assert(shipyard.z+shipyard.width/2 < -12.58-.3);
  const frame=shipyardFrame();
  const relief=makeTheseusFleet();
  const g=relief.geometry, v=g.getAttribute('position'), ids=g.getAttribute('uv');
  const start=v.array.slice();
  let maxDepth=0, rightmost=0;
  for(let f=0;f<=parts*2*25;f++) {
    relief.sample(f/25);
    for(let i=0;i<v.count;i++) {
      const x=v.getX(i), y=v.getY(i), z=v.getZ(i);
      assert(Number.isFinite(x+y+z));
      if (z>.026) {
        assert(Math.abs(x)<shipyard.width/2-.08 && Math.abs(y)<shipyard.height/2-.12);
        maxDepth=Math.max(maxDepth,z);
        rightmost=Math.max(rightmost,x);
      }
    }
  }
  assert(shipyard.x+Math.max(maxDepth,frame.boundingBox.max.z)<wall.center.x+wall.size.depth/2+l.playerRadius);
  assert(rightmost>2);
  const pieces=new Set();
  for(let i=0;i<v.count;i++) {
    const n=ids.getX(i);
    pieces.add(n);
    if(n<parts) {
      assert(Math.abs(v.getX(i)-start[i*3]-2*yardSpacing)<1e-5);
      assert.equal(v.getY(i),start[i*3+1]);
      assert.equal(v.getZ(i),start[i*3+2]);
    } else assert(v.getZ(i)>.026 && start[i*3+2]<.026);
  }
  assert.equal(pieces.size,2*parts);
  relief.sample(0);
  assert.deepEqual(v.array,start);
  for(const aspect of [320/844,390/844,1,4/3,16/9,2.45]) {
    const p=yardView(aspect);
    assert(valid(p,l.playerRadius,l.bounds,[...l.wallColliders,...l.obstacleColliders],l.spatialCells));
    assert.notEqual(target(entry,p)?.stop,'shipyard','Retired relief still interactive');
    if(p.x+19.66<MUSEUM_ATRIUM.screenReach) assert.equal(target(entry,p)?.stop,'auditorium');
    assert.notEqual(target(entry,{...p,yaw:p.yaw+Math.PI})?.stop,'shipyard');
  }
  const station={x:-15,z:MUSEUM_ATRIUM.listeningZ,yaw:Math.PI/2,pitch:0};
  assert.equal(target(entry,station)?.stop,'listening');
  assert.equal(target(entry,{...station,pitch:.21})?.stop,'listening');
  const answers=new Set();
  for(const reduced of [false,true]) for(const decision of [1,2]) for(const label of [1,2,3]) {
    const c=createShipClock();
    function finish() {for(let i=0;i<500;i++) c.tick(1/30);}
    c.operate(1,reduced);
    finish();
    assert.equal(c.position(),1);
    if(!reduced) {
      c.operate(2,false);
      c.tick(.16);
      c.operate(2,false);
      finish();
      assert.equal(c.position(),2);
    }
    c.operate(2,reduced);
    finish();
    assert.equal(c.get().stage,'first');
    assert.equal(c.position(),parts);
    c.operate(decision,reduced);
    finish();
    assert.equal(c.get().stage,'name');
    assert.equal(c.position(),2*parts);
    c.operate(label,reduced);
    const {name,same}=c.get();
    assert.equal(same,decision===1);
    assert.equal(name,['left','right','neither'][label-1]);
    answers.add(shipQuestion(same,name));
    c.operate(0,reduced);
    assert.equal(c.position(),0);
    assert.equal(c.get().same,undefined);
  }
  assert.equal(answers.size,6);
  console.log({frames:parts*2*25+1,vertices:v.count,pieces:pieces.size,maxDepth,questions:answers.size});
  g.dispose();
  frame.dispose();
} finally {
  await server.close();
}
