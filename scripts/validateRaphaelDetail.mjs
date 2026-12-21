// Geometry test for the audible directions at Raphael. This cannot check
// actual WebGL texture residency, cast occlusion, captions or frame timing.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PerspectiveCamera, Vector3} from 'three';
import {createServer} from 'vite';

const server=await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});
const data=name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const component=name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
try {
  globalThis.window={location:{search:''}};
  const {longVisits}=await data('museumLongVisits');
  const {getMuseumHallDefinition}=await data('museumBuildingRuntime');
  const {museumPrintArea,MUSEUM_SCENE_IMAGE_PLANE_Z}=await data('museumMediaPolicy');
  const {createDocentMotion}=await component('museumDocentMotion');
  const {tourNode}=await component('museumDocentRoute');
  const {raphaelId,raphaelZoom,raphaelLevel,raphaelReservation}=await component('museumRaphaelStudy');
  // A full-size image can pass a framing test without ever being
  // admitted. This is the tight budget observed in Chrome on arrival
  // with the doorway to the Roman gallery already prepared.
  const {cityBytes,cityReservation}=await server.ssrLoadModule('/src/components/MuseumGallery/MuseumCityDetail.tsx');
  const {cityLetterBytes}=await component('museumCityLettering');
  const {MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES}=await data('museumTextureBudget');
  const giants=longVisits.find(v=>v.id==='giants');
  const city=readFileSync('src/assets/museum/ideal-city-detail.bc1');
  assert.equal(city.byteLength,1600*580/2);
  assert(cityLetterBytes>0);
  assert.equal(cityBytes,Math.max(city.byteLength,576*208*4)+cityLetterBytes);
  assert(cityBytes<=MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES-95970470,'No study texture at Plato');
  const ask=(index,phase)=>cityReservation({tour:giants,get:()=>({index,phase})});
  assert.equal(ask(1,'speaking'),cityBytes);
  assert.equal(ask(1,'aside'),0);
  assert.equal(ask(2,'speaking'),0);
  const tour=longVisits.find(v=>v.id==='first');
  const index=tour.stops.findIndex(stop=>stop.id===raphaelId)+1;
  assert.equal(index,2);
  const hall=getMuseumHallDefinition(tour.stops[index-1].hallId);
  const item=hall.layout.supplementalExhibits.find(exhibit=>exhibit.id===raphaelId);
  const print=museumPrintArea(item.mediaMount,item.label);
  const motion=createDocentMotion(tour,tourNode(tour,0));
  const {eyeHeight,cameraFov}=tourNode(tour,index).layout;
  const state={phase:'speaking',following:true,index};
  const session={tour,frame:{exhibit:raphaelId},get:()=>state};
  const [, ,threads,hands,books,steps]=tour.longVisit.directions['first-02'];
  const end=tour.longVisit.recordings['first-02'].duration;
  const up=new Vector3(0,1,0);
  // Use the actual installation transform, independent of the lens maths.
  function point(u,v) {
    return new Vector3((u/1280-.5)*print.width,(.5-v/870)*print.height+print.offsetY,MUSEUM_SCENE_IMAGE_PLANE_Z)
      .add(new Vector3(...item.mediaMount.position)).applyAxisAngle(up,item.rotationY)
      .add(new Vector3(item.position.x,0,item.position.z)).applyAxisAngle(up,hall.worldTransform.yaw)
      .add(new Vector3(hall.worldTransform.x,0,hall.worldTransform.z));
  }
  const file=readFileSync('src/assets/museum/raphael-detail.webp');
  assert.equal(createHash('sha256').update(file).digest('hex'),'fbe597cf76bbaa91db66fa6b0a650bff78adf8218c60a061362afab82b43de13');
  assert.equal(raphaelLevel(0),undefined);
  for (const compact of [false,true]) {
    const bytes=raphaelReservation(session,compact);
    const level=raphaelLevel(bytes);
    assert.equal(level.bytes,bytes);
    assert.equal(level.width,compact ? 1008 : 2016);
    assert(raphaelLevel(bytes-1).bytes<bytes);
  }
  let cases=0,minimum=Infinity;
  for (const [w,h] of [[2560,1440],[1280,720],[1920,810],[1024,768],[850,850],[390,844],[320,760]]) {
    for (const reduced of [false,true]) {
      const aspect=w/h;
      const fov=Math.min(104,Math.max(cameraFov,2*Math.atan(.59/aspect)*180/Math.PI));
      const camera=new PerspectiveCamera(fov,aspect,.08,300);
      const initial=motion.view(index,aspect,0,reduced);
      const project=(x,y)=>point(x,y).project(camera);
      for (const t of [threads.at,hands.end,books.end,steps.end,end]) {
        const pose=motion.view(index,aspect,t,reduced);
        assert.equal(pose.x,initial.x);
        assert.equal(pose.z,initial.z);
        camera.position.set(pose.x,eyeHeight,pose.z);
        camera.rotation.set(pose.pitch,pose.yaw,0,'YXZ');
        camera.updateMatrixWorld();
        session.frame.seconds=t;
        camera.zoom=raphaelZoom(session,camera,reduced);
        camera.updateProjectionMatrix();
        if (t===threads.at || t===end) {
          assert.equal(camera.zoom,1,'Expected wide view of the vault or exit');
          continue;
        }
        if (t===steps.end) {
          const head=project(730,643),foot=project(786,756);
          assert(Math.abs(head.x)<.8 && Math.abs(head.y)<.76 && Math.abs(foot.x)<.8 && Math.abs(foot.y)<.76,
            'Diogenes clipped at '+w+'×'+h);
          assert((head.y-foot.y)*h/2>=90,'Diogenes too small at '+w+'×'+h);
          cases++;
          continue;
        }
        for (const [u,v] of [[592,502],[657,539],[634,564],[713,578]]) {
          const p=project(u,v);
          assert(Math.abs(p.x)<.77 && Math.abs(p.y)<.72 && Math.abs(p.z)<1,'Detail clipped at '+w+'×'+h);
        }
        const finger=(project(592,502).y-project(592,518).y)*h/2;
        minimum=Math.min(minimum,finger);
        assert(finger>=23,'Plato’s hand too small at '+w+'×'+h);
        session.freeLook=true;
        assert.equal(raphaelZoom(session,camera,reduced),1);
        session.freeLook=false;
        state.phase='answering';
        assert.equal(raphaelZoom(session,camera,reduced),1);
        state.phase='speaking';
        cases++;
      }
    }
  }
  console.log('Raphael projected views passed', {cases,minimumHandPixels:Math.floor(minimum)});
} finally {
  delete globalThis.window;
  await server.close();
}
