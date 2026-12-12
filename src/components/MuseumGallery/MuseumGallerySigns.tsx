import {useEffect, useMemo} from 'react';
import {BufferGeometry, CanvasTexture, Float32BufferAttribute, Matrix4, SRGBColorSpace, Vector3} from 'three';
import {
  BOARD_DEPTH, DISTANT_SIGN_BYTES, gallerySignAllowance, gallerySignPlan, type GalleryBoard, type GalleryLegend,
} from '../../data/museum/museumGallerySigns';
import {decodedTextureBytes} from '../../data/museum/museumTexturePolicy';
import type {MuseumHallDefinition} from '../../data/museum/museumWorldTypes';
import {MuseumStaticInstances, type MuseumStaticInstance} from './MuseumStaticInstances';

function hardware(boards: GalleryBoard[]) {
  const parts: MuseumStaticInstance[] = [];
  for (const {id, width, height, center, yaw, ceiling} of boards) {
    const {x, y, z} = center;
    const matrix = new Matrix4().makeRotationY(yaw).setPosition(x, y, z);
    parts.push({id, matrix: matrix.scale(new Vector3(width, height, BOARD_DEPTH))});
    if (!ceiling) continue;
    const top = y + height / 2;
    for (const sign of [-1, 1]) {
      const px = x + sign * width * .36;
      parts.push(
        {id, matrix: new Matrix4().makeScale(.021, ceiling - top, .021).setPosition(px, (top + ceiling) / 2, z)},
        {id, matrix: new Matrix4().makeScale(.085, .032, .085).setPosition(px, ceiling - .016, z)},
      );
    }
  }
  return parts;
}

/** Balance two lines before reducing the cap height. Never discard words. */
function titleLines(ctx: CanvasRenderingContext2D, title: string, width: number, height: number) {
  const font = (size: number) => '600 ' + size + 'px "Segoe UI", Arial, sans-serif';
  ctx.font = font(100);
  const measure = (s: string) => ctx.measureText(s).width / 100;
  const single = width / measure(title);
  if (single >= height * .29) return {lines: [title], font: font(Math.min(single, height * .37))};
  const words = title.split(' ');
  let lines = [title], widest = measure(title);
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const span = Math.max(measure(a), measure(b));
    if (span < widest) {
      lines = [a, b];
      widest = span;
    }
  }
  return {lines, font: font(Math.min(width / widest, height * .32))};
}

function paint(ctx: CanvasRenderingContext2D, legend: GalleryLegend, w: number, h: number) {
  const {title, gallery, travel} = legend;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, travel ? '#39362f' : '#e4dac6');
  gradient.addColorStop(1, travel ? '#27251f' : '#cbbda5');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, -6, w, h + 12);
  const ink = travel ? '#fff4df' : '#26231e';
  const accent = travel ? '#e1be85' : '#6b4928';
  if (gallery !== undefined) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = accent;
    ctx.font = '600 ' + h * .118 + 'px "Segoe UI", Arial, sans-serif';
    ctx.fillText('GALLERY', w * .1, h * .294);
    ctx.font = 'normal ' + h * .5 + 'px Georgia, serif';
    ctx.fillText(String(gallery).padStart(2, '0'), w * .1, h * .754);
    ctx.fillRect(w * .197, h * .17, Math.max(1, h * .008), h * .66);
  }
  if (travel) {
    ctx.save();
    ctx.translate(w - .36 * h, .5 * h);
    ctx.scale(h, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = .04;
    ctx.beginPath();
    ctx.moveTo(0, .18);
    ctx.lineTo(0, -.18);
    ctx.moveTo(-.16, -.02);
    ctx.lineTo(0, -.18);
    ctx.lineTo(.16, -.02);
    ctx.stroke();
    ctx.restore();
  }
  const left = gallery === undefined ? h * .29 : w * .238;
  const width = w - left - h * (travel ? .72 : .19);
  const {lines, font} = titleLines(ctx, title, width, h);
  ctx.font = font;
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const metrics = ctx.measureText('H');
  const step = h * .355;
  const y = (h + metrics.actualBoundingBoxAscent - (lines.length - 1) * step) / 2 - h * .017;
  lines.forEach((line, i) => ctx.fillText(line, left, y + step * i));
  return {title, lines, font, fits: lines.every((line, i) => {
    const m = ctx.measureText(line);
    return m.actualBoundingBoxRight <= width + 2 && y + step * i - m.actualBoundingBoxAscent >= 0
      && y + step * i + m.actualBoundingBoxDescent <= h;
  })};
}

// Both directions share the same printing when they lead to the same room.
// A single geometry with explicit outward normals keeps lettering readable
// on a return walk without mirroring or double-sided materials.
function printFaces(boards: GalleryBoard[], allowance: number) {
  const faces = boards.flatMap(board => [
    {board, side: 1, legend: board.front},
    ...(board.rear ? [{board, side: -1, legend: board.rear}] : []),
  ]);
  const key = (legend: GalleryLegend) => JSON.stringify(legend);
  const legends = new Map(faces.map(face => [key(face.legend), face]));
  const slots = [...legends.keys()];
  const canvas = document.createElement('canvas');
  const count = slots.length;
  // Four spare texels above and below each row isolate its mip levels.
  let row = Math.min(184, Math.floor(2048 / count));
  while (row > 8 && decodedTextureBytes({width: (row - 8) * 5, height: row * count, mipmaps: true}) > allowance) row--;
  if (row <= 8) throw new Error('No space for Museum wayfinding.');
  const h = row - 8, w = h * 5;
  canvas.width = w;
  canvas.height = row * count;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to print Museum signs.');
  const layout = slots.map((id, i) => {
    const {legend, board} = legends.get(id)!;
    // The hanging introduction and wall plaques have different proportions.
    const width = h * (board.width - .036) / (board.height - .036);
    ctx.setTransform(w / width, 0, 0, 1, 0, row * i + 4);
    return paint(ctx, legend, width, h);
  });
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  for (const {board, side, legend} of faces) {
    const {yaw, width, height, center} = board;
    const offset = positions.length / 3;
    const y0 = slots.indexOf(key(legend)) * row + 4;
    for (const v of [0, 1]) for (const u of [0, 1]) {
      const x = (u - .5) * (width - .036) * side, z = (BOARD_DEPTH / 2 + .001) * side;
      positions.push(center.x + x * Math.cos(yaw) + z * Math.sin(yaw),
        center.y + (v - .5) * (height - .036), center.z - x * Math.sin(yaw) + z * Math.cos(yaw));
      uvs.push(u, 1 - (y0 + (1 - v) * h) / canvas.height);
    }
    indices.push(offset, offset + 1, offset + 2, offset + 2, offset + 1, offset + 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  map.name = 'gallery-wayfinding';
  map.userData = {layout, allowance};
  return {geometry, map};
}

function PrintedSigns({boards, id, allowance, distant}: {
  boards: GalleryBoard[]; id: string; allowance: number; distant: boolean;
}) {
  const {geometry, map} = useMemo(
    () => printFaces(boards, allowance), [boards, allowance],
  );
  useEffect(() => () => {geometry.dispose(); map.dispose();}, [geometry, map]);
  return <mesh geometry={geometry} userData={{museumGalleryLegends: id, distant}}>
    <meshBasicMaterial map={map} toneMapped={false}/>
  </mesh>;
}

export function MuseumGallerySigns({definition, bodies, faces, distant = false}: {
  definition: MuseumHallDefinition; bodies: boolean; faces: boolean; distant?: boolean;
}) {
  // The permanent passage sheet carries both sides of each Forum entry.
  const boards = useMemo(() => gallerySignPlan(definition).filter(b => !b.crosscutSlot), [definition]);
  return <MuseumBoards boards={boards} id={definition.id} bodies={bodies} faces={faces}
    distant={distant} allowance={distant ? DISTANT_SIGN_BYTES : gallerySignAllowance(definition)}/>;
}

export function MuseumBoards({boards, id, allowance, bodies, faces, distant = false}: {
  boards: GalleryBoard[]; id: string; allowance: number; bodies: boolean; faces: boolean; distant?: boolean;
}) {
  const parts = useMemo(() => bodies ? hardware(boards) : [], [boards, bodies]);
  return <>
    {bodies && <MuseumStaticInstances instances={parts} userData={{museumSignBodies: id}}>
      <boxGeometry/>
      <meshStandardMaterial color="#907859" metalness={.36} roughness={.55} emissive="#3e3326" emissiveIntensity={.28}/>
    </MuseumStaticInstances>}
    {(faces || distant) && <PrintedSigns boards={boards} id={id} allowance={allowance} distant={distant}/>}
  </>;
}
