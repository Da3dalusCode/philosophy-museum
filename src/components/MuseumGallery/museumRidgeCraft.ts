import {BRASS, STONE, TIMBER, tint, type Tint} from './museumAtriumSurface';
import {Cabinet,Contact} from './museumInstrumentCabinet';

export const tau = 2*Math.PI;
export const gold = 0xefb862, gilt = 0xffe7a6, teal = 0x126364, dark = 0x0c2530;
const copper = 0x9e5228, red = 0x8a2b21, wood = 0x55281e;

// Small pieces of inlay, batched with the plate to which they belong.
// Layers run from the sky at 57 mm to the two handles at 267 mm.
export class Inlay extends Cabinet {
  line(x:number,y:number,u:number,v:number,z:number,w:number,ink:Tint,finish=0) {
    const scale = w/(2*Math.hypot(x-u,y-v)), dx = (v-y)*scale, dy = (x-u)*scale;
    this.quad([x-dx,y-dy,z],[x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],ink,ink,finish);
  }
  oval(x:number,y:number,z:number,rx:number,ry:number,ink:Tint,steps=16,finish=0) {
    this.grid(steps,1,finish,(u,v)=>[
      [x+v*rx*Math.cos(u*tau),y+v*ry*Math.sin(u*tau),z],tint(ink,v ? .83 : 1.13),
    ]);
  }
  leaf(x:number,y:number,z:number,dx:number,dy:number,w:number,ink:Tint,finish=0) {
    this.grid(4,2,finish,(u,v)=>{
      const cross = w*Math.sin(u*Math.PI)*(2*v-1);
      return [[x+dx*u-dy*cross, y+dy*u+dx*cross,z+.003*Math.sin(Math.PI*v)],tint(ink,.4+.61*u+.37*v)];
    });
  }
  band(width:number,height:(x:number)=>number,base:number,z:number,ink:Tint,steps:number) {
    this.grid(steps,1,STONE,(u,v)=>{
      const x = width*(2*u-1);
      return [[x,v ? height(x) : base,z],tint(ink,v ? 1 : .31)];
    });
  }
}

function pillar(p:Inlay, side:number) {
  const x=side*1.571;
  p.box(x,.18,.132,.186,1.7,.192,wood,TIMBER);
  p.box(x,.188,.195,.15,1.68,.073,red,STONE);
  for (const dir of [-1,1]) {
    p.box(x+dir*.079,.17,.229,.016,1.719,.018,gold,BRASS);
    p.box(x+dir*.051,.17,.228,.007,1.719,.014,copper,BRASS);
  }
  for (let i=0;i<8;i++) {
    const y=-.554+i*.213;
    for (const dir of [-1,1]) p.leaf(x,y,.234,dir*.04,.081,.145,gold,BRASS);
    p.leaf(x,y,.234,0,.128,.123,teal,BRASS);
    p.oval(x,y-.019,.235,.018,.018,gilt,8);
  }
}

function vault(p:Inlay) {
  // A cusped arch, cut through the face of a pair of gilt spandrels.
  const arch=(u:number,h:number) => {
    const a = Math.PI*u, scallop = .069*Math.abs(Math.sin(9*a));
    return [(1.479+h+scallop)*Math.cos(a), .37+(.614+h+scallop)*Math.sin(a)];
  };
  p.grid(108,1,STONE,(u,v)=>{
    const [x,y] = arch(u,0);
    return [[v ? x : 1.581*Math.cos(u*Math.PI),v ? y : 1.142,.219],tint(red,.64+.45*v)];
  });
  for (const [offset,w,z,ink] of [[-.014,.04,.221,copper],[-.011,.012,.223,gilt],[.026,.012,.222,gold],[.063,.006,.224,gold]]) {
    p.grid(108,1,BRASS,(u,v)=>{
      const [x,y]=arch(u,offset+v*w);
      return [[x,y,z],ink];
    });
  }
  for (const side of [-1,1]) {
    const x=side*1.336,y=.932;
    p.oval(x,y,.226,.152,.152,dark,32);
    p.arc(x,y,.227,.144,.015,gold);
    p.rosette(x,y,.229,.124,gold,12);
    p.pin(x,y,.235,.03);
    for(let i=0;i<6;i++) {
      const xx=side*(.592+i*.105),yy=1.095-.056*(i/6)**2;
      p.leaf(xx,yy,.226,side*.082,-.056-.018*i,.136,gold,BRASS);
    }
  }
}

function crest(p:Inlay) {
  // A pierced brass fan catches the light above the two openings. A broad
  // profile at the wall narrows to the turned tips and raised enamel.
  for (const side of [-1,1]) {
    const x=side*1.565;
    p.turning(x,1.185,.131,[[0,.077],[.037,.077],[.061,.037],[.12,.062],
      [.153,.046],[.167,.022],[.232,.001]],gold,'y',BRASS,12);
    p.grid(44,2,BRASS,(u,v)=>{
      const y=.044+.132*(1-u)+.04*Math.sin(2*tau*u+.22);
      return [[side*(.25+1.243*u),1.187+v*y,.114+.021*Math.sin(v*3)],tint(teal,.55+v)];
    });
    p.grid(44,1,BRASS,(u,v)=>{
      const y=.044+.132*(1-u)+.04*Math.sin(2*tau*u+.22);
      return [[side*(.25+1.243*u),1.186+y-.015*v,.135],gold];
    });
    for(let i=0;i<9;i++) {
      const u=.087+i*.097;
      p.leaf(side*(.25+1.243*u),1.205,.14,side*.084,
        .03+.082*(1-u)+.035*Math.sin(2*tau*u+.22),.111,i%2?gold:gilt,BRASS);
    }
    // Wall brackets below the two winding wheels.
    p.box(side*1.252,-1.518,.117,.309,.073,.221,wood,TIMBER);
    p.box(side*1.252,-1.513,.14,.288,.019,.202,gold,BRASS);
    p.turning(side*1.252,-1.739,.115,[[0,0],[.047,.031],[.057,.055],[.097,.072],
      [.145,.051],[.188,.101]],gold,'y',BRASS,14);
  }
  for(let i=-5;i<=5;i++) {
    const angle=i*.299;
    const x=.451*Math.sin(angle),y=.399*Math.cos(angle);
    p.leaf(0,1.19,.167,x,y,.174,gold,BRASS);
    p.leaf(0,1.197,.173,x*.91,y*.91,.13,i%2?teal:red,BRASS);
    p.leaf(0,1.2,.178,x*.66,y*.66,.075,gilt,BRASS);
  }
  p.arc(0,1.189,.184,.135,.026,gold,0,Math.PI);
  p.pin(0,1.2,.18,.047);
}

export function* cabinet(p:Inlay) {
  p.box(0,-.151,.028,3.327,2.635,.056,wood,TIMBER);
  p.box(0,1.107,.133,3.372,.144,.185,teal,STONE);
  p.box(0,1.164,.220,3.456,.062,.059,copper,BRASS);
  p.box(0,1.156,.252,3.461,.011,.01,gilt,BRASS);
  p.box(0,1.115,.228,3.39,.014,.012,gold,BRASS);
  for (const side of [-1,1]) {
    pillar(p,side);
    yield;
  }
  vault(p);
  yield;
  crest(p);
  yield;
  // The sliding ridges disappear into a hollow walnut plinth. The two
  // wheels remain visible, each geared to the movement of its own side.
  p.box(0,-1.023,.193,3.326,.892,.057,wood,TIMBER);
  p.box(0,-1.019,.219,3.196,.713,.025,dark,STONE);
  for(const y of [-.628,-1.427]) {
    p.box(0,y,.209,3.41,.112,.081,copper,BRASS);
    p.box(0,y+.028,.242,3.415,.021,.036,gold,BRASS);
    p.box(0,y-.029,.242,3.415,.009,.023,gilt,BRASS);
  }
  p.box(0,-1.026,.227,1.802,.437,.022,teal,BRASS);
  for(const side of [-1,1]) {
    const x=side*1.245;
    p.oval(x,-1.025,.232,.291,.291,0x081619,36);
    p.arc(x,-1.025,.233,.30,.016,gold);
    p.arc(x,-1.025,.234,.279,.005,gilt);
    p.box(side*1.593,-1.018,.227,.058,.728,.03,red,STONE);
    p.box(side*.905,-1.026,.236,.023,.452,.02,gold,BRASS);
    p.box(0,-1.026+side*.217,.236,1.821,.013,.02,gold,BRASS);
    for (const edge of [-1,1]) {
      p.rosette(side*1.58,-1.025+edge*.297,.242,.055,gold);
    }
  }
  for(const side of [-1,1]) {
    const y=-1.026+side*.172;
    p.line(-.74,y,.74,y,.24,.006,gold);
    p.rosette(0,y,.242,.035,gilt,6);
    for(let i=0;i<12;i++) {
      const x=(i-5.5)*.143;
      p.leaf(x,-1.026+side*.247,.233,.059,side*.067,.2,gold,BRASS);
      p.leaf(x,-1.026+side*.247,.233,-.059,side*.067,.2,copper,BRASS);
    }
  }
}

export function shade() {
  const p=new Contact();
  const edges=[[-1.89,0],[-1.79,.32],[-1.65,.81],[1.65,.81],[1.73,.3],[1.835,0]];
  const bands=[[-1.78,0],[-1.58,.42],[-1.45,.79],[1.16,.67],[1.21,.2],[1.31,0]];
  p.grid(5,5,(u,v)=>{
    const [x,a]=edges[Math.round(u*5)], [y,b]=bands[Math.round(v*5)];
    return [[x,y,.002],a*b];
  });
  return p;
}

export function wheel() {
  const p=new Inlay();
  p.arc(0,0,.003,.202,.038,copper);
  p.arc(0,0,.004,.206,.01,gilt);
  p.arc(0,0,.006,.177,.006,gold);
  for(let i=0;i<24;i++) {
    const a=i*tau/24, x=Math.cos(a), y=Math.sin(a);
    p.line(.214*x,.214*y,.246*x,.246*y,.003,.026,gold,BRASS);
    if (i%3) continue;
    p.leaf(0,0,.005,x*.184,y*.184,.12,i ? gold : 0xeb6930,BRASS);
  }
  p.oval(0,0,.01,.063,.063,teal);
  p.arc(0,0,.011,.06,.009,gold);
  p.pin(0,0,.011,.033);
  p.oval(.20,0,.012,.026,.026,0xa3381e);
  p.oval(.20,0,.013,.013,.013,gilt);
  return p;
}
