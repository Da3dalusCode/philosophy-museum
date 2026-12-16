import {CanvasTexture, type MeshBasicMaterial} from 'three';
import {MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION, MUSEUM_GRAND_ENTRANCE_WELCOME_COPY as copy} from '../../data/museum/museumGrandEntranceFurnishings';
import {MUSEUM_TEXTURE_SPECS, museumTextureDimensionsForPlane} from '../../data/museum/museumTexturePolicy';

// Three independent monochrome masks in the RGB channels of the one
// budgeted welcome texture. Keep the full resolution for the longest text.
export function makeAtriumLettering() {
  const {size} = MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION.welcomeSign;
  const {width,height} = museumTextureDimensionsForPlane(size.width,size.height,MUSEUM_TEXTURE_SPECS.buildingSign);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'black';
  ctx.fillRect(0,0,width,height);
  ctx.globalCompositeOperation = 'lighter';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  function line(text: string, y: number, px: number, spacing: number, serif = false) {
    ctx.font = serif ? '400 '+px+'px Georgia, serif' : '600 '+px+'px system-ui, sans-serif';
    ctx.letterSpacing = spacing+'px';
    ctx.fillText(text,width/2,y*height,width-22);
  }
  ctx.fillStyle = '#ff0000';
  line(copy.kicker,.155,15,2.2);
  line(copy.titleLead + ' ' + copy.titleRest,.5,42,1,true);
  line(copy.subtitleLead + copy.subtitleRest,.835,18,.28);
  ctx.fillStyle = '#00ff00';
  line('GALLERY 01',.25,62,9);
  line('AUDITORIUM',.75,58,7);
  ctx.fillStyle = '#0000ff';
  line('Audio plays  ·  Listen here',.25,43,.25);
  line('RECEPTION',.75,58,9);
  const texture = new CanvasTexture(canvas);
  texture.name = 'museum-grand-entrance-enter-the-conversation';
  texture.userData.welcomeCopy = copy;
  texture.anisotropy = 4;
  return texture;
}

export const inscription = {
  customProgramCacheKey: () => 'museum-atrium-letters-1',
  onBeforeCompile: (shader: Parameters<MeshBasicMaterial['onBeforeCompile']>[0]) => {
    // The material color selects the channel and the half of the sheet.
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      vec2 glyph = vMapUv;
      if (diffuse.r < .5) glyph.y = .5 * (glyph.y + step(.5,max(diffuse.g,diffuse.b)));
      vec3 ink = texture2D(map,glyph).rgb;
      diffuseColor.a *= diffuse.r > .5 ? ink.r : diffuse.g > .0 ? ink.g : ink.b;
      diffuseColor.rgb = mix(vec3(.88,.59,.27),vec3(1.,.92,.74),smoothstep(.04,.54,vMapUv.y));
    `);
  },
};
