import {BufferGeometry, DataTexture, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, RedFormat, type MeshBasicMaterial} from 'three';
import {decodedTextureBytes} from '../../data/museum/museumTexturePolicy';
import {applyMuseumCoherentMediaLighting} from './museumCoherentLighting';

// The same four lines as the print, in its 720 × 960 panel coordinates.
// The bands stop inside the gold rules. Each glyph covers its own paper
// so the smaller lettering underneath cannot show through at high zoom.
const lines = [
  {text:'JUSTICE', title:true, width:106, top:594, bottom:623},
  {text:'MARCANTONIO RAIMONDI AFTER RAPHAEL · c. 1515–1525', width:447, top:624, bottom:644},
  {text:'THE IDEAL CITY · FLORENTINE, AFTER GIULIANO DA SANGALLO', title:true, width:470, top:887, bottom:905},
  {text:'c. 1480–1484 · later visual companion—not Plato’s Kallipolis', width:418, top:911, bottom:931},
];
const alphabet = [...new Set(lines.map(line=>line.text).join(''))];
const columns=8, w=16, h=18;
const sheet = {width:columns*w, height:Math.ceil(alphabet.length/columns)*h, mipmaps:true};
export const cityLetterBytes = decodedTextureBytes(sheet)/4; // R8 coverage, including mipmaps

// Oversample the strokes before storing one copy of each character. Only
// the small coverage sheet reaches the GPU, even on a wide display.
function makeType() {
  const draft=document.createElement('canvas');
  draft.width=4*sheet.width;
  draft.height=4*sheet.height;
  const c=draft.getContext('2d')!;
  c.font='600 64px Arial, sans-serif';
  const letters=new Map(alphabet.map((letter,i)=>{
    const x=i%columns*w, y=Math.floor(i/columns)*h;
    const advance=c.measureText(letter).width+2;
    c.setTransform(4,0,0,4,0,0);
    c.transform((w-2)/advance,0,0,(h-2)/66,x+1,y+13.5);
    c.fillText(letter,1,0);
    return [letter,{x,y,advance}];
  }));
  const canvas=document.createElement('canvas');
  canvas.width=sheet.width;
  canvas.height=sheet.height;
  const ctx=canvas.getContext('2d')!;
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(draft,0,0,sheet.width,sheet.height);
  const bytes=ctx.getImageData(0,0,sheet.width,sheet.height).data;
  const ink=new Uint8Array(sheet.width*sheet.height);
  for (let i=0;i<ink.length;i++) ink[i]=bytes[4*i+3];
  const map=new DataTexture(ink,sheet.width,sheet.height,RedFormat);
  map.generateMipmaps=true;
  map.minFilter=LinearMipmapLinearFilter;
  map.magFilter=LinearFilter;
  map.anisotropy=3;
  map.needsUpdate=true;
  return {letters,map};
}

export function makeCityLettering(width:number, height:number, mountId:string, lit:boolean) {
  const {letters,map}=makeType();
  const positions:number[]=[], uv:number[]=[], indices:number[]=[];
  for (const line of lines) {
    const cells=[...line.text].map(letter=>letters.get(letter)!);
    const scale=line.width/cells.reduce((sum,cell)=>sum+cell.advance,0);
    // Encode the lighter credit weight in the sign of U so both styles
    // share the same letter and draw call. Sample inside the cell edges.
    const style=line.title ? 1 : -1;
    let left=-line.width/2;
    for (const {x,y,advance} of cells) {
      const right=left+scale*advance;
      const i=positions.length/3;
      for (const v of [0,1]) for (const u of [0,1]) {
        positions.push((u ? right : left)*width/720,(.5-(v ? line.bottom : line.top)/960)*height,.001);
        uv.push(style*(x+.5+u*(w-1))/sheet.width,(y+.5+v*(h-1))/sheet.height);
      }
      indices.push(i,i+2,i+1,i+1,i+2,i+3);
      left=right;
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  if (lit) applyMuseumCoherentMediaLighting(geometry,mountId);
  return {geometry,map};
}

export const cityInk = {
  customProgramCacheKey: () => 'museum-city-lettering',
  onBeforeCompile: (shader: Parameters<MeshBasicMaterial['onBeforeCompile']>[0]) => {
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
      float coverage = texture2D(map,abs(vMapUv)).r;
      float ink = vMapUv.x < 0. ? .76*smoothstep(.29,.82,coverage) : smoothstep(.21,.73,coverage);
      diffuseColor.rgb = mix(vec3(.006,.0065,.007),vec3(.68,.62,.50),ink);
    `);
  },
};
