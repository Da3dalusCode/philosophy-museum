/** Convert sampled receiver fields into the exact browser RG8 layout. */
export function packMuseumReceiverAtlas(parts, encodingScale, planAtlas, sampleTriangle, floorCueWallIds) {
  const plan = planAtlas(parts);
  const pixels = Buffer.alloc(plan.bytes);
  const fields = parts.map(({id, segments: [sx, sy, sz], values, irradiance, irradianceChannels = 1}, index) => {
    const packed = Buffer.from(irradiance, 'base64');
    const contact = Buffer.from(values, 'base64');
    const vertexCount = 2 * ((sz + 1) * (sy + 1) + (sx + 1) * (sz + 1) + (sx + 1) * (sy + 1));
    const stride = irradianceChannels * 2;
    if (contact.length !== vertexCount || packed.length !== vertexCount * stride) throw Error(`Invalid receiver field: ${id}`);
    const decoded = new Float32Array(vertexCount * 2);
    for (let i = 0; i < vertexCount; i++) {
      decoded[i * 2] = packed.readUInt16LE(i * stride) / encodingScale;
      decoded[i * 2 + 1] = contact[i] / 255;
    }

    if (floorCueWallIds?.has(id)) {
      for (const face of plan.faces.filter(face => face.wall === index)) {
        for (let row = 0; row <= face.ny; row++) {
          // BoxGeometry face order is +X,-X,+Y,-Y,+Z,-Z. Preserve the original
          // Gallery 21 height response before rounding to a Float32 sample.
          const y = face.face === 2 ? 1 : face.face === 3 ? 0 : 1 - row / face.ny;
          const prior = 1 - .30 * Math.exp(-y * 22) - .13 * Math.exp(-(1 - y) * 13);
          for (let column = 0; column <= face.nx; column++) {
            const i = face.vertexOffset + row * (face.nx + 1) + column;
            decoded[i * 2 + 1] = contact[i] / 255 * prior;
          }
        }
      }
    }
    return decoded;
  });

  for (const face of plan.faces) {
    const field = fields[face.wall];
    for (let y = 0; y < face.height; y++) for (let x = 0; x < face.width; x++) {
      const u = Math.max(0, Math.min(1, (x - 1) / (face.width - 3)));
      const v = Math.max(0, Math.min(1, (y - 1) / (face.height - 3)));
      const index = ((face.y + y) * plan.width + face.x + x) * 2;
      pixels[index] = Math.round(Math.min(1, sampleTriangle(field, face, u, v, 0) / 1.5) * 255);
      pixels[index + 1] = Math.round(Math.min(1, sampleTriangle(field, face, u, v, 1)) * 255);
    }
  }
  return {width: plan.width, height: plan.height, pixels: pixels.toString('base64')};
}

export const museumAtlasReceiverMetadata = parts => parts.map(({values, irradiance, irradianceChannels, ...part}) => part);

export function packMuseumSupplementalAtlases(sampledParts, encodingScale, planAtlas, sampleTriangle) {
  const groups = new Map();
  for (const part of sampledParts) {
    const parts = groups.get(part.exhibitId) ?? [];
    parts.push(part);
    groups.set(part.exhibitId, parts);
  }
  const supplementalAtlases = Object.fromEntries([...groups].map(([exhibitId, parts]) =>
    [exhibitId, packMuseumReceiverAtlas(parts, encodingScale, planAtlas, sampleTriangle)]));
  const supplementalParts = museumAtlasReceiverMetadata(sampledParts);
  return {supplementalParts, supplementalAtlases};
}
