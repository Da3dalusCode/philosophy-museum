import {Color, Float32BufferAttribute, LatheGeometry, SphereGeometry, Vector2, type BufferGeometry} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {MUSEUM_ATRIUM as roof} from '../../data/museum/museumEntranceAtrium';

export const armillaryHeight = roof.armillaryHeight;
export const eclipticTilt = 23.44 * Math.PI / 180;
const brass = 0xe8ae64, gilt = 0xf7bd71, bronze = 0xab6734, enamel = 0x286464;
const horizon = roof.horizonRadius, meridian = 2.32, polar = 2.13, ecliptic = 1.94, inner = 1.6;
const quarter = Math.PI / 2;

// UVs locate the rolled edges and scales. The other metalwork only needs
// its alloy colour, including the highlights on the turned fittings.
function finish(piece: BufferGeometry, tint: number) {
  const color = new Color(tint);
  const count = piece.attributes.position.count;
  const colors = new Float32BufferAttribute(new Float32Array(count * 3), 3);
  for (let i = 0; i < count; i++) colors.setXYZ(i, color.r, color.g, color.b);
  piece.setAttribute('color', colors);
  piece.attributes.uv.array.fill(0);
  return piece;
}

function turned(profile: number[][], tint = brass, segments = 16) {
  return finish(new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), segments), tint);
}

function band(r: number, width: number, scale?: 'hours' | 'degrees') {
  // A rolled edge picks up a travelling highlight even when the broad
  // face is reflecting the floor. The section is closed on its flat side.
  const h = width / 2, segments = r < 1 ? 48 : 96;
  const section = [
    [.033,0], [.033,h-.014], [.029,h-.004], [.019,h], [-.019,h],
    [-.029,h-.004], [-.033,h-.014], [-.033,-h+.014], [-.029,-h+.004],
    [-.019,-h], [.019,-h], [.029,-h+.004], [.033,-h+.014], [.033,0],
  ];
  const ring = turned(section.map(([dr, y]) => [r+dr, y]), brass, segments);
  // LatheGeometry leaves the closing normal at the segment length.
  ring.normalizeNormals();
  const offset = scale === 'hours' ? 1 : scale === 'degrees' ? 3 : 5;
  for (let i = 0; i <= segments; i++) {
    section.forEach(([, y], j) => ring.attributes.uv.setXY(i * section.length + j, i / segments, offset + y / width));
  }
  return ring;
}

// A short spindle and two thrust collars spanning the gap between rings.
// Placed in opposed pairs on the rotation axis, never across the swept area.
function bearing(a: number, b: number) {
  const profile = [
    [.04,a], [.075,a+.038], [.101,a+.046], [.101,a+.066], [.048,a+.071],
    [.048,b-.071], [.101,b-.066], [.101,b-.046], [.075,b-.038], [.04,b],
  ];
  const hub = turned(profile, gilt);
  const shaft = new Color(0x764529);
  for (let i = 0; i < hub.attributes.color.count; i++) {
    const row = i % profile.length;
    if (row === 4 || row === 5) hub.attributes.color.setXYZ(i, shaft.r, shaft.g, shaft.b);
  }
  return hub;
}

/** Three rigid assemblies, one draw each. The horizon and outer meridian
 * take the load, leaving the inner mechanism free to turn about two axes. */
export function makeArmillaryGeometry() {
  const hanger = roof.peak - .38 - armillaryHeight;
  const frame = [
    band(horizon, .214, 'hours'),
    band(meridian, .158).rotateX(quarter),
    turned([
      [.12,meridian-.025], [.145,meridian+.03], [.145,meridian+.076],
      [.086,meridian+.10], [.086,meridian+.19], [.108,meridian+.2],
      [.108,meridian+.23], [.036,meridian+.28], [.036,hanger-.26],
      [.10,hanger-.21], [.10,hanger-.14], [.20,hanger-.07], [.20,hanger],
    ], bronze),
    finish(new SphereGeometry(.126, 16, 10), gilt).translate(0,-meridian-.076,0),
  ];
  for (let i = 0; i < 24; i++) {
    const major = i % 3 === 0;
    frame.push(finish(new SphereGeometry(major ? .068 : .039, major ? 10 : 8, 6), major ? enamel : bronze)
      .translate(0, 0, horizon+.032).rotateY(i * Math.PI / 12));
  }

  const carriage = [
    band(polar, .115).rotateX(quarter),
    band(ecliptic, .224, 'degrees').rotateX(eclipticTilt),
  ];
  const rotor = [
    band(inner, .106),
    finish(new SphereGeometry(.444, 40, 24), gilt),
    band(.433, .034).rotateZ(quarter),
  ];
  for (const sign of [-1, 1]) {
    frame.push(bearing(polar, meridian).rotateX(sign > 0 ? 0 : Math.PI));
    frame.push(bearing(meridian, horizon).rotateZ(sign * quarter));
    carriage.push(bearing(ecliptic, polar).rotateZ(sign * quarter));
    carriage.push(bearing(inner, ecliptic).rotateX(sign * quarter + eclipticTilt));
    rotor.push(turned([
      [.092,.42], [.092,.46], [.06,.475], [.06,.532], [.034,.552],
      [.034,inner-.13], [.073,inner-.11], [.073,inner],
    ]).rotateZ(sign * quarter));
    rotor.push(finish(new SphereGeometry(.118, 16, 10), sign > 0 ? enamel : gilt).translate(sign * inner, 0, 0));
  }
  return {
    frame: mergeGeometries(frame).rotateY(-1.17),
    carriage: mergeGeometries(carriage),
    rotor: mergeGeometries(rotor),
  };
}
