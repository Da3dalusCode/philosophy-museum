import {BRASS, STONE, tint} from './museumAtriumSurface';
import {Relief} from './museumFinalOrnament';
import {Inlay, gilt, gold, tau} from './museumRidgeCraft';

// The engraved capitals and the small enamels use the same indexed surface.
// The model has no downloaded images, text atlases or per-portrait textures.
export class Goldwork extends Inlay {
  title=Relief.prototype.title;
  star=Relief.prototype.star;
  scroll(text:string,x:number,y:number,z:number,w:number,h:number,ink:number,letter:number) {
    this.box(x,y,z,w,h,.018,0x542c28);
    this.box(x,y,z+.01,w-.006,h-.006,.011,gold,BRASS);
    this.box(x,y,z+.018,w-.032,h-.032,.009,ink,STONE);
    for (const side of [-1,1]) {
      this.line(x-w*.5+.012,y+side*(h*.5-.005),x+w*.5-.012,y+side*(h*.5-.005),z+.018,.008,gilt);
      this.oval(x+side*(w*.5-.042),y,z+.024,.01,.01,gilt,8);
    }
    this.title(text,x,y,z+.032,letter);
  }
}

const ink=0x191426, amber=0xe59946, cream=0xffe5ae, copper=0x9d4121;
export type Beast='LION'|'DOG'|'DONKEY';

// Closed eyes are engraved in the portrait itself. The open ones rise over
// them, with the two little highlights appearing as the lids part.
export function eyes(p:Goldwork,beast:Beast,closed:boolean) {
  const span=beast==='DONKEY' ? .077 : .093;
  for(const side of [-1,1]) {
    const x=side*span;
    if (closed) {
      p.arc(x,0,.055,.034,.011,ink,Math.PI,Math.PI,.42,0,10);
      p.line(x+side*.028,-.009,x+side*.047,.003,.055,.009,ink);
    } else {
      p.oval(x,0,.056,.037,.030,ink,16);
      p.oval(x,0,.057,.03,.022,beast==='LION' ? 0xffd75c : cream,16);
      p.oval(x+.002,.002,.058,.018,.023,0x1b1725,14);
      p.oval(x-.005,.011,.059,.007,.008,0xfff9d4,9);
      p.line(x+side*.026,.013,x+side*.044,.023,.058,.009,ink);
    }
  }
}

// Amber, lapis and red glass. Staggered facets catch the light along the
// crest of each lock. The nose and ears sit proud of the roundel.
function lion(p:Goldwork) {
  for(let i=0;i<26;i++) {
    const a=tau*i/26,x=Math.cos(a),y=Math.sin(a);
    p.leaf(.085*x,.085*y+.034,.022,.226*x,.226*y,.224,i%2 ? 0xbd4a21 : 0xe17526,BRASS);
    p.leaf(.135*x,.135*y+.034,.026,.161*x,.161*y,.123,i%2 ? 0xd78330 : amber);
  }
  for (const side of [-1,1]) {
    p.oval(side*.156,.152,.031,.063,.058,amber);
    p.oval(side*.156,.152,.032,.044,.038,copper);
  }
  p.oval(0,.038,.034,.171,.178,amber,26);
  p.oval(0,-.132,.035,.075,.062,cream);
  p.oval(0,-.096,.036,.087,.061,ink);
  for(const side of [-1,1]) {
    p.leaf(.032*side,.181,.038,.11*side,-.159,.18,0xfbd078);
    p.oval(.05*side,-.072,.04,.076,.064,cream,20);
    p.line(side*.039,.05,side*.132,.081,.042,.015,0x6a301c);
    for(let i=0;i<3;i++) {
      p.oval(side*(.076-.023*(i%2)),-.057-.017*i,.043,.0055,.0055,copper,7);
      p.line(side*.09,-.081-.014*i,side*.191,-.059-.034*i,.044,.004,cream);
    }
  }
  p.quad([-.021,0,.046],[.021,0,.046],[.045,-.036,.046],[-.045,-.036,.046],0xffcf82);
  p.quad([-.054,-.036,.047],[.054,-.036,.047],[.014,-.078,.048],[-.014,-.078,.048],ink);
  p.line(-.028,-.042,.018,-.042,.049,.005,0xe39b80);
}

function dog(p:Goldwork) {
  p.oval(0,-.127,.023,.155,.135,cream);
  p.arc(0,-.095,.026,.151,.034,0xb52e31,Math.PI,Math.PI,.68);
  p.pin(0,-.211,.027,.029);
  for(const side of [-1,1]) {
    p.grid(12,5,0,(u,v)=>{
      const a=u*Math.PI*1.22,w=(2*v-1)*.072*(.18+.82*Math.sin(u*Math.PI)**.43);
      return [[side*(.142+Math.sin(a*.78)*.107+w),.192-.322*u+.12*w,.033+.008*Math.sin(Math.PI*v)],
        tint(0x87452b,.46+v*.55+.7*Math.sin(u*Math.PI))];
    });
    p.leaf(side*.161,.157,.042,side*.078,-.19,.095,0xca6d2e);
  }
  p.oval(0,.047,.042,.18,.181,0xc6712d,28);
  p.oval(0,-.078,.043,.116,.101,cream);
  for(const side of [-1,1]) {
    p.oval(.092*side,.031,.044,.067,.082,0x7b3926);
    p.oval(.092*side,.063,.045,.043,.016,0xfdce8a);
    p.oval(.05*side,-.077,.046,.075,.055,0xffeeca);
    p.line(.077*side,-.117,.015*side,-.14,.048,.008,0x652e22);
  }
  p.quad([-.016,.218,.047],[.016,.218,.047],[.052,-.051,.047],[-.052,-.051,.047],cream);
  p.oval(0,-.05,.051,.059,.044,ink,18);
  p.oval(-.012,-.035,.052,.023,.007,0xa5a1b6,12);
  p.line(0,-.07,0,-.138,.052,.008,ink);
  p.oval(0,-.153,.053,.032,.041,0xdc624f,15);
}

function donkey(p:Goldwork) {
  const grey=0xada9a1;
  for(const side of [-1,1]) {
    p.leaf(.07*side,.054,.026,.11*side,.244,.21,grey);
    p.leaf(.07*side,.066,.03,.106*side,.208,.143,0xb77368);
    p.leaf(.09*side,.074,.034,.129*side,.05,.25,0x827778);
  }
  p.oval(0,.012,.034,.143,.151,grey,24);
  p.oval(0,-.093,.035,.107,.105,grey);
  p.oval(0,-.13,.038,.125,.087,cream,21);
  for(const side of [-1,1]) {
    p.oval(side*.064,-.119,.04,.021,.025,0x584548);
    p.oval(side*.061,-.124,.041,.011,.011,ink);
    p.line(.043*side,.053,.116*side,.064,.045,.011,0x534046);
  }
  p.arc(0,-.148,.046,.056,.008,0x584542,Math.PI+.4,Math.PI-.8,.45,0,12);
  p.leaf(0,-.048,.042,0,.176,.123,cream);
  for(let i=0;i<6;i++) p.leaf(-.058+.019*i,.103,.046,.029+.008*i,.078+.043*Math.sin(.6*i),.173,0x4d4141);
}

export function cameo(beast:Beast) {
  const p=new Goldwork();
  const enamel=beast==='LION'?0x801d35:beast==='DOG'?0x06716d:0x394394;
  p.turning(0,0,-.014,[[0,.381],[.008,.405],[.022,.405],[.029,.394],[.029,.36]],gold,'z',BRASS,42);
  p.oval(0,0,.01,.385,.385,enamel,52,STONE);
  p.arc(0,0,.016,.395,.009,gilt);
  p.arc(0,0,.016,.349,.009,gold);
  p.arc(0,0,.016,.378,.011,0x482420);
  for(let i=0;i<36;i++){
    const angle=tau*i/36;
    const x=.367*Math.cos(angle),y=.367*Math.sin(angle);
    if(i%3) p.oval(x,y,.018,.005,.005,gilt,5);
    else p.star(x,y,.018,.015,gilt);
  }
  if (beast==='LION') lion(p);
  if (beast==='DOG') dog(p);
  if (beast==='DONKEY') donkey(p);
  eyes(p,beast,beast!=='DONKEY');
  p.scroll(beast,0,-.321,.051,.675,.154,ink,.083);
  return p;
}
