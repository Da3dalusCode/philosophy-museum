import {AtriumSurface, BRASS, type Point, type Tint} from './museumAtriumSurface';

export const tau = Math.PI*2;
export const gold = 0xf5c881, bronze = 0x9f7041, walnut = 0x6c3f28, shade = 0x35211b, enamel = 0x142e32;

// The wall plane is local XY. Its normal points into the room. Assemble
// all four elevations and the ceiling into the same indexed surface.
export class Relief extends AtriumSurface {
  private x = 0;
  private z = 0;
  private dx = 0;
  private dz = 1;

  face(x: number, z: number, dx = 0, dz = 1) {
    this.x=x; this.z=z; this.dx=dx; this.dz=dz;
  }

  override grid(cols: number, rows: number, material: number, sample: (u:number,v:number) => [Point,Tint]) {
    super.grid(cols,rows,material,(u,v) => {
      const [[x,y,z],color] = sample(u,v);
      return [[this.x+x*this.dz+z*this.dx,y,this.z+z*this.dz-x*this.dx],color];
    });
  }

  ring(x:number,y:number,z:number,r:number,band:number,from=0,to=tau,color=gold) {
    this.grid(68,1,BRASS,(u,v) => {
      const angle=from+(to-from)*u;
      return [[x+(r+v*band)*Math.cos(angle),y+(r+v*band)*Math.sin(angle),z],color];
    });
  }

  star(x:number,y:number,z:number,r:number,ink=gold) {
    this.quad([x-r,y,z],[x,y+r*.255,z],[x+r,y,z],[x,y-r*.255,z],ink);
    this.quad([x,y-r*1.42,z],[x+.245*r,y,z],[x,y+r*1.42,z],[x-.245*r,y,z],ink);
  }

  // Small bespoke set of inscriptional capitals. A dark offset gives the
  // effect of raised metal letters without loading a font or a text atlas.
  title(text:string,cx:number,cy:number,z:number,height:number) {
    const spacing=.32;
    const width=(c:string)=>c==='I' ? .23 : c===' ' ? .33 : c==='·' ? .19 : c==='W'||c==='M' ? 1 : .72;
    const span=Array.from(text).reduce((sum,c)=>sum+width(c)+spacing,-spacing);
    for (const shadow of [true,false]) {
      let origin=cx-span*height/2;
      for (const c of text) {
        const w=width(c);
        const p=(a:number,b:number): Point => [origin+a*height*w,cy+(b-.5-(shadow ? .045 : 0))*height,z-(shadow ? .004 : 0)];
        const ink=shadow ? shade : 0xffdf9c;
        const s=this;
        function line(a:number,b:number,u:number,v:number,weight=.12) {
          const d=Math.hypot((a-u)*w,b-v);
          const dx=(v-b)*weight/(1.88*d*w),dy=(a-u)*w*weight/(1.88*d);
          s.quad(p(a-dx,b-dy),p(a+dx,b+dy),p(u+dx,v+dy),p(u-dx,v-dy),ink);
        }
        function bow(a:number,b:number,x:number,y:number,from=0,to=tau) {
          s.grid(Math.ceil((to-from)*4.5),1,0,(u,v)=>{
            const theta=from+u*(to-from);
            const weight=(v-.5)*(.094+.036*Math.abs(Math.cos(theta)));
            return [p(a+(x+weight/w)*Math.cos(theta),b+(y+weight)*Math.sin(theta)),ink];
          });
        }
        switch (c) {
          case 'A': line(0,0,.5,1,.085); line(.5,1,1,0); line(.17,.35,.83,.35,.077); break;
          case 'C': case 'G': bow(.5,.5,.5,.47,.62,tau-.62);
            if (c==='G') {line(.64,.467,1,.467,.083); line(.93,.47,.93,.212);}
            break;
          case 'D': line(0,0,0,1); line(0,.961,.4,.961); line(0,.039,.4,.039);
            bow(.4,.5,.6,.461,-tau/4,tau/4); break;
          case 'E': case 'L': line(0,0,0,1); line(0,.04,1,.04,.084);
            if (c==='E') {line(0,.96,1,.96,.084); line(0,.5,.843,.5,.077);} break;
          case 'F': line(0,0,0,1); line(0,.96,1,.96,.084); line(0,.5,.843,.5,.077); break;
          case 'H': line(0,0,0,1); line(1,0,1,1); line(0,.49,1,.49,.083); break;
          case 'I': line(.5,0,.5,1); line(-.2,.038,1.2,.038,.071); line(-.2,.962,1.2,.962,.071); break;
          case 'K': line(0,0,0,1); line(0,.424,.93,1,.085); line(.369,.651,1,0); break;
          case 'M': line(0,0,0,1,.086); line(0,.98,.52,.079); line(.5,.079,1,.98,.083); line(1,1,1,0); break;
          case 'N': line(0,0,0,1,.089); line(0,.98,1,.02); line(1,0,1,1,.089); break;
          case 'O': case 'Q': bow(.5,.5,.5,.47); if (c==='Q') line(.625,.213,1.079,-.079); break;
          case 'P': line(0,0,0,1); line(0,.96,.483,.96,.085); line(0,.485,.483,.485,.085);
            bow(.483,.7225,.421,.2375,-tau/4,tau/4); break;
          case 'R': line(0,0,0,1); line(0,.96,.483,.96,.085); line(0,.485,.483,.485,.085);
            bow(.483,.7225,.421,.2375,-tau/4,tau/4); line(.432,.484,1,0); break;
          case 'S': bow(.49,.727,.44,.239,.34,4.713); bow(.49,.262,.486,.226,tau*.55,tau*1.25); break;
          case 'T': line(0,.962,1,.962,.084); line(.5,.954,.5,0); break;
          case 'U': line(0,1,0,.323); bow(.5,.323,.5,.281,Math.PI,tau); line(1,.323,1,1); break;
          case 'V': line(0,1,.5,0); line(.5,0,1,1,.088); break;
          case 'W': line(0,1,.253,0); line(.253,0,.5,.815,.081); line(.5,.815,.747,0); line(.747,0,1,1,.081); break;
          case 'X': line(0,1,1,0); line(1,1,0,0,.091); break;
          case 'Y': line(0,1,.5,.512); line(.5,.512,1,1,.086); line(.5,.54,.5,0); break;
          case '2': bow(.466,.719,.443,.238,-.613,Math.PI); line(.835,.587,0,.042); line(0,.042,1,.042); break;
          case '6': bow(.5,.307,.461,.267); line(.044,.333,.141,.652); line(.141,.652,.62,1); break;
          case '?': bow(.486,.747,.4,.214,-Math.PI/2,Math.PI); line(.486,.533,.486,.277);
            line(.486,.128,.486,.01,.125); break;
          case '·': line(.5,.586,.5,.414,.168); break;
        }
        origin+=(w+spacing)*height;
      }
    }
  }
}
