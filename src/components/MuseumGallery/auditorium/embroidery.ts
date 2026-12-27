import {MUSEUM_TEXTURE_SPECS} from '../../../data/museum/museumTexturePolicy';

// Original drawing for the stage valance. Like the painted ornament in
// Paris, the palm, sun, cords and borders share one plane of woven cloth.
// Local drawing coordinates run outwards from the middle seam.
type Pen = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
const {sin,cos,PI}=Math,turn=2*PI;
const ink=(q:number)=>'rgb('+q+',0,0)';

function painter(c:Pen) {
  const line=(d:string,q:number,w=1)=>{
    c.lineWidth=w;
    c.strokeStyle=ink(q);
    c.stroke(new Path2D(d));
  };
  const wash=(d:string,q:number)=>{
    c.fillStyle=ink(q);
    c.fill(new Path2D(d));
  };
  const disk=(x:number,y:number,r:number,q:number,stroke=0)=>{
    c.beginPath();
    c.arc(x,y,r,0,turn);
    if(stroke){c.strokeStyle=ink(q);c.lineWidth=stroke;c.stroke()}
    else {c.fillStyle=ink(q);c.fill()}
  };
  const part=(x:number,y:number,k:number,angle:number,draw:()=>void)=>{
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(k,k);
    draw();
    c.restore();
  };
  function rosette(x:number,y:number,r:number){
    part(x,y,r/27,0,()=>{
      disk(0,0,26,53);
      for(let j=0;j<10;j++){
        c.rotate(turn/10);
        wash('M0 -4 Q-13 -18 0 -24 Q12 -19 0 -4',114);
        line('M0 -8 Q-6 -16 0 -22',158,2);
        line('M0 -9 L1 -19',71,1.4);
      }
      disk(0,0,8,74); disk(-1,-2,5,146); disk(0,0,25,132,2);
    });
  }
  function fringe(){
    wash('M-35 -1 Q-32 32 0 43 Q32 32 35 -1Z',40);
    for(let i=-2;i<=2;i++)part(0,1,1,i*.558,()=>{
      wash('M0 3 Q-14 25 0 29 Q13 25 0 3',111);
      line('M0 4 Q-10 21 0 28',149,2.1);
      line('M0 6 L1 24',70,2.2);
    });
    for(const [y,q,w] of [[2,57,11],[0,112,9],[-4,158,2],[5,78,2]]) {
      part(0,y,1,0,()=>line('M-35 0 Q-33 31 0 39 Q33 31 35 0',q,w));
    }
    for(let i=-6;i<=6;i++)disk(i*5.2,38-i*i*.65,1.63,153);
    rosette(0,1,8.2);
    wash('M-34 17 Q-29 28 -28 42 L-42 42Z',121);
  }
  function tassel(x:number,y:number,h:number) {
    line('M'+x+' '+y+'v'+h,54,6);
    line('M'+(x-1)+' '+y+'v'+h,115,2);
    part(x,y+h,1,0,()=>{
      wash('M-3 0L-8 9L-5 14L-13 51Q0 58 13 51L5 14L8 9L3 0Z',50);
      for(let k=-3;k<=3;k++)line('M'+k+' 13L'+k*3.5+' 49',96+34*cos(k),2.2);
      disk(0,10,8,76);disk(-2,8,4,146);
      line('M-7 18 Q0 21 7 18 M-12 45 Q0 49 12 45',137,3);
    });
  }
  function scroll(x:number,y:number,k:number,a:number){
    part(x,y,k,a,()=>{
      const d='M-5 67C-82 21 -24 -71 21 -28 C51 -1 11 36 -4 13C-13 -1 7 -9 8 3';
      line(d,17,12);line(d,94,7.5);line(d,174,2.4);
      for(let i=0;i<5;i++)part(-18-i*4,55-i*11,1,i*.09,()=>{
        wash('M0 1 Q-22 3 -31 -16 Q-17 -5 -5 -12 L0 1',97);
        line('M0 0 Q-19 -2 -29 -15',143,1.7);
      });
      rosette(7,6,10);
    });
  }
  function weave(){
    c.fillStyle=ink(24);
    c.fillRect(-900,434,1800,726);
    for(let i=-11;i<=11;i++)for(let j=0;j<7;j++){
      part(i*88+(j%2)*44,505+j*56,1,0,()=>{
        line('M0 -54Q-9 -18 -44 0Q-13 13 0 54Q14 11 44 0Q13 -11 0 -54Z',43,2.58);
        disk(0,0,4.3,52);
        for(let i=0;i<4;i++){
          c.rotate(PI/2);
          line('M0 -3Q-10 -13 0 -18 Q10 -12 0 -3',36,2);
        }
      });
    }
  }
  function border(){
    const d='M0 509 C572 509 809 505 861 645 Q878 679 878 757L878 1047';
    line(d,46,78);line(d,88,65);line(d,65,51);line(d,93,3);
    for(let i=0;i<14;i++)scroll(i*57,508+47*(i/13)**4,.42,.613);
    const edge='M-3 784Q78 784 158 736 L625 736 L625 753 L688 753 L688 789 L732 789 L732 1002 Q783 1104 836 1002 L843 690';
    line(edge,49,92);line(edge,99,81);line(edge,54,69);line(edge,98,51);
    for(let i=0;i<20;i++){
      const x=183+i*23;
      part(x,731,1,0,()=>{
        wash('M0 0L-10 -22Q0 -17 0 -35Q4 -22 11 -21Z',90);
        line('M0 0L1 -33',131,2.2);
        disk(0,-7,2,157);
      });
    }
    for(let i=0;i<8;i++)part(161+i*64,793,.928,0,fringe);
    for(let i=0;i<3;i++)part(65*i,849-10*i*i,.961,-.271*i,fringe);
    for(const [i,q,w] of [[1,59,14],[0,118,10],[-5,157,1],[4,72,2]]){
      part(0,i,1,0,()=>line('M-3 844 Q95 844 171 785 L642 785 L642 804 L681 804 L681 1024 Q769 1168 861 1023',q,w));
    }
    for(let i=0;i<8;i++){
      const x=636+((i%2)-.5)*21,y=812+i*26;
      rosette(x,y,14);
      part(665,y,.72,-PI/2,fringe);
      part(864,y,.69,PI/2,fringe);
    }
    for(let i=0;i<=6;i++)part(767+75*sin((i-3)*.406),1003+64*cos((i-3)*.406),.56,-(i-3)*.406,fringe);
    wash('M705 762 Q702 723 737 706 L815 706 Q837 738 830 778 L822 983 Q773 1081 724 976 Z',37);
    for(let i=0;i<4;i++)scroll(776+(i%2?8:-6),752+68*i,1.04-i*.055,i%2?PI*.88:-.031);
    for(let i=0;i<11;i++){
      const side=i%2===0?1:-1;
      scroll(776+side*41,738+24*i,.411+cos(i*3.2)*.096,side*1.5);
      rosette(776-side*33,744+24*i,7);
    }
    rosette(778,1003,23);
    for(let i=0;i<12;i++){
      const x=157+39*i;
      scroll(x,760,.301,PI/2);
    }
    rosette(641,795,26);rosette(698,761,23);rosette(178,781,21);
  }
  function swags(){
    for(const d of [
      'M174 532 C283 605 343 650 409 568',
      'M184 562 Q391 914 602 553',
      'M193 552 Q382 692 603 552',
      'M605 552 Q693 664 814 609',
      'M609 553 Q703 724 817 608',
    ]){
      for(const [y,q,w] of [[3,14,4],[0,79,2.7],[-1,126,1],[-8,68,2]])
        part(0,y,1,0,()=>line(d,q,w));
    }
    for(const [x,y,h] of [[317,608,42],[405,607,51],[606,551,94],[811,608,64]]){
      tassel(x,y,h);
      rosette(x,y,13);
    }
    for(const [x,y] of [[398,724],[505,594],[702,650]]){
      rosette(x,y,17);
      for(const sign of [-1,1])line('M'+x+' '+y+'q'+sign*23+' 20 '+sign*38+' -11',88,5);
    }
  }
  function palms(){
    for(const [x,y,scale,angle] of [[57,643,1,-.12],[119,647,.78,.124],[124,706,.662,.432],[29,619,.58,-.44]]){
      part(x,y,scale,angle,()=>{
        for(let j=0;j<18;j++){
          const n=(j%2===0?1:-1)*(12*(1-j/19));
          const a=216+j*9, b=-139+6.9*j;
          const d='M'+(iShift(j))+' 0 Q'+a+' '+(b+n*.5)+' '+(a+123)+' '+b+
            ' Q'+a+' '+(b+n+38)+' 0 3Z';
          wash(d,j%3===0?51:74);
          line(d,19,3.47);
          line('M9 0 Q'+a+' '+(b+.6*n)+' '+(a+119)+' '+b,114+36*cos(j*1.35),3.73);
        }
        line('M0 0Q115 -70 398 -74',81,4);
      });
    }
    function iShift(n:number){return n*2-5}
  }
  function cartouche(){
    rosette(191,620,34);
    rosette(191,728,31);
    tassel(191,745,37);
    const outline='M100 625H267V646C303 642 310 702 267 702V724H96Z';
    wash(outline,121);line(outline,61,9);line(outline,163,4);
    line('M112 639H250V710H112',78,3);
    line('M112 644H246V706H112',156,2);
    rosette(274,674,17);
  }
  function sun(){
    part(0,676,1,0,()=>{
      // Ring of beads impressed into the border, with split rays.
      for(const [r,q] of [[138,32],[133,133],[129,86],[118,56],[114,156],[88,88]])disk(0,0,r,q);
      for(let j=0;j<72;j++){
        c.rotate(turn/72);
        disk(0,-124,3.15,142); disk(-.61,-125,1.76,179);
      }
      for(let j=0;j<12;j++){
        c.rotate(turn/12);
        wash('M-11 -16L-9 -78L-4 -94L0 -101L5 -92L11 -78L10 -17Z',186);
        wash('M4 -27 L21 -82 L18 -59L13 -27Z',98);
        for(let k=-2;k<=2;k++){
          const q=k*4.35;
          line('M'+q+' -24 L'+(q*.69)+' -84',144+51*cos(2.1*k),2);
        }
      }
      disk(0,0,47,105,1.54);
      function inscription(text:string,r:number,size:number,q:number) {
        c.font=size+'px Georgia, serif'; c.fillStyle=ink(q);
        for(let j=0;j<text.length;j++)
          part(0,0,1,j*turn/text.length-.857,()=>c.fillText(text[j],0,-r));
      }
      inscription('ACADEMIE NATIONALE DE MUSIQUE • ',92,18.4,53);
      inscription('NEC PLURIBUS IMPAR ',30,12.6,57);
      disk(0,0,23,61);
      disk(0,0,17,142);
      // A small sun mask worked into the centre of the weave.
      for(let j=0;j<14;j++)part(0,0,1,turn*j/14,()=>line('M0 -17Q-7 -20 0 -24T0 -20',116,3));
      for(const sign of [-1,1])part(0,-4,1,0,()=>{
        c.scale(sign,1);
        line('M2 0 Q7 -4 12 -1 M4 3 Q7 6 11 3 M5 14 Q3 12 0 13',81,2.34);
        line('M2 -2 Q8 -7 13 -2 M5 6 Q12 11 12 6',185,1.82);
        line('M1 0 Q3 7 0 10 L5 10',217,1.9);
      });
      line('M-31 123Q0 105 31 123',91,6);
      for(let i=-3;i<=3;i++)part(6*i,127,1,i*.28,()=>line('M0 1L0 -18',134,5));
    });
  }
  function draw(){
    c.lineCap='round';
    c.lineJoin='round';
    c.textBaseline='middle';
    c.textAlign='center';
    weave();
    for(const sign of [-1,1]){
      c.save();
      c.scale(sign,1);
      border();
      swags();
      palms();
      cartouche();
      c.restore();
    }
    c.fillStyle=ink(37);
    c.font='bold 33px Georgia, serif';
    c.fillText('ANNO',-192,677,93);
    c.fillText('1669',192,677,84);
    sun();
  }

  // The unused portion inside the opening carries the repeating silk
  // pattern. The same roses, palms and scrolls recur along the train.
  function brocade(){
    c.fillStyle=ink(39);
    c.fillRect(-482,909,964,224);
    // Staggered palmettes with two sizes of flowering acanthus.
    // Draw past the edge so the weave returns continuously on the roll.
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
      const odd=j%2!==0;
      part(i*192+(odd?96:0),1020+j*96,1,0,()=>{
        for(const side of [-1,1]) {
          c.save();
          c.scale(side,1);
          const vine='M0 0C7 32 84 22 96 96M3 4 C44 29 66 8 93 64';
          line(vine,55,12);line(vine,124,6);line(vine,199,2);
          scroll(47,6,.67,1.82);
          const d='M2 10Q3 32 32 44C60 55 33 90 24 74C19 62 32 55 32 69';
          line(d,62,13);line(d,158,8);line(d,212,1.67);
          for(let l=0;l<7;l++)part(91-5*l,16+l*9,.54+.03*l,-.56*l,()=>{
            wash('M-5 0 Q-4 -15 0 -24 Q4 -12 8 -4 L0 0Z',114);
            line('M0 0L0 -21',169,1.5);
          });
          for(let k=0;k<9;k++)disk(7*k+11,28+k*k*.658,2,187);
          for(let k=0;k<4;k++){
            part(3+5*k,64-7*k,.62,k*.51,()=>{
              wash('M0 4Q-9 -12 0 -32 Q12 -13 0 4',145);
              line('M0 4Q-5 -12 0 -32',192,2);
              line('M0 4Q4 -9 0 -24',59,2);
            });
          }
          rosette(73,42,10);
          c.restore();
        }
        rosette(0,1,odd?14:22);
      });
    }
  }
  return ()=>{draw();brocade()};
}

export function paintValance() {
  const {width,height}=MUSEUM_TEXTURE_SPECS.auditoriumVelvet;
  const canvas=typeof OffscreenCanvas==='undefined'
    ? Object.assign(document.createElement('canvas'),{width,height})
    : new OffscreenCanvas(width,height);
  const c=canvas.getContext('2d',{willReadFrequently:true}) as Pen;
  c.translate(896,-438);
  painter(c)();
  const {data}=c.getImageData(0,0,width,height);
  const pixels=new Uint8Array(width*height);
  for(let i=0;i<pixels.length;i++)pixels[i]=data[4*i];
  return pixels;
}
