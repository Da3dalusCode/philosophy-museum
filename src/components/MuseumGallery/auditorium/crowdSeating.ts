import {Color} from 'three';
import {
  centerSeat,curvedRow,house,houseSeats,rowCentre,stageY,type HouseSeat,
} from '../../../data/museum/museumAuditorium';

const palette=[
  0x29414c,0x665463,0x364032,0x883f35,0x2b5760,0x282536,0x755640,0xb59473,
  0x354976,0x8e4b62,0x39534b,0x614447,0x575561,0x486581,0x473653,0x938472,
  0x82482a,0x26272b,0x555a68,0x4c3c35,0x7c8278,0xababac,0x313856,0x354442,
].map(rgb=>new Color(rgb));

const rows=Array.from({length:house.rows},(_,i)=>rowCentre(i));
const visitorSeats=[centerSeat(1,-3),centerSeat(9,-3)];
function section({u,v,y,tier}:HouseSeat){
  if(tier==='stalls'){
    const row=rows.findIndex(r=>Math.abs(v-curvedRow(u)-r)<.001)+1;
    const centre=Math.abs(u)<6;
    const left=centre&&u<0?Math.round((Math.abs(u)-1.37)/house.seat)+1:0;
    // The visitor travels along the footwell from the centre aisle and
    // settles in left 3. Keep a further notch in the rows ahead for
    // sight of the chair when he speaks from the floor below the apron.
    const clear=left && ((row===1||row===9)&&left<=4 ||
      row===8&&left<=4 || row===7&&left<=4 || (row===5||row===6)&&left===2);
    const density=centre?(row<=18?.79:.65):(row<=18?.55:.36);
    return {block:'stalls-'+row+centre,clear,density};
  }
  return tier==='circle' ? {block:'circle-'+v,clear:false,density:.44} :
    {block:'box-'+Math.floor(v/4.8)+(y>6),clear:false,density:.61};
}

// A private sequence keeps parties, colours, poses and seat choices
// stable over return visits, even when the onstage cast changes.
export function seatAudience(models:readonly string[],onStage:readonly string[]){
  let seed=17911;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const seats=[];
  let prior='',taken=false,previousCoat=-1;
  const recent=Array.from({length:models.length},():HouseSeat[]=>[]);
  // These two close-cropped silhouettes read alike at a distance.
  // Keep the same separation between them as between identical faces.
  const short=models.indexOf('Male_Adult_12'),similar=models.indexOf('Male_Adult_18');
  if(short>=0&&similar>=0)recent[similar]=recent[short];
  for(const chair of houseSeats()){
    const {u,v,y,yaw}=chair;
    const {block,clear,density}=section(chair);
    // Adjacent tickets tend to be bought together. Restart the sequence
    // on the other side of any aisle or box wall.
    const continuity=block===prior?.47:0;
    taken=!clear&&random()<density*(1-continuity)+Number(taken)*continuity;
    prior=block;
    if(!taken)continue;
    let candidate=Math.floor(random()*models.length);
    const shift=random()<.5?1:models.length-1;
    // Spread repeated faces across different sightlines. Someone a few
    // rows back in the same column is especially easy to recognise.
    let person=candidate,best=-1;
    for(let i=0;i<models.length;i++,candidate=(candidate+shift)%models.length){
      if(onStage.includes(models[candidate]))continue;
      let score=11;
      for(const s of recent[candidate]){
        const dx=s.u-u,dist=dx*dx+(s.v-v)**2+(s.y-y)**2;
        score=Math.min(score,dist<2.6?dist:Math.max(2.6,dist*(Math.abs(dx)<.6?.62:1)));
      }
      if(score>best){best=score;person=candidate}
      if(score===11)break;
    }
    recent[person].unshift(chair);
    recent[person].length=Math.min(16,recent[person].length);
    let colour=Math.floor(random()*palette.length);
    if(colour===previousCoat)colour=(colour+1)%palette.length;
    previousCoat=colour;
    const {r,g,b}=palette[colour];
    const distance=Math.hypot(u,v-house.lecternV);
    const angle=Math.atan2(u,v-house.lecternV)-yaw;
    // The packed head joint points a little above the resting eye line.
    const pitch=Math.atan2(stageY+1.6-y-1.22,distance)-.185;
    // The timber seating platform is level along the length of each
    // chair but follows the arc of its row from one armrest to the next.
    const rake=house.crown-house.flat;
    const slope=chair.tier==='stalls'&&v>house.flat?
      Math.tan(yaw)*house.bowl/rake*(.5+(v-house.flat)/rake):0;
    const pose=new Float32Array([
      u,y,v,yaw,
      angle+(random()-.5)*.123,pitch+(random()-.5)*.09,.13+random()*.93,random()*19,
      r,g,b,slope,
      .886+random()*.111,.91+random()*.106,.018+random()*.165,(random()-.5)*.077,
      .47+random()*.61,random(),random(),random(),
    ]);
    // The neighbours immediately beside the two visitor seats listen
    // with hands in their laps. Leave breathing room in the foreground.
    const neighbour=visitorSeats.some(s=>Math.abs(u-s.u)<1.17&&Math.abs(v-s.v)<1.28);
    // The first visitor's simplified fingers form long triangles in
    // the raised pose. Keep her hands in her lap at every distance.
    const listening=neighbour||models[person]==='Female_Adult_01';
    pose[17]*=listening?.22:.65;
    seats.push({chair,person,pose});
  }
  return seats;
}

export type CrowdSeat=ReturnType<typeof seatAudience>[number];
