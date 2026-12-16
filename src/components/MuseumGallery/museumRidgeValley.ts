import {Color} from 'three';
import {BRASS, STONE, tint} from './museumAtriumSurface';
import {dark, gilt, gold, Inlay, tau, teal} from './museumRidgeCraft';

const copper = 0xc45928;
const hill = (x:number) => .218+.078*Math.sin(5*x-.1)+.058*Math.sin(9*x)+.023*Math.cos(23*x);
const base = (x:number) => -.017+.073*Math.cos(4*x+.3)+.014*Math.sin(18*x-.7);

// Distant peaks, snow, small bands of light, then two successive valleys.
function dawn(p:Inlay) {
  const light = new Color(0xffcc74), amber = new Color(0xc65b38);
  const evening = new Color(0x164559), night = new Color(0x06193a);
  p.grid(32,16,STONE,(u,v)=>{
    const x=3.09*(u-.5), y=1.76*v-.635;
    const shade = amber.clone().lerp(evening,Math.min(1,Math.max(0,(y-.09)*2.16)));
    shade.lerp(night,Math.min(1,Math.max(0,(y-.62)*2.1)));
    const glow = Math.max(0,1-Math.hypot((x+.11)*1.16,(y-.505)*1.48));
    return [[x,y,.057],shade.lerp(light,glow**1.67)];
  });
  for(let i=0;i<17;i++) {
    const x=-1.17+i*.14, y=.47+.072*Math.sin(i*.69)+.018*Math.cos(11*i);
    p.oval(x,y,.058,.17+.09*Math.sin(4*i),.008,i%3 ? 0xf4a75b : gilt,9);
  }
  const cx=-.118,cy=.552;
  for(let i=0;i<48;i++) {
    const a=tau*i/48, x=Math.cos(a), y=Math.sin(a);
    const length=i%2 ? .239 : .264;
    p.line(cx+.206*x,cy+.206*y,cx+length*x,cy+length*y,.059,.005,gold);
  }
  p.oval(cx,cy,.06,.184,.184,0xfff5ac,64);
  p.arc(cx,cy,.06,.195,.007,gilt);
  p.arc(cx,cy,.06,.269,.003,gold);
  // Two very small flocks give the cut peaks their scale.
  for(let i=0;i<7;i++) {
    const x=i<4 ? -.492-i*.071 : .017+.058*i, y=.716+.032*Math.sin(i*1.6)+.007*i;
    for(const side of [-1,1]) p.leaf(x,y,.061,side*.031,.013+side*.007,.082,dark);
  }
  const peaks=[-.47,.09,.22,.05,-.171,.084,-.16,.017,-.04,.139,.06,.17,.13];
  for(let i=0;i<peaks.length;i++) {
    const x=-1.389+i*.229,y=.404+peaks[i];
    const spread=Math.min(1.535-Math.abs(x),.331+.045*Math.sin(i*11)), z=.062+i*.00042;
    for(const side of [-1,1]) {
      p.grid(13,1,STONE,(u,v)=>{
        const roughness=Math.sin(u*Math.PI)*(.029*Math.cos(21*u+i)+.014*Math.sin(53*u));
        const shade=side<0 ? 0x9d6460 : 0x4c4a67;
        return [[x+u*side*spread,y-.383*(v?u:1)+(v?roughness:0),z],
          tint(shade,.61+.32*v+roughness*6-.18*u)];
      });
      const snow=i%3 ? .26 : .39;
      const edge=side*spread*snow;
      p.quad([x,y,z+.0001],[x+edge,y-.383*snow,z+.0001],
        [x+.46*edge,y-.207*snow,z+.0001],[x+.31*edge,y-.312*snow,z+.0001],
        side<0 ? 0xffdda5 : 0xabc6ce,side<0 ? 0xffad78 : 0x8d9bad,STONE);
      p.line(x,y-.012,x+edge*.26,y-.53*snow,z+.0002,.004,0xfdd199);
      p.line(x+edge*.31,y-.41*snow,x+edge*.61,y-.69*snow,z+.0002,.006,side<0?0xb77761:0x62627a);
    }
  }
  p.band(1.54,x=>hill(x)+.11,-.54,.07,0x974e47,82);
  p.band(1.54,x=>hill(-x)*.88,-.54,.073,0x47475b,79);
  p.band(1.54,x=>base(x)+.2,-.54,.075,0x145660,65);
  for(let i=0;i<10;i++) {
    const x=.086*i-.397, y=base(x)+.156, h=.062+.022*Math.sin(22*i);
    p.quad([x-.035,y,.078],[x+.035,y,.078],[x+.035,y+h,.078],[x-.035,y+h,.078],0xb66b48,0xffc573);
    p.quad([x-.042,y+h,.079],[x,y+h+.034,.079],[x+.042,y+h,.079],[x,y+h,.079],0x773424);
    p.line(x,y+h*.4,x,y+h*.78,.08,.013,0x563e37);
  }
  p.band(1.54,x=>base(x)+.17,-.57,.082,0x235042,72);
}

// Gilt edges on stippled foliage read as little branches when magnified.
function tree(p:Inlay,x:number,y:number,z:number,h:number,leaf:number) {
  p.line(x,y,x+.032*h,y+h*.826,z,.069*h,0x50281b);
  for(let i=0;i<6;i++) {
    const a=i*2.4+x*.62;
    const dx=h*.207*Math.cos(a), dy=h*(.707+.227*Math.sin(a));
    p.line(x+.02*h,y+.31*h,x+dx,y+dy,z,.029*h,0x744525);
    p.oval(x+dx,y+dy,z+.0009*i+.001,h*.189,h*.144,tint(leaf,.47+i*.12),9,STONE);
    p.arc(x+dx,y+dy,z+.0009*i+.0014,h*.189,.009*h,gold,.48,1.86,.77,0,7);
    for(let k=0;k<3;k++) {
      const xx=x+dx+(k-1)*h*.087,yy=y+dy+h*.036*Math.sin(i+x+k);
      p.line(xx,yy,xx+h*.026,yy+h*.04,z+.0009*i+.0016,h*.015,tint(0xacb55a,.56+i*.093));
    }
  }
}

function heron(p:Inlay) {
  const white=0xffedc4;
  for(const x of [-1.33,-1.286]) p.line(x,-.413,x+.018,-.311,.122,.007,gold);
  p.oval(-1.293,-.309,.124,.078,.037,white);
  p.leaf(-1.231,-.307,.125,-.179,-.044,.125,0xaac8c9);
  p.line(-1.231,-.306,-1.193,-.254,.126,.024,white);
  p.line(-1.193,-.254,-1.22,-.214,.126,.018,white);
  p.line(-1.22,-.214,-1.185,-.177,.126,.017,white);
  p.oval(-1.171,-.175,.127,.033,.018,white,10);
  p.oval(-1.164,-.173,.128,.006,.006,dark,6);
  p.leaf(-1.152,-.177,.127,.092,-.035,.082,gold);
}

function falls(p:Inlay) {
  for(let j=0;j<3;j++) {
    const z=.088+j*.002;
    p.grid(24,1,STONE,(u,v)=>{
      const x=-1.522+1.336*u, r=.032*Math.cos(12*x)+.018*Math.sin(41*x);
      return [[x,v ? r+.059-j*.107 : -.6,z],tint(j===0?0x4f7c69:0x47615b,.23+v*(.47+.26*Math.cos(x*21)))];
    });
  }
  for(let j=0;j<4;j++) {
    const x=-1.382+j*.172;
    tree(p,x,.002,.092,.208+.097*Math.sin(j+.1),j%2 ? 0x658241 : 0x216c64);
  }
  for(let i=0;i<20;i++) {
    const x=-1.485+.062*i,y=.022-.41*(.5+.5*Math.sin(i*1.851));
    p.oval(x,y,.093+i*.00013,.09,.038,i%2?0x3a5351:0x2c4644,7,STONE);
    p.oval(x-.013,y+.028,.0931+i*.00013,.066,.016,0x778553,8,STONE);
  }
  p.grid(4,8,0,(u,v)=>[[-.731+.128*v*v+(u-.5)*(.225-.179*v),.061+.103*v,.098],tint(0x92d7da,1-.46*v)]);
  // A ribbon broadens at the lip, runs over two rocks and breaks into spray.
  p.grid(16,12,0,(u,v)=>{
    const d=1-v;
    const x=-.728+(.218+.173*d*d)*(u-.5)+.017*Math.sin(d*4);
    const y=.073-d*.528-.009*Math.cos(u*3.9)*Math.exp(-d*5);
    const white=new Color(0xfffcde).lerp(new Color(0x26879a),.59+.23*Math.sin(56*u+3*d)+.15*Math.cos(14*u));
    return [[x,y,.099+.008*d],white];
  });
  p.grid(24,4,0,(u,v)=>[[-1.525+1.754*u,-.614+.18*v+.015*Math.cos(24*u),.108],
    tint(0x30868e,.49+.56*v)]);
  for(let i=0;i<38;i++) {
    const x=-1.43+1.446*(.5+.476*Math.sin(7.331*i)), y=-.593+.141*(.5+.5*Math.cos(2.813*i));
    p.line(x-.035,y,x+.045,y,.109,.002+.006*Math.sin(i*3.76)**2,i%3 ? 0x9ae2d5 : 0x154657);
  }
  for (let i=0;i<13;i++) {
    const x=-.72+.176*Math.cos(i*1.53);
    p.oval(x,-.444+.017*Math.sin(i*3.74),.11+.00018*i,.052,.027,0xe9fff1,8);
  }
  for(const [x,y,r] of [[-1.31,-.442,.164],[-1.413,-.511,.128],[-.203,-.491,.114],[-.09,-.458,.082]]) {
    p.oval(x,y,.114,r,r*.423,0x284849,9,STONE);
    p.oval(x,y+r*.213,.115,r*.781,r*.175,0x759e7a,8,STONE);
  }
  heron(p);
}

function pot(p:Inlay,x:number,y:number,h:number,z:number,clay:number) {
  p.grid(10,8,STONE,(u,v)=>{
    const shape=[.25,.295,.35,.37,.34,.268,.16,.145,.215];
    const a=(u-.5)*Math.PI, w=h*shape[Math.round(v*8)];
    return [[x+w*Math.sin(a),y+h*v,z+.005*Math.cos(a)],tint(clay,.24+.85*Math.cos(a+.446)**2)];
  });
  p.oval(x,y+h,z+.0051,h*.215,h*.034,0x472719,10);
  p.line(x-h*.334,y+h*.56,x+h*.334,y+h*.56,z+.006,.042*h,gold);
}

function kiln(p:Inlay) {
  // A path climbs from the kiln to the last house on the slope.
  p.grid(3,24,STONE,(u,v)=>{
    const x=.447+.126*Math.sin(7*v+.2)*(1-v);
    return [[x+(u-.5)*(.094-.073*v),-.498+v*.68,.087],tint(0xd29a4b,.71-.216*v)];
  });
  p.band(1.52,x=>-.535+.031*Math.sin(2*x),-.642,.109,0xe8a052,24);
  p.oval(.68,-.537,.112,.487,.039,0x653525,20);
  tree(p,1.29,-.508,.091,.753,0x5c842e);
  tree(p,1.061,-.498,.093,.47,0x4d6526);
  // Curved courses of fired clay. The shutter rides on two runners,
  // over an aperture already alight when the ridge is lowered.
  const x=.719;
  p.grid(24,12,STONE,(u,v)=>{
    const a=(u-.5)*Math.PI;
    const r=.317*Math.sqrt(1-v**4);
    return [[x+r*Math.sin(a),-.535+v*.503,.111+.008*Math.cos(a)],tint(0xd96032,.27+.91*Math.cos(a+.465)**2)];
  });
  for(let i=1;i<8;i++) {
    const y=-.536+i*.061, r=.317*Math.sqrt(1-(i*.061/.503)**4);
    p.line(x-r,y,x+r,y,.1194,.005,0x8d3522);
    for(let j=-2;j<=2;j++) {
      const xx=x+(j+(i%2 ? .4 : -.1))*.102;
      if(Math.abs(xx-x)<r) p.line(xx,y-.06,xx,y,.1195,.004,0x8d3522);
    }
  }
  p.box(x,-.059,.11,.106,.19,.027,copper,STONE);
  p.box(x,.016,.121,.155,.039,.024,0x76382b,STONE);
  p.box(x,.036,.124,.157,.008,.021,gold,BRASS);
  for(const y of [-.509,-.211]) p.box(x+.105,y,.122,.596,.018,.021,0x6b4330,BRASS);
  p.oval(x,-.353,.121,.142,.14,0x522419,20);
  p.oval(x,-.353,.123,.115,.123,0xc83c0b,20);
  p.oval(x,-.369,.125,.097,.09,0xf97816,20);
  for(let i=0;i<4;i++) {
    p.line(x-.076,-.411+.013*i,x+.076,-.421+.014*i,.126,.013,i%2?0x82301a:0xe8600c);
  }
  for(const [px,py,h] of [[1.236,-.531,.229],[1.124,-.559,.13],[1.364,-.566,.109],
    [.407,-.539,.136],[.337,-.563,.091]]) pot(p,px,py,h,.136,px<.4 ? teal : copper);
}

function potter(p:Inlay) {
  const skin=0xb25f36;
  p.oval(.21,-.544,.113,.129,.027,0x69342b,11);
  p.quad([.141,-.535,.125],[.283,-.535,.125],[.239,-.353,.125],[.177,-.353,.125],0xb23626,0xe85d28,STONE);
  p.line(.152,-.505,.271,-.505,.129,.01,gilt);
  p.line(.195,-.38,.192,-.521,.131,.014,0x892923);
  p.oval(.208,-.313,.12,.058,.102,0x0c7077,16,STONE);
  p.line(.18,-.26,.233,-.392,.128,.026,0xfbba45);
  p.line(.17,-.269,.135,-.334,.13,.029,skin);
  p.line(.135,-.334,.202,-.351,.13,.022,skin);
  p.oval(.207,-.353,.13,.02,.014,skin);
  p.line(.219,-.273,.219,-.207,.131,.036,skin);
  p.oval(.207,-.187,.134,.058,.071,0x191825);
  p.oval(.228,-.193,.136,.039,.059,skin);
  p.oval(.224,-.174,.137,.051,.058,0x211a23);
  p.oval(.169,-.173,.138,.033,.036,0x211a23);
  p.oval(.245,-.191,.14,.029,.044,0xd07a4a);
  p.oval(.266,-.189,.141,.016,.008,skin,5);
  p.oval(.261,-.18,.142,.005,.004,dark,7);
  p.oval(.214,-.209,.142,.009,.012,gilt,8);
  p.line(.173,-.147,.241,-.135,.143,.011,0xd84f1e);
}

export function* valley(p:Inlay) {
  dawn(p);
  yield;
  falls(p);
  yield;
  kiln(p);
  yield;
  potter(p);
  tree(p,-.217,-.437,.119,.484,0x2b6749);
}

export function arm() {
  const p=new Inlay();
  p.line(0,0,.092,-.026,0,.03,0xb25f36);
  p.line(.091,-.026,.18,.024,0,.023,0xcd7144);
  p.line(.153,-.02,.167,.01,.001,.009,gilt);
  p.oval(.182,.024,.002,.023,.014,0xd07a4a);
  p.line(.18,.032,.222,.059,.003,.011,0xd07a4a);
  p.oval(0,0,.004,.026,.024,teal);
  p.oval(0,0,.005,.014,.014,gold);
  return p;
}

export function kilnDoor() {
  const p=new Inlay();
  p.box(0,0,0,.302,.285,.012,dark,BRASS);
  for(const side of [-1,1]) {
    p.line(-.137,side*.123,.137,side*.123,.008,.011,gold,BRASS);
    p.line(side*.137,-.123,side*.137,.123,.008,.011,gold,BRASS);
  }
  p.arc(0,0,.008,.09,.011,gold);
  p.rosette(0,0,.009,.078,gold);
  p.oval(0,0,.013,.022,.022,gilt,12,BRASS);
  return p;
}

export function shutter(side:number) {
  const p=new Inlay();
  const top=(x:number)=>.153-.049*Math.cos(4*x)+.047*Math.sin(7*x+.38)+.053*Math.sin(4*x)-.021*Math.cos(9*x)+.049*Math.sin(15*x);
  for(let i=0;i<3;i++) {
    const height=(x:number)=>top(x)-.164*i+.048*Math.sin(i*3*x);
    const z=.154+.005*i;
    p.grid(48,1,STONE,(u,v)=>{
      const x=side*1.513*u;
      return [[x,v ? height(x) : -.61,z],tint([0x36877a,0x285f59,0x153f47][i],v ? 1 : .4)];
    });
    p.grid(48,1,BRASS,(u,v)=>{
      const x=side*1.513*u; return [[x,height(x)-v*.009,z+.001],i ? 0xab7532 : gold];
    });
    for(let j=0;j<12;j++) {
      const x=side*(.065+j*.119), y=height(x);
      for(let k=0;k<3;k++) {
        p.leaf(x,y-.114-.026*k,z+.001,-.04*side,.06,.145,i===2 ? 0x3c7770 : 0x539780);
      }
    }
  }
  tree(p,side*1.254,-.47,.167,.55,0x446834);
  tree(p,side*1.036,-.476,.17,.327,0x645f33);
  for(let j=0;j<8;j++) {
    const x=side*(.084+j*.17);
    p.leaf(x,-.562,.18,side*.097,.157,.139,teal);
    p.leaf(x,-.562,.18,-side*.08,.123,.134,0x679245);
    p.rosette(x,-.415+.031*Math.sin(j*2.1),.183,.041,j%3 ? gold : 0xe06238,6);
  }
  return p;
}
