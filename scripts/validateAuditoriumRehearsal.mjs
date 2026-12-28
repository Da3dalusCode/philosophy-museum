import assert from 'node:assert/strict';
import {Group,Vector3} from 'three';
import {createServer} from 'vite';
import {readRig} from './museumPersonTestRig.mjs';

const server=await createServer({
  configFile:false,appType:'custom',logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});
const data=name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const component=name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);

try {
  globalThis.window={location:{search:''}};
  const {house,houseSeats,auditoriumId,centerSeat,rowCentre,curvedRow,stageY}=await data('museumAuditorium');
  const {SeatMotion,seatZone,rehearsalStart}=await component('auditorium/rehearsalSeat');
  const {getMuseumRuntimeNode}=await data('museumBuildingRuntime');
  const {isValidMuseumPosition}=await component('museumMovement');
  const {museumWalkColliders}=await component('museumHallTransitions');
  const {withCurtain,clearOfModerator,floorMark}=await component('auditorium/curtain');
  const hall=getMuseumRuntimeNode(auditoriumId);
  const {playerRadius,bounds,spatialCells}=hall.layout;
  const valid=p=>isValidMuseumPosition(p,playerRadius,bounds,museumWalkColliders(hall,p),spatialCells);
  const withHost=withCurtain(hall,true,true);
  const validWithHost=p=>isValidMuseumPosition(p,playerRadius,bounds,museumWalkColliders(withHost,p),spatialCells);
  const host={x:floorMark.v,z:-floorMark.u};
  assert(valid(host)&&!validWithHost(host)&&!clearOfModerator(host,playerRadius),'Missing floor moderator collision');
  for(let i=-70;i<=70;i++){
    const crossing={x:-12,z:i/10};
    assert(validWithHost(crossing)&&clearOfModerator(crossing,playerRadius),'Moderator blocks the front aisle');
  }
  const stalls=houseSeats().filter(s=>s.tier==='stalls'&&s.u<0);
  const rows=[...new Set(stalls.map(s=>+(s.v-curvedRow(s.u)).toFixed(5)))].sort((a,b)=>a-b);
  for(const z of [-7,7]){
    const side={x:-5,z,yaw:Math.PI/2,pitch:0};
    const apron={...side,x:-12};
    const route=new SeatMotion();
    assert(valid(side)&&valid(apron));
    assert.equal(route.approach(side),'side');
    route.sit(side);
    assert.equal(route.phase,'walking');
    assert.equal(route.approach(apron),'apron');
    assert.equal(route.approach({...apron,auditoriumStorey:1}),'away');
    assert.equal(route.approach({...apron,auditoriumStorey:2}),'away');
    assert.equal(route.approach({...apron,z:0,x:-11}),'near');
  }
  let trials=0;
  for(const row of [1,9]){
  const seat=centerSeat(row,-3);
  const left=stalls.filter(s=>Math.abs(s.v-curvedRow(s.u)-rows[row-1])<.00001).sort((a,b)=>b.u-a.u);
  assert.deepEqual(left[2],seat);
  assert(valid(rehearsalStart));
  assert(!valid({x:seat.v,z:-seat.u}),'chair is still solid for ordinary walking');
  for(const p of [{x:0,z:3},{x:20,z:0},{x:-6,z:0},{...rehearsalStart,auditoriumStorey:1}]){
    const drive=new SeatMotion(row);
    drive.sit(p);
    assert.equal(drive.phase,'walking');
  }
  for(const fps of [15,30,60,120])for(const reduce of [true,false])for(const dx of [-2,0,2.3])for(const z of [-.7,0,.7]){
    const p={x:rowCentre(row-1)+dx,z,yaw:Math.PI/2,pitch:-.12};
    assert(valid(p));
    const start={...p};
    const drive=new SeatMotion(row);
    assert.equal(seatZone(p,row),'near');
    const walk=new SeatMotion();
    assert.equal(walk.approach(p),'near');
    assert.equal(walk.row,row);
    drive.sit(p);
    for(let frame=0;frame<fps*4 && !drive.settled;frame++){
      drive.step(p,1/fps,reduce);
      if(!reduce && p.z>1.16 && p.z<2.23) {
        const inRow=p.x-curvedRow(p.z);
        assert(inRow>rowCentre(row-2)+.35 && inRow<rowCentre(row-1)-.34,'missed footwell');
      }
      if(drive.phase==='entering')assert(!drive.settled);
    }
    assert(drive.settled);
    near(p.x,seat.v);near(p.z,-seat.u);near(drive.lower,1);
    near(p.yaw,Math.atan2(seat.v-house.lecternV,-seat.u));
    p.yaw+=1;p.pitch-=.21;
    const look={...p};
    drive.step(p,.05,reduce);
    assert.deepEqual(p,look);
    drive.stand();
    for(let frame=0;frame<fps*3;frame++)drive.step(p,1/fps,reduce);
    assert.equal(drive.phase,'walking');
    near(p.x,start.x);near(p.z,start.z);near(drive.lower,0);near(p.yaw,look.yaw);
    assert(valid(p));
    trials++;
  }
  }
  console.log(trials+' reversible seat trips, actual rows 1 and 9 left 3, look input and chair collisions passed.');

  const {stageMotion}=await component('auditorium/stageMotion');
  const {portraitFor,sculptPortrait}=await component('auditorium/portraits');
  const {wardrobeFor}=await component('auditorium/actorCostume');
  const {performances}=await data('museumRehearsal');
  assert(performances.length);
  for(const play of performances)for(const [side,{model:[role,rig]}] of play.cast.entries()){
    const {source:name}=portraitFor(role);
    const {scene}=await readRig('models/'+name);
    const wardrobe=wardrobeFor(name);
    if(wardrobe)wardrobe.fit(scene,(await readRig('models/'+wardrobe.name)).scene);
    sculptPortrait(scene,role);
    const {animations}=await readRig('motion/'+rig);
    const root=new Group(), houseGroup=new Group();
    houseGroup.add(root);root.add(scene);
    const bone=n=>scene.getObjectByName('Bip01_'+n);
    const expression=new Vector3(),head=bone('Head'),point=new Vector3();
    const animate=stageMotion({scene,head,root,expression,ground(){}},animations,side,name);
    let time=0,low=Infinity,spoke=false;
    const peaks=[],rests=[];
    let lastAccent=-Infinity;
    for(const [turn,line] of play.score.lines.entries()){
      const score=play.directions[turn+1];
      const beats=score?.gestures??[];
      for(const [at] of [...beats,...(score?.looks??[]),...(score?.replies??[])])
        assert(at>=0&&at<line.duration,'misplaced direction '+(turn+1));
      for(const [at,,hold=.34] of beats)
        assert(at>.65&&at+hold+.49<line.duration,'truncated gesture '+(turn+1));
      const speaking=side===line.side;
      let peak=0;
      const heights=beats.map(()=>0);
      for(let i=0;i<line.mouth.length;i++){
        time=line.at+i*.05;
        const mouth=parseInt(line.mouth[i],16)/15;
        animate(time,.05,speaking,mouth,turn,i*.05,false,score);
        houseGroup.updateMatrixWorld(true);
        near(expression.z,speaking?mouth*.73:0);
        spoke ||= expression.z>.4;
        low=Math.min(low,bone('LEye').getWorldPosition(point).y-stageY);
        assert(head.matrixWorld.elements.every(Number.isFinite));
        for(const hand of ['L_Hand','R_Hand']){
          const height=bone(hand).getWorldPosition(point).y-stageY;
          peak=Math.max(peak,height);
          beats.forEach(([at],j)=>{
            if(Math.abs(i*.05-at)<.35)heights[j]=Math.max(heights[j],height);
          });
        }
      }
      if(speaking && beats.length){
        for(const [j,[beat,kind]] of beats.entries()){
          const at=line.at+beat;
          assert(at-lastAccent>6,'same speaker repeats a gesture too soon '+(turn+1));
          lastAccent=at;
          assert(heights[j]>1.39,'hidden '+kind+' at '+(turn+1)+' height '+heights[j]);
          peaks.push(+heights[j].toFixed(3));
        }
      } else if(speaking)rests.push(+peak.toFixed(3));
    }
    console.log(play.cast[side].name,'minimum eye height',low.toFixed(3),peaks.length,'gestures, lowest peak',Math.min(...peaks),rests.length,'resting turns, highest wrist',Math.max(...rests));
    assert(spoke && low>1.42,'eyes below lectern lamp or silent mouth');
    assert(peaks.length && rests.length && rests.every(h=>h<1.39),'unplanned arm sweep');
    assert(peaks.every(h=>h>1.39),'emphasis hidden by lamp');
  }
} finally {
  delete globalThis.window;
  await server.close();
}
