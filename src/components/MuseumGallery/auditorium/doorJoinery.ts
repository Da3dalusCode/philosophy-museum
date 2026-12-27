import {AtriumSurface, BRASS, TIMBER, tint, type Point} from '../museumAtriumSurface';
import {MUSEUM_ATRIUM} from '../../../data/museum/museumEntranceAtrium';
import {sides} from '../../../data/museum/museumAuditorium';

// One right-hand leaf, mirrored at the meeting stile. The recessed fields
// and pulls are finished on the reverse too, facing the sound lock.
export function doorLeaf() {
  const s = new AtriumSurface();
  const walnut = 0x603323, shadow = 0x26120f, gold = 0xd5a460;
  s.box(1,1.6,0,2,3.2,.074,shadow,TIMBER);
  for (const face of sides) {
    function trim(x:number,y:number,w:number,h:number,depth:number,color=gold) {
      s.box(x,y,face*depth,w,h,.008,color,BRASS);
    }
    function panel(x:number,y:number,w:number,h:number) {
      // Mitred mouldings. A dark inner return casts a shadow on the field.
      const profile = [
        [0,.066,0x452016],[.018,.079,0x995939],[.035,.079,0x663421],
        [.043,.081,gold],[.052,.081,0x81522d],[.074,.044,0x381811],
        [.089,.044,0x25110e],[.122,.058,0x713b25],
      ];
      const corner = (i:number, edge:number):Point => {
        const [inset,z] = profile[i];
        return [x+(edge===0 || edge===3 ? -1:1)*(w/2-inset),
          y+(edge<2?-1:1)*(h/2-inset),face*z];
      };
      for (let i=1;i<profile.length;i++) for (let a=0;a<4;a++) {
        const b=(a+1)%4, light=[1.37,.76,.55,1.05][a], color=profile[i][2];
        s.quad(corner(i-1,a),corner(i-1,b),corner(i,b),corner(i,a),
          tint(color,light),tint(color,light*.83),i===3?BRASS:TIMBER);
      }
      s.grid(12,10,TIMBER,(u,v)=>[
        [x+(u-.5)*(w-.244),y+(v-.5)*(h-.244),face*.058],
        tint(0x683724,.46+.62*Math.pow(Math.sin(Math.PI*u)*Math.sin(Math.PI*v),.5)),
      ]);
    }
    for (const x of [.12,1,1.88]) s.box(x,1.6,face*.052,.238,3.2,.03,walnut,TIMBER);
    for (const [y,h] of [[.135,.27],[1.04,.24],[3.09,.22]]) {
      s.box(1,y,face*.051,1.524,h,.03,walnut,TIMBER);
    }
    for (const x of [.56,1.44]) {
      panel(x,.595,.665,.68);
      panel(x,2.07,.665,1.85);
    }
    trim(.022,1.60,.023,3.2,.069);
    trim(1,.095,1.88,.11,.069,0xa2713d);
    trim(1,.197,1.88,.012,.069);
    trim(1,3.115,1.88,.015,.069);
    // A split sunburst echoes the fanlight. Shallow flush pulls clear
    // the pocket and never swing into the path of an approaching visitor.
    const ray=(angle:number,r:number,z:number):Point=>[r*Math.cos(angle),1.81+r*Math.sin(angle),face*z];
    const half=(u:number)=>(u-.5)*Math.PI;
    s.grid(48,1,BRASS,(u,v)=>[ray(half(u),.214*v,.085),v?0x281616:0x643923]);
    for (const r of [.203,.102,.059]) {
      s.grid(48,1,BRASS,(u,v)=>[ray(half(u),r-v*.013,.089),v?0x996533:0xffdf92]);
    }
    for (let i=-7;i<=7;i++) {
      const a=i*Math.PI/16;
      s.quad(ray(a-.058,.111,.09),ray(a,.189,.09),ray(a+.058,.111,.09),
        ray(a,.124,.09),gold,0xffedba,BRASS);
    }
    trim(.134,1.17,.117,.676,.076,0xb68545);
    trim(.134,1.17,.094,.643,.083,shadow);
    trim(.134,1.17,.037,.512,.111);
    for(const y of [.92,1.42]) s.box(.134,y,face*.097,.054,.049,.042,gold,BRASS);
  }
  return s.geometry();
}

export function screenHousing() {
  const s = new AtriumSurface();
  const {screenWidth:w,screenHeight:h} = MUSEUM_ATRIUM;
  s.box(0,0,.031,w+.16,h+.16,.062,0x40251e,TIMBER);
  s.box(0,0,.063,w+.24,h+.24,.038,0x976833,BRASS);
  s.box(0,0,.086,w+.205,h+.205,.04,0x19282a);
  s.box(0,0,.108,w+.072,h+.072,.018,0xe7bd74,BRASS);
  s.box(0,0,.118,w+.042,h+.042,.01,0x100f12);
  for (const sign of sides) for (const end of sides) {
    const x=sign*(w/2+.068),y=end*(h/2+.068);
    s.box(x,y,.111,.04,.04,.014,0xeac784,BRASS);
    s.box(x-sign*.145,y,.11,.22,.009,.008,0xbb8842,BRASS);
    s.box(x,y-end*.145,.11,.009,.22,.008,0xbb8842,BRASS);
  }
  return s.geometry();
}
