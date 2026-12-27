import {house as h,baySpan} from '../../../data/museum/museumAuditorium';
import {type Work,type Point,PI,mix,sin,cos,shade,gold,gilt,oak,garnet,BRASS,TIMBER,VELVET} from './craft';
import {boxPad,boxProfile} from './guards';
import {circleProfile} from './ornament';
import {boxCarving} from './boxCarving';

// Join the actual cut ends of the two mouldings. The side has a deeper
// section and a projecting velvet cap. Each bead narrows continuously
// until it reaches its counterpart on the shallower rear balcony.
export function balconyTurn(s:Work,side:number,level:number) {
  const end=3*baySpan;
  const path=(t:number,sy:number,sz:number,ry:number,rz:number):Point=>{
    const f=Math.min(1,t/.48),k=f*f*(3-2*f);
    const a=Math.max(0,(t-.34)/.66)*PI*.5;
    const advance=Math.min(1,t/.34);
    const depth=mix(sz,rz,k);
    // Match the tangent of the last box before turning parallel to the
    // bridge. At the far end the tangent runs along the rear balcony.
    const pull=advance*(.61+advance*(1.78-1.39*advance));
    const x=(3.78-depth)*cos(a)+8.12-1.306*(1-pull);
    const z=end+2.28*advance+(h.boxFront-end-2.28-depth)*sin(a);
    const dip=level===0?.26*(1-t):.37*(1-t)+.36*sin(PI*t);
    return [side*x,h.box+level+mix(sy+.684*t,ry-dip,k),z];
  };
  // Inline the small rear fillets where they terminate in the flat
  // ground of the side panel. Both profiles are ordered bottom to top.
  const joined=boxProfile.map(([sy,dx,q],i)=>{
    const [ry,rz]=circleProfile[i];
    return [sy,-dx,ry,(i>=10&&i<=13)?.079:rz,q];
  });
  joined.push([1.032,.071,.66,.151,1.16],[1.07,.176,.694,.139,.62],[1.089,.259,.729,.071,.35]);
  function strip(rows:number[][],ink:number,finish:number){
    s.grid(48,rows.length-1,finish,(t,v)=>{
      const [sy,sz,ry,rz,q]=rows[Math.round(v*(rows.length-1))];
      return [path(t,sy,sz,ry,rz),shade(ink,q*(.8+.2*cos(t*PI*4)))];
    });
  }
  strip(joined.slice(0,3),0x4f2019,TIMBER);
  strip(joined.slice(2,10),gold,BRASS);
  strip(joined.slice(9,15),0xaa7038,BRASS);
  strip(joined.slice(14,19),gilt,BRASS);
  strip(joined.slice(18),oak,TIMBER);
  const pad=boxPad.map(([dx,y,q],i)=>{
    const a=-.16+PI*1.43*i/(boxPad.length-1);
    return [y,.163-dx,.739+.085*sin(a),.036+.085*cos(a),q];
  });
  strip(pad,garnet,VELVET);
  strip([pad[pad.length-1],[.7,-.02,.729,-.116,.52],[-.696,-.05,-.19,-.14,.31],joined[0]],oak,TIMBER);
  s.inFrame((x,y,z)=>path(.5+side*x/baySpan,y-.155,z-.002,-.181+y*.621,z+.078),()=>boxCarving(s));

  for (const [sy,ry,finish,c] of [[-.721,-.44,TIMBER,oak],[.01,-.024,VELVET,garnet]]) {
    // The flat inner lining needs only one centre line. This keeps the
    // combined circle within the 16-bit vertex range.
    s.grid(48,finish===VELVET?2:4,finish,(t,v)=>{
      const [x,y,z]=path(t,sy,-.124,ry,-.093);
      return [[mix(side*13.67,x,v),y,z],shade(c,.19+.47*sin(PI*v))];
    });
  }
}
