import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3} from 'three';
import {readRig,surface} from './museumPersonTestRig.mjs';

// Exercise the same clothes, speech clock, blocking and IK as Performers.tsx.
export async function checkModerator(component,shows,parent,stageY,house) {
  const {wardrobeFor}=await component('actorCostume');
  const {moderatorMotion,moderatorModel}=await component('moderatorMotion');
  const {guestWalk,seatedAfter}=await component('entrances');
  const {deskMark}=await component('moderatorProps');
  const {moderatorBlocking}=await component('moderatorBlocking');
  const {indexAt}=await component('debatePlayback');
  const {scene}=await readRig('models/'+moderatorModel);
  const wardrobe=wardrobeFor(moderatorModel);
  if(wardrobe)wardrobe.fit(scene,(await readRig('models/'+wardrobe.name)).scene);
  const clips=await Promise.all(['male','seated-male'].map(take=>readRig('motion/'+take)));
  const root=new Group(),head=scene.getObjectByName('Bip01_Head'),expression=new Vector3();
  parent.add(root);
  root.add(scene);
  const host=moderatorMotion({root,scene,head,expression,ground(){}},clips.flatMap(c=>c.animations));
  const mic=root.getObjectByName('Wireless microphone');
  const desk=new Matrix4().makeTranslation(-deskMark.u,-stageY,-deskMark.v)
    .multiply(parent.matrixWorld.clone().invert());
  const soles=surface(scene,/Foot|Toe/);
  const legs=surface(scene,/Pelvis|Thigh|Calf/);
  const hands=['L','R'].map(side=>surface(scene,new RegExp(side+'_(Finger|Hand|Forearm)')));
  const fingers=[0,1,2,3,4].map(i=>surface(scene,new RegExp('R_Finger'+i)));
  let low=Infinity,high=-Infinity,handGap=0,clearance=Infinity;
  for(const show of shows){
    const block=moderatorBlocking(show);
    const {lines}=show.score;
    const intro=lines[0],exit=intro.at+intro.duration;
    const pose=(t,staging,reduce=false)=>{
      const line=lines[indexAt(lines,t)];
      const mouth=parseInt(line.mouth[Math.floor((t-line.at)*20)]??'0',16)/15;
      const cue=block(t,staging==='floor',reduce);
      host.animate(t,1/30,staging,cue,line.side,mouth,reduce);
      parent.updateMatrixWorld(true);
      if(!root.visible)return;
      assert(head.matrixWorld.elements.every(Number.isFinite));
      assert.equal(expression.z,line.side===2?.73*mouth:0,'Incorrect moderator jaw timing');
      assert.equal(mic.visible,staging!=='desk');
      const foot=soles(p=>p.y-(staging==='floor'?house.bowl:stageY));
      low=Math.min(low,foot);
      high=Math.max(high,foot);
      if(staging!=='desk')return;
      const cushion=legs(p=>{
        const {x,y,z}=p.applyMatrix4(desk);
        return Math.max(y-.4445,.3775-y,Math.abs(x)-.263,Math.abs(z-.012)-.234);
      });
      assert(cushion>-.009 && cushion<.004,'Moderator missed the chair cushion at '+t+' by '+cushion);
      for(const hand of hands){
        const gap=hand(p=>{
          const {x,y,z}=p.applyMatrix4(desk);
          return Math.max(y-.7765,.253-z,z-.861,Math.abs(x)-.869);
        });
        clearance=Math.min(clearance,gap);
        if(!cue.gesture)handGap=Math.max(handGap,gap);
      }
    };

    const {guests,returnAt,breaks,handoff}=show.score.entrance;
    assert.equal(guests.length,2);
    assert(guests[lines[1].side]<guests[1-lines[1].side]);
    assert(Math.max(...guests)+guestWalk+.38<returnAt);
    assert(returnAt+seatedAfter<handoff && handoff<exit);
    const crossing=t=>{
      const slide=host.animate(t,1/30,'chair',block(t,false,false),2,0,false,returnAt,breaks[1].at+breaks[1].duration<returnAt+4);
      parent.updateMatrixWorld(true);
      assert(root.visible && head.matrixWorld.elements.every(Number.isFinite));
      return slide;
    };
    crossing(0);
    assert(root.position.z>deskMark.v+.9 && head.getWorldPosition(new Vector3()).y>stageY+1.5);
    crossing(returnAt+2.5);
    assert(root.position.x<deskMark.u-1.14,'missed turn around desk');
    crossing(handoff);
    assert(root.position.z===deskMark.v && head.getWorldPosition(new Vector3()).y<stageY+1.3);
    if(show===shows[0]){
      for(let i=0;i<197;i++){
        const slide=crossing(returnAt+i/30);
        const cushion=legs(p=>{
          const {x,y,z}=p.applyMatrix4(desk);
          return Math.max(y-.4445,.3775-y,Math.abs(x)-.263,Math.abs(z-.012-slide)-.234);
        });
        assert(cushion>-.009 && (i<186||cushion<.004),'missed chair at frame '+i);
        if(i>=155){
          const top=new Matrix4().multiplyMatrices(desk,mic.matrixWorld);
          let gap=Infinity;
          const vertices=mic.geometry.getAttribute('position'),point=new Vector3();
          for(let k=0;k<vertices.count;k++){
            point.fromBufferAttribute(vertices,k).applyMatrix4(top);
            if(point.z>.25 && point.z<.86)gap=Math.min(gap,point.y-.7765);
          }
          assert(gap>-.002 && (i<186 || gap<.003),'microphone missed top at '+i+' '+gap);
        }
        const foot=soles(p=>p.y-stageY);
        assert(foot>-.003 && foot<.004,'missed floor '+i+' '+foot);
      }
    }
    const opening=intro.at+Math.min(8,intro.duration*.5);
    for(const mode of ['walk','floor','desk']){
      pose(opening,mode);
      assert(root.visible,'No moderator at the welcome in '+show.id);
      pose(exit+12,mode);
      pose(opening,mode);
      assert(root.visible,'Seek failed to restore moderator');
      pose(opening,mode,true);
      const still=root.matrixWorld.clone(),chin=head.matrixWorld.clone();
      pose(exit+12,mode,true);
      assert(root.visible&&still.equals(root.matrixWorld)&&chin.equals(head.matrixWorld),'Reduced motion moved the chair in '+mode);
    }
    pose(opening,'voice');
    assert(!root.visible,'Offstage voice showed a body');
    for(const line of lines.filter(l=>l.side===2)){
      const peak=line.mouth.search(/[a-f]/i);
      if(peak<0)continue;
      pose(line.at+(peak+.1)/20,'desk');
      assert(expression.z>.4,'Missed moderator speech in '+show.id);
    }

    // The same shoes and hands are used across the season. Check the full
    // crossing, return to the wing and turns at the first production.
    if(show!==shows[0])continue;
    for(const start of [-5.8,exit-.15])for(let f=0;f<268;f++)pose(start+f/30,'walk');
    assert(!root.visible,'Moderator failed to clear the stage after the opening');
    for(let f=0;f<60;f++)pose(exit+f/30,'floor');
    pose(opening,'floor');
    const local=mic.matrixWorld.clone().invert();
    for(const finger of fingers){
      const grip=finger(p=>{
        const {x,y,z}=p.applyMatrix4(local);
        return Math.max(Math.hypot(x,z)-.017,Math.abs(y)-.089);
      });
      assert(Math.abs(grip)<.003,'Finger missed microphone shaft');
    }
    for(let t=0;t<exit+16;t+=.2)pose(t,'desk');
  }
  host.dispose();
  parent.clear();
  const mm=n=>(n*1000).toFixed(2);
  console.log('Moderator in',shows.length,'performances. Soles (mm)',mm(low),mm(high),
    'desk clearance',mm(clearance),'rest gap',mm(handGap));
  assert(low>-.003 && high<.004,'Moderator shoes missed floor');
  assert(clearance>-.002 && handGap<.003,'Moderator hands missed desk');
}
