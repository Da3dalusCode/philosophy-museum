export type MuseumWallAtlasFacePlan = {wall: number; face: number; nx: number; ny: number; vertexOffset: number; width: number; height: number; x: number; y: number};
const powerOfTwo = (n: number) => 2 ** Math.ceil(Math.log2(Math.max(1, n)));

/** Pure allocation plan shared by the renderer and explicit texture model. */
export function planMuseumCoherentWallAtlas(records: readonly {segments: readonly number[]; atlasOversample?: number}[]) {
  const faces: MuseumWallAtlasFacePlan[] = [];
  records.forEach(({segments: [sx, sy, sz], atlasOversample = 2}, wall) => {
    let vertexOffset = 0;
    [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]].forEach(([nx, ny], face) => {
      faces.push({wall, face, nx, ny, vertexOffset, width: nx * atlasOversample + 3, height: ny * atlasOversample + 3, x: 0, y: 0});
      vertexOffset += (nx + 1) * (ny + 1);
    });
  });
  let best: {width: number; height: number; faces: MuseumWallAtlasFacePlan[]} | undefined;
  for (const width of [128, 256, 512, 1024, 2048]) {
    if (faces.some(face => face.width > width)) continue;
    const placed = faces.map(face => ({...face})).sort((a, b) => b.height - a.height || b.width - a.width);
    let x = 0, y = 0, rowHeight = 0;
    for (const face of placed) {
      if (x + face.width > width) {y += rowHeight; x = 0; rowHeight = 0;}
      face.x = x; face.y = y; x += face.width; rowHeight = Math.max(rowHeight, face.height);
    }
    const height = powerOfTwo(y + rowHeight);
    if (height > 2048) continue;
    if (!best || width * height < best.width * best.height) best = {width, height, faces: placed};
  }
  if (!best) throw Error('Wall atlas cannot fit its source field');
  return {...best, bytes: best.width * best.height * 2, oversample: Math.max(1, ...records.map(record => record.atlasOversample ?? 2))};
}
