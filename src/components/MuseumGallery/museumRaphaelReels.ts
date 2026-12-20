import {DoubleSide, Group, Mesh, MeshBasicMaterial, type BufferGeometry} from 'three';
import {BRASS, TIMBER, tint} from './museumAtriumSurface';
import {Relief, tau, gold, shade, enamel, bronze} from './museumFinalOrnament';

// Coordinates on the registered 1280 by 870 photograph, measured from the
// upper left. These are sight lines for an interpretation of the composition,
// not a reconstruction of the painter's construction marks.
const anchors = [[-.858,1.17],[.884,1.17],[-.654,-1.22],[1.021,-1.22]] as const;
const ivory = 0xffefb3, red = 0xb54229;
const titleY = -1.435;
const dark = 0x291615;
const mix = (a:number,b:number,t:number) => a+(b-a)*t;
const smooth = (t:number) => t<=0 ? 0 : t>=1 ? 1 : t*t*(3-2*t);

function lathe(s:Relief,x:number,y:number,z:number,r:number,ink:number) {
  // The back of each winder is darkened under the lip. The cut facets
  // alternate around the hub, like the ribs of the painted vault.
  s.grid(36,4,BRASS,(u,v)=>{
    const a=tau*u, k=Math.round(v*4);
    const d=[.05,.35,.66,.83,1][k]*r;
    const h=[.32,.29,.12,.14,0][k]*r;
    return [[x+Math.cos(a)*d,y+Math.sin(a)*d,z+h],tint(k===2 ? ink : gold,
      .74+.19*Math.cos(18*a)+.31*Math.sin(a-.27))];
  });
  s.star(x,y,z+r*.37,r*.27,ivory);
}

function housing() {
  const s=new Relief();
  s.box(0,titleY,-.001,3.54,.385,.106,0x612e21,TIMBER);
  s.box(0,titleY,.056,3.47,.324,.028,enamel);
  for(const d of [-1,1]){
    const x=d*1.852;
    s.box(x,-.198,-.038,.228,2.762,.128,0x592518,TIMBER);
    s.box(x,-.198,.03,.188,2.704,.022,enamel);
    for(const a of [-1,1]) {
      s.box(x+a*.091,-.198,.049,.014,2.71,.022,gold,BRASS);
      s.box(x,.968+a*.142,.048,.257,.031,.052,gold,BRASS);
      s.box(x,-1.432+a*.148,.047,.265,.026,.056,bronze,BRASS);
      s.box(0,titleY+a*.159,.079,3.48,.014,.014,gold,BRASS);
      s.box(0,titleY+a*.128,.078,3.35,.006,.006,bronze,BRASS);
    }
    for (let k=0;k<14;k++) {
      const y=-1.18+k*.146;
      const points=[[x,y-.066,.048],[x+.059,y,.048],[x,y+.066,.048],[x-.059,y,.048]] as const;
      const [a,b,c,e]=points;
      s.quad([...a],[...b],[...c],[...e],bronze,ivory,BRASS);
      s.star(x,y,.052,.045,k%2 ? red : enamel);
    }
    lathe(s,x,.971,.048,.094,red);
    lathe(s,x,titleY,.049,.102,red);
    lathe(s,d*1.465,titleY,.084,.133,red);
    for(let i=0;i<3;i++) s.star(d*(1.097+.076*i),titleY,.082,.033-i*.005,i===1 ? red : gold);
    // Narrow gilt slip seated on the existing rails. Keep every pixel
    // of the photograph exposed even when viewed a little off axis.
    s.box(d*1.713,0,.008,.018,2.36,.021,gold,BRASS);
    s.box(0,d*1.17,.008,3.44,.014,.015,gold,BRASS);
  }
  for (const [x,y] of anchors) lathe(s,x,y,.018,y>0 ? .027 : .043,red);
  return s.geometry();
}

function dial(){
  const s=new Relief();
  s.ring(0,0,.062,.136,.012,0,tau,shade);
  s.ring(0,0,.067,.129,.009);
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    s.star(.078*Math.cos(a),.078*Math.sin(a),.119,.012,ivory);
  }
  s.box(0,.076,.126,.016,.095,.016,shade);
  lathe(s,0,.113,.133,.026,red);
  return s.geometry();
}

function finder(fine=false) {
  const s=new Relief();
  // A thin brass sight leaves the fingers and book spines unobstructed
  // when the guided lens fills the screen with the centre of the fresco.
  s.ring(0,0,.003,.048,fine ? .005 : .024,0,tau,dark);
  s.ring(0,0,.004,fine ? .049 : .052,fine ? .0027 : .014,0,tau,ivory);
  for(let k=0;k<4;k++){
    const a=tau*k/4;
    const r=fine ? .051 : .066;
    s.star(r*Math.cos(a),r*Math.sin(a),.007,fine ? .004 : .013,k%2 ? red : gold);
  }
  return s.geometry();
}

export function makeRaphaelReels(print:{width:number; height:number; offsetY:number}) {
  const xy = (x:number, y:number) =>
    [(x/1280-.5)*print.width, (.5-y/870)*print.height+print.offsetY] as const;
  const meeting = xy(646,539);
  const hands = [xy(592,510), xy(657,539)];
  const books = [xy(634,564), xy(698,573)];
  const root = new Group();
  root.name = 'Raphael · The vanishing point';
  const material = new MeshBasicMaterial({side:DoubleSide, vertexColors:true, toneMapped:false});
  const shapes = new Set<BufferGeometry>();
  function attach(geometry:BufferGeometry,name:string) {
    shapes.add(geometry);
    const mesh=new Mesh(geometry,material);
    mesh.name=name;
    mesh.raycast=()=>{};
    root.add(mesh);
    return mesh;
  }
  attach(housing(),'Marquetry and reels');
  const wheels=dial();
  const winding=[-1,1].map(side=>{
    const wheel=attach(wheels,'Brass handle');
    wheel.position.set(side*1.465,titleY,0);
    return wheel;
  });
  const inscriptions=['PERSPECTIVE','ONE POINT','TWO HANDS','TIMAEUS · ETHICS'].map(text=>{
    const s=new Relief();
    s.title(text,0,titleY,.085,.105);
    return attach(s.geometry(),text);
  });
  const normal=finder(),fine=finder(true);
  shapes.add(fine);
  const sights=[0,1].map(()=>attach(normal,'Sight'));
  const line=new Relief();
  // An ink-coloured core keeps the brass visible on the pale stone.
  line.box(.5,0,0,1,.018,.004,dark);
  line.box(.5,0,.003,1,.008,.004,ivory);
  const thread=line.geometry();
  const strands=anchors.map(()=>attach(thread,'Silk thread'));
  function sample(from:number,to:number,t:number,detail=0) {
    const p=smooth(t);
    const step=t<.5 ? from : to;
    const travel=from===to ? 1 : t<.5 ? 1-smooth(2*t) : smooth(2*t-1);
    // Once the perspective lines have led the eye to the pair, wind them
    // back before they obscure the faces in the close view.
    const reach=step===1 ? travel*(1-detail) : travel;
    for (let k=0;k<inscriptions.length;k++) {
      const m=inscriptions[k];
      m.visible=k===step;
      m.scale.y=Math.max(.001,Math.sqrt(travel));
      m.position.y=titleY*(1-m.scale.y);
    }
    winding.forEach((wheel,k)=>{wheel.rotation.z=(k ? -1 : 1)*p*tau;});
    const points=step===1 ? [meeting] : step===2 ? hands : step===3 ? books : [];
    for(let k=0;k<sights.length;k++) {
      const ring=sights[k], point=points[k];
      ring.visible=!!point && reach>.01;
      if(!ring.visible)continue;
      // A single meeting point splits into two sighting rings. A very
      // short standoff keeps their targets accurate even from the side.
      const [x,y]=step===1 ? meeting : anchors[k+2];
      ring.geometry=step>1 && detail>.5 ? fine : normal;
      ring.position.set(mix(x,point[0],reach),mix(y,point[1],reach),.018);
      ring.scale.setScalar((step===1 ? 1.18 : step===2 ? .86 : 1.05)*reach);
    }
    for(let k=0;k<strands.length;k++) {
      const cord=strands[k];
      // Retract the leads at close range. In the fresco Aristotle's hand
      // lies directly above his book, so a diagonal lead crosses the title.
      cord.visible=(step===1 || (step>1 && k>=2)) && reach>.01 && detail<1;
      if(!cord.visible)continue;
      const [x,y]=anchors[k];
      const [tx,ty]=step===1 ? meeting : points[k-2];
      const dx=tx-x,dy=ty-y;
      cord.position.set(x,y,.013);
      cord.rotation.z=Math.atan2(dy,dx);
      cord.scale.y=1-detail;
      cord.scale.x=(Math.hypot(dx,dy)-(step===1 ? .071 : .055))*reach;
    }
  }
  sample(0,0,1);
  return {root,sample,dispose(){shapes.forEach(g=>g.dispose());material.dispose();}};
}
