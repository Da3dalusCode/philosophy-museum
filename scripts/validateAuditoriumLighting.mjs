import assert from 'node:assert/strict';
import {Group, ShaderLib} from 'three';
import {createServer} from 'vite';

const server=await createServer({configFile:false,appType:'custom',logLevel:'error',
  server:{middlewareMode:true,watch:null,hmr:false,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
const room=name=>server.ssrLoadModule('/src/components/MuseumGallery/auditorium/'+name+'.ts');
const {HouseLighting}=await room('houseLighting');
const {houseFinish}=await room('finish');
const {wovenFinishes}=await room('fabric');
const {performances}=await server.ssrLoadModule('/src/data/museum/museumRehearsal.ts');
await server.close();

const lights=new HouseLighting();
const finish=houseFinish({value:1},lights);
const lift={value:0};
const cloth=wovenFinishes(new Uint8Array(),lights,lift);
for(const material of [finish,cloth.drop,cloth.valance]){
  const shader={...ShaderLib.basic,uniforms:{}};
  material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.houseDim,lights.houseDim);
  if(material===cloth.drop){
    assert.equal(shader.uniforms.curtainLift,lift);
    assert(shader.vertexShader.includes('mix(sewn.xyz,raised,arrival-swing*sewn.w)'));
  }
  if(material===finish){
    assert.equal(shader.uniforms.stageFocus,lights.focus);
    assert.equal(shader.uniforms.chairMark,lights.chair);
  }
}
finish.dispose();
cloth.free();

const left=new Group(),right=new Group(),host=new Group();
left.position.set(-2.2,-3.45,-17.7);
right.position.set(2.2,-3.45,-17.7);
host.position.set(-8.1,-3.45,-20.2);
lights.track(left,right,host);
assert.equal(lights.chair.value.z,0,'No moving pool behind the leg');
host.position.x=-6.8;
lights.track(left,right,host);
assert(lights.chair.value.z>0 && lights.chair.value.z<1);
host.position.set(-1,-4.5,-14.11);
lights.track(left,right,host);
assert.deepEqual(lights.chair.value.toArray(),[-1,-14.11,1]);
host.visible=false;
lights.track(left,right,host);
assert.equal(lights.chair.value.z,0);

const state={phase:'ready',turn:0};
const player={get:()=>state,show:performances[0],time:0};
const frame=()=>lights.cue(1/60,true,false,false,player);
function fade(to){
  let before=lights.houseDim.value;
  let frames=0;
  while(frame()){
    const now=lights.houseDim.value;
    assert(Math.abs(now-to)<=Math.abs(before-to),'Dimmer reversed');
    assert(Math.abs(now-before)<.02,'Visible jump');
    before=now;
    assert(++frames<300,'Did not yield to demand clock');
  }
  assert(frames>60 && lights.houseDim.value===to);
}
assert.equal(lights.cue(.1,false,false,false,player),false);
assert.equal(lights.houseDim.value,0,'Dimmed before the visitor settled');
fade(1);
assert.equal(lights.cue(.1,false,true,false),false);
assert.equal(lights.cue(.1,false,false,false,player),false);
assert.equal(lights.houseDim.value,1,'Dimmer bounced while changing cast');

let turns=0;
for(const show of performances){
  player.show=show;
  state.turn=0;
  state.phase='playing';
  for(const [side,start] of show.score.entrance.guests.entries()){
    player.time=start+3;
    frame();
    const gain=lights.focus.value.getComponent(side);
    assert(gain>.7 && gain<1,'Guest did not receive the key during the welcome');
    player.time=show.score.entrance.returnAt+1;
    frame();
    assert.equal(lights.focus.value.z,1,'Moderator must regain focus before sitting');
    player.time=start+3;
    frame();
    assert.equal(lights.focus.value.getComponent(side),gain);
  }
  let prior;
  for(const [i,line] of show.score.lines.entries()){
    state.phase='playing';
    state.turn=i;
    player.time=line.at;
    assert.equal(frame(),false);
    const keys=lights.focus.value;
    assert.equal(keys.getComponent(prior??line.side),1,'Jump at handover');
    player.time+=Math.min(.52,line.duration*.5);
    frame();
    const midway=keys.clone();
    assert(Math.abs(midway.x+midway.y+midway.z-1)<1e-6);
    player.time=line.at+line.duration;
    frame();
    assert(Math.abs(keys.getComponent(line.side)-1)<1e-6);
    state.phase='paused';
    player.time=line.at+Math.min(.52,line.duration*.5);
    assert.equal(frame(),false);
    assert(keys.equals(midway),'Seeking while paused did not restore the crossfade');
    prior=line.side;
    turns++;
  }
}
state.phase='ended';
player.time=player.show.score.duration;
fade(0);
assert.deepEqual(lights.focus.value.toArray(),[1,1,1],'Curtain call');
state.phase='playing';
state.turn=0;
player.time=0;
fade(1);
assert.deepEqual(lights.focus.value.toArray(),[0,0,1],'Replay');
for(let i=0;i<250;i++)lights.cue(1/60,false,false,false);
assert.equal(lights.houseDim.value,0,'Full house on readmission');
lights.cue(.1,false,false,true);
const stable=lights.houseDim.value;
const fixed=lights.left.value.clone();
for(const turn of [0,1,2,3]){
  state.turn=turn;
  left.position.x-=.65;
  lights.track(left,right,host);
  assert.equal(lights.cue(.1,true,false,true,player),false);
  assert.equal(lights.houseDim.value,stable);
  assert(lights.left.value.equals(fixed),'Spot moved while the visitor requested steady lighting');
  assert.equal(lights.focus.value.x,lights.focus.value.y);
  assert.equal(lights.focus.value.x,lights.focus.value.z);
}
frame();
assert.equal(lights.left.value.x,left.position.x,'Spot did not return to the actor');
console.log('House lights, curtain call, steady mode and paused seeks across',turns,'turns in',performances.length,'performances.');
