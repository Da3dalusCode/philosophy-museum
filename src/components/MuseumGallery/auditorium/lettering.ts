import {Path, ShapeUtils, type Vector2} from 'three';
import {type Work, type Tint, type Point, tint, gilt, umber, BRASS, TIMBER, tau, sin, cos} from './craft';

// Cut on a 100-unit cap height, with the round letters just past the
// baseline and cap. A pair ends a line, three pairs describe a cubic.
// Further contours in the same letter are its counters.
type Cut = [number,number] | [number,number,number,number,number,number];
const stem:Cut[] = [[0,0],[0,5],[8,6],[11,9],[11,91],[8,94],[0,95],[0,100]];
const bowl:Cut[] = [[45,100],[68,100,79,91,79,74],[79,60,70,51,54,47]];
const counter:Cut[] = [[27,92],[27,54],[40,54],[55,54,62,61,62,74],[62,86,55,92,41,92]];
const open:Cut[] = [[84,71],[78,71],[74,87,65,94,51,94],[30,94,18,76,18,51],
  [18,23,31,6,52,6]];
const back:Cut[] = [[20,-2,0,18,0,49],[0,80,21,102,52,102],[67,102,74,97,82,97]];
const arrow:Cut[] = [[0,50],[20,59,41,71,56,86],[60,81],[55,72,49,63,40,56],
  [127,56],[142,61],[156,50],[142,39],[127,44],[40,44],[49,37,55,28,60,19],
  [56,14],[41,29,20,41,0,50]];
const cuts:Record<string,Cut[][]> = {
  A: [[[0,0],[0,5],[7,7],[10,11],[46,101],[52,101],[88,10],[91,7],[98,5],[98,0],
    [58,0],[58,5],[68,7],[69,10],[61,30],[28,30],[20,10],[21,7],[31,5],[31,0]],
    [[31,38],[58,38],[45,74]]],
  B: [[...stem,[42,100],[63,100,75,92,75,77],[75,65,68,57,54,54],
    [70,52,81,43,81,29],[81,10,66,0,44,0]],
    [[27,92],[27,57],[39,57],[52,57,58,64,58,75],[58,86,52,92,39,92]],
    [[27,49],[27,9],[31,8,36,8,42,8],[56,8,64,15,64,29],[64,42,55,49,39,49]]],
  C: [[...open,[67,6,77,14,82,29],[88,28],[83,5],[73,4,67,-2,50,-2],...back]],
  D: [[...stem,[42,100],[77,100,96,83,96,52],[96,20,76,0,42,0]],
    [[27,91],[27,10],[31,9,35,8,42,8],[66,8,78,24,78,50],[78,76,66,92,40,92]]],
  E: [[...stem,[72,100],[74,77],[68,77],[64,90],[59,92],[27,92],[27,56],[51,56],
    [55,59],[57,68],[62,68],[62,35],[57,35],[55,45],[51,48],[27,48],[27,10],[32,8],
    [59,8],[65,11],[72,26],[78,25],[73,0]]],
  G: [[...open,[61,6,68,8,73,11],[73,36],[70,40],[58,41],[58,47],[98,47],[98,41],
    [91,40],[89,37],[89,7],[79,4,67,-2,50,-2],...back]],
  H: [[...stem,[38,100],[38,95],[30,94],[27,91],[27,56],[71,56],[71,91],[68,94],
    [60,95],[60,100],[98,100],[98,95],[90,94],[87,91],[87,9],[90,6],[98,5],[98,0],
    [60,0],[60,5],[68,6],[71,9],[71,47],[27,47],[27,9],[30,6],[38,5],[38,0]]],
  I: [[...stem,[38,100],[38,95],[30,94],[27,91],[27,9],[30,6],[38,5],[38,0]]],
  L: [[...stem,[41,100],[41,95],[30,94],[27,91],[27,10],[32,8],[54,8],
    [61,11],[68,28],[74,27],[69,0]]],
  N: [[...stem,[25,100],[80,28],[80,89],[77,93],[67,95],[67,100],[101,100],[101,95],
    [94,93],[91,89],[91,-1],[85,-1],[22,80],[22,11],[25,7],[35,5],[35,0]]],
  O: [[[49,102],[79,102,98,80,98,51],[98,20,77,-2,48,-2],[18,-2,0,20,0,49],[0,79,21,102,49,102]],
    [[47,94],[28,94,18,76,18,53],[18,27,29,6,51,6],[70,6,80,24,80,47],[80,73,69,94,47,94]]],
  P: [[...stem,...bowl,[45,45,36,46,27,46],[27,10],[30,6],[41,5],[41,0]],counter],
  R: [[...stem,...bowl,[66,29],[83,6,85,6,92,5],[92,0],
    [69,-1,65,3,55,19],[38,46],[27,46],[27,9],[30,6],[38,5],[38,0]],counter],
  S: [[[64,76],[58,76],[54,88,47,94,34,94],[23,94,16,87,16,79],[16,68,26,64,40,58],
    [57,51,68,44,68,28],[68,10,53,-2,33,-2],[18,-2,13,4,4,3],[1,27],[7,27],
    [12,14,21,6,34,6],[46,6,54,13,54,23],[54,34,45,38,29,45],[13,52,2,59,2,74],
    [2,91,16,102,34,102],[45,102,53,97,62,97]]],
  T: [[[0,74],[2,100],[84,100],[86,74],[80,74],[75,89],[70,92],[51,92],[51,10],
    [54,6],[64,5],[64,0],[22,0],[22,5],[32,6],[35,10],[35,92],[16,92],[11,89],[6,74]]],
  U: [[[0,100],[38,100],[38,95],[30,94],[27,91],[27,37],[27,17,36,8,53,8],
    [70,8,78,18,78,38],[78,89],[75,93],[66,95],[66,100],[100,100],[100,95],
    [92,93],[89,89],[89,38],[89,11,76,-2,50,-2],[24,-2,11,10,11,36],[11,91],[8,94],[0,95]]],
  V: [[[0,100],[39,100],[39,95],[29,93],[29,90],[54,24],[78,90],[77,93],[67,95],[67,100],
    [99,100],[99,95],[91,93],[88,88],[54,-1],[47,-1],[10,90],[7,93],[0,95]]],
  W: [[[0,100],[38,100],[38,95],[29,93],[28,90],[48,26],[69,100],[76,100],[100,26],
    [119,90],[118,93],[108,95],[108,100],[139,100],[139,95],[131,93],[128,88],
    [100,-1],[93,-1],[70,69],[48,-1],[41,-1],[10,90],[7,93],[0,95]]],
  X: [[[0,100],[40,100],[40,95],[31,93],[31,90],[50,60],[71,90],[71,93],[62,95],[62,100],
    [94,100],[94,95],[86,93],[81,88],[56,52],[84,10],[89,6],[96,5],[96,0],
    [56,0],[56,5],[65,7],[65,10],[44,42],[22,10],[22,7],[31,5],[31,0],[0,0],[0,5],
    [7,7],[12,12],[38,50],[11,90],[7,93],[0,95]]],
  '←': [arrow],
  '·': [[[0,50],[13,64],[26,50],[13,36]]],
};

function contour([start,...steps]:Cut[]) {
  const path=new Path();
  path.moveTo(start[0],start[1]);
  for (const step of steps) {
    if (step.length===2) path.lineTo(...step);
    else path.bezierCurveTo(...step);
  }
  return path.getPoints(8);
}

function glyph(ch:string) {
  const paths=cuts[ch==='→'?'←':ch].map(contour);
  const faces=ShapeUtils.triangulateShape(paths[0],paths.slice(1));
  const points=paths.flat();
  const width=Math.max(...points.map(p=>p.x));
  if (ch==='→') for (const p of points) p.x=width-p.x;
  return {paths,points,width,faces};
}

const kern:Record<string,number> = {ST:-4,TA:-22,RA:-5,AL:-2,LL:2,LS:-2,NT:-4,TR:-6,NC:-3,BO:-4,OX:-9,EX:-3,IT:-3};
const alphabet:Record<string,ReturnType<typeof glyph>> = {};

function lettering(text:string) {
  let width=0;
  const letters=[];
  for (let i=0;i<text.length;i++) {
    const ch=text[i];
    if(i) width+=18+(kern[text[i-1]+ch]??0);
    if(ch===' ') {width+=31; continue;}
    const g=(alphabet[ch] ??= glyph(ch));
    letters.push({...g,left:width});
    width+=g.width;
  }
  return {width,letters};
}

const goldLeaf=0xffd994;
function cast(s:Work,line:ReturnType<typeof lettering>,h:number,y:number,z:number,ink:Tint) {
  const unit=h/100;
  for (const {paths,points,faces,left} of line.letters) {
    const place=(p:Vector2,depth:number):Point=>[(left+p.x-line.width/2)*unit,y+(p.y-50)*unit,depth];
    // Dark gilt returns meet the panel. The face keeps its own light
    // even in the shadow of the upper circle.
    for (const path of paths) s.grid(path.length,1,0,(u,v)=>{
      const p=path[Math.round(u*path.length)%path.length];
      return [place(p,z-(1-v)*.008),tint(ink,v ? .31 : .07)];
    });
    for (const [a,b,c] of faces) s.grid(1,1,0,(u,v)=>{
      const p=points[v?c:u?b:a];
      return [place(p,z),tint(ink,.74+.0047*p.y)];
    });
  }
}

export function title(s:Work,text:string,h:number,y:number,z:number,ink:Tint=goldLeaf){
  cast(s,lettering(text),h,y,z,ink);
}

export function plaque(s:Work,text:string,w:number,h:number,arrow=0){
  s.box(0,0,.028,w+.16,h+.15,.116,umber,TIMBER);
  // Seat the field just inside the brass binding to clear the lower
  // ring of the carved rosette above the aisle.
  s.box(0,0,.112,w,h,.065,0x102828,TIMBER);
  s.framePanel(0,0,.14,w+.075,h+.064,.041,gilt);
  s.framePanel(0,0,.148,w-.058,h-.06,.012,gilt);
  for (const i of [-1,1]) for (const j of [-1,1]) s.grid(10,2,BRASS,(u,v)=>{
    const a=u*tau,r=.026*cos(v*tau/4);
    return [[i*(w/2-.113)+r*cos(a),j*(h/2-.113)+r*sin(a),.144+.009*sin(v*tau/4)],
      tint(gilt,v===0 ? .31 : 1.2+.63*sin(a)*(1-v))];
  });
  const line=lettering(arrow<0?'← '+text:arrow>0?text+' →':text);
  const letter=Math.min(h*.54,(w-.52)*100/line.width);
  // Leave a little less space at the point of the arrow.
  s.at(arrow*.18*letter,0,0,0,()=>cast(s,line,letter,0,.152,goldLeaf));
}
