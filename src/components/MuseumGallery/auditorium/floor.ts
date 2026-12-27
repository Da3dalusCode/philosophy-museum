import {house as h, sides, rowCentre, curvedRow, stallsHeight, boxStep, apronEdge, stageY} from '../../../data/museum/museumAuditorium';
import {type Work, type Point, mix, shade, bell, gold, bronze, gilt, oak, umber, lamp, BRASS, TIMBER, CARPET, VELVET, PARQUET, abs, sin, cos, tau} from './craft';

function carpetLight(u:number,v:number) {
  const x=abs(u), z=v-curvedRow(Math.min(12,x));
  // Broad flood of light at the foot of the stage and at the two cross
  // aisles. The contact field is under the banks, never over the aisles.
  const cross=Math.max(bell((z+.8)/1.18),bell((z-8.65)/1.2));
  const open = Math.max(bell(x/1.04),bell((x-6.78)/.84),bell((x-12.21)/.99),cross);
  const rows = Math.min(1,Math.max(0,(z+10.32)*2),Math.max(0,(18.6-z)*1.45));
  return (.47+.32*bell(x/6)+.47*cross+.66*bell((v+13)/3)+.18*cos(v*1.43)) *
    (1-rows*(1-open)*.81)*(1-.53*bell((x-13.5)/.59));
}
export function orchestra(s:Work) {
  const segments=96, along=128;
  // The orchestra covers the public grade from the foyer to the apron.
  // At the two rear corners continue under the balcony parapet.
  s.grid(segments,along,CARPET,(a,b)=>{
    const u=mix(-13.8,13.8,a), v=mix(h.flat,h.crown,b);
    return [[u,stallsHeight(v),v],shade(0x682131,carpetLight(u,v))];
  });
  s.grid(58,12,CARPET,(a,b)=>{
    const u=mix(-13.8,13.8,a),v=mix(h.apron-1.64,h.flat,b);
    return [[u,h.bowl,v],shade(0x65202c,carpetLight(u,v)*(.34+.66*(1-bell((v-apronEdge(u))/.52))))];
  });
  s.grid(64,4,CARPET,(a,b)=>{
    const u=mix(-13.8,13.8,a),v=mix(h.crown,21.64,b);
    return [[u,0,v],shade(0x782433,(.96-.36*b)*(.6+.55*bell(u/3.8)))];
  });
  // Ribbon selvage, with a broken inner line marking each cross-aisle.
  for(const sign of sides){
    for(const [edge,end] of [[.94,1],[6.27,1],[7.18,-1],[11.94,1]]){
      for(const [d,w,c] of [[0,.032,0xc39765],[.073,.012,0xdfb978]]){
        s.grid(1,along,VELVET,(a,b)=>{
          const u=(edge+end*(d+w*a))*sign, v=mix(h.flat,h.crown,b);
          const z=v-curvedRow(u);
          return [[u,stallsHeight(v)+.004,v],shade(c,carpetLight(u,v)*(.72-.47*Math.max(bell((z+.8)/.83),bell((z-8.65)/.83))))];
        });
      }
    }
    // Removable seating platforms follow the sweep of each bank. Their
    // warm step lights point out into the aisle, below the arm rests.
    for(let i=0;i<h.rows;i++) for(const [x0,x1] of [[1.08,6.08],[7.4,i<2?9.22:i===2?11.05:11.74]]) {
      const z=(u:number)=>rowCentre(i)+curvedRow(u);
      const edge=(u:number)=>stallsHeight(z(u));
      s.grid(16,1,TIMBER,(a,b)=>{
        const u=mix(x0,x1,a);
        return [[sign*u,edge(u)+.003,z(u)+(b-.5)*.84],shade(0x301715,.4+.25*b)];
      });
      s.grid(16,1,TIMBER,(a,b)=>{
        const u=mix(x0,x1,a);
        return [[sign*u,mix(stallsHeight(z(u)-.42),edge(u)+.003,b),z(u)-.42],shade(oak,.27+.46*b)];
      });
      for(const x of [x0,x1]){
        const y=edge(x),v=z(x),u=sign*x;
        s.box(u,y+.035,v,.047,.126,.72,0x311719,TIMBER);
        s.box(u,y+.076,v,.056,.014,.624,bronze,BRASS);
        s.box(u,y+.046,v-.092,.061,.035,.215,0xffcf88);
      }
    }
  }
}

export function platform(s:Work) {
  // Satin maple deck and the concentric lines around two speaking positions.
  s.grid(96,48,PARQUET,(a,b)=>{
    const x=(a-.5)*h.wing*2,v=mix(h.rear,apronEdge(x),b);
    const dx=abs(x)-h.lectern,dz=v-h.lecternV;
    const cone=bell(dx/2.18)*bell(dz/1.85);
    const contact=bell(dx/.44)*bell(dz/.32)+.46*bell(dx/.59)*bell((dz+.55)/1.06);
    const edge=bell((h.wing-abs(x))/.94)+bell((v-h.rear)/1.32);
    const light=(.46+.339*b+.22*cone+.27*bell(x/4.6))*Math.max(.18,1-contact)*Math.max(.29,1-.76*edge);
    return [[x,stageY,v],shade(0xb97943,light)];
  });
  for(const [r,w] of [[.617,.014],[.667,.009],[.706,.017]]){
    for(const side of sides) s.grid(80,1,BRASS,(a,b)=>{
      const rad=r+b*w;
      return [[side*h.lectern+rad*cos(tau*a),stageY+.005,h.lecternV+rad*sin(tau*a)],bronze];
    });
  }
  for(const [z,w,c] of [[.07,.05,gilt],[.19,.018,bronze],[.31,.045,umber]]) s.grid(64,1,BRASS,(a,b)=>{
    const x=(2*a-1)*h.wing;
    return [[x,stageY+.004,apronEdge(x)-z-b*w],c];
  });
  for(const sign of sides) {
    const pt=(a:number,z:number,y:number):Point=>{
      const u=mix(h.apronHalf,h.wing,a);
      return [sign*u,stageY+y,apronEdge(u)+z];
    };
    s.grid(44,2,TIMBER,(a,b)=>[pt(a,0,(b-1)*h.stageRise),shade(oak,b===.5?1:.35)]);
    for(const [y,w,c] of [[-.055,.054,gilt],[-.15,.028,gold],[-.916,.037,gold],[-1.01,.045,bronze]])
      s.grid(48,1,BRASS,(a,b)=>[pt(a,.027,y+b*w),c]);
    for(let i=0;i<9;i++){
      const [x,y,z]=pt((i+.5)/9,.04,-.526);
      s.at(x,y,z,sign*Math.atan(.51*(i+.5)/9),()=>{
        s.framePanel(0,0,.018,.57,.63,.016,gold);
        s.flower(0,0,.02,.122,8,gilt);
        for(const j of [-1,1])s.leaf(.135*j,0,.02,j*.98+Math.PI/2,.208,.049,gold);
      });
    }
  }
  const width=2*h.apronHalf;
  s.box(0,stageY-h.stageRise/2,h.apron-.081,width,h.stageRise,.162,oak,TIMBER);
  for(const [y,w,c] of [[-.055,.054,gilt],[-.15,.028,gold],[-.916,.037,gold],[-1.01,.045,bronze]])
    s.box(0,stageY+y+w/2,h.apron+.012,width,w,.03,c,BRASS);
  for(let i=-5;i<=5;i++)s.at(i*width/11,stageY-.526,h.apron+.014,0,()=>{
    s.framePanel(0,0,.009,.615,.63,.016,gold);
    s.flower(0,0,.01,.122,8,gilt);
    for(const j of [-1,1])s.leaf(.135*j,0,.01,j*.98+Math.PI/2,.208,.049,gold);
  });
}

// First flight from the sound lock to the lower promenade.
export function boxStair(s:Work) {
  const mid=(h.returnV+25.81)/2, width=25.81-h.returnV;
  for(let i=1;i<=h.stairCount;i++) {
    const a=boxStep(i-1),b=boxStep(i),x=(a+b)/2,y=i*h.box/h.stairCount;
    s.box(x,y-.081,mid,a-b,.162,width,0x956640,TIMBER);
    s.box(a-.022,y-.022,mid,.043,.038,width,gold,BRASS);
    s.box(x+.003,y-.071,mid,a-b+.006,.155,2.41,0x7d2432,VELVET);
    for(const side of sides){
      s.box(x,y+.007,mid+1.13*side,a-b,.005,.037,gilt,BRASS);
      s.box(a-.004,y-.079,mid+1.4*side,.009,.026,.163,lamp);
    }
  }
  for(const z of [h.returnV+.25,25.49]){
    s.rod([boxStep(0),.97,z],[boxStep(h.stairCount),h.box+.97,z],.058,oak,TIMBER,12);
    for(let i=0;i<=h.stairCount;i++) {
      const x=boxStep(i), y=h.box*i/h.stairCount;
      s.turn(x,y,z,[[0,.055],[.1,.054],[.14,.022],[.35,.042],[.46,.033],[.81,.021],[.86,.041],[.98,.03]],gold,BRASS,9);
    }
  }
  s.box(-(h.stairEnd+13.77)/2,h.box-.114,mid,13.77-h.stairEnd,.228,width,0x722130,CARPET);
  s.box(-(h.boxSide+13.77)/2,h.box-.114,(h.boxFront+h.returnV)/2,13.77-h.boxSide,.228,h.returnV-h.boxFront,0x722130,CARPET);
  const v=h.boxFront;
  // Stop both walls below the deck so the carpet can turn into the loges.
  s.box(-(h.boxSide+13.77)/2,1.84,v,13.77-h.boxSide,4.87,.18,umber,TIMBER);
  s.box(-h.boxSide,1.84,(h.returnV+v)/2,.2,4.87,h.returnV-v,umber,TIMBER);
  s.box(-(h.stairEnd+h.stairStart)/2,2.65,h.returnV,h.stairEnd-h.stairStart,5.33,.26,0x4d241a,TIMBER);
}
