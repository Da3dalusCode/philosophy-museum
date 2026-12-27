import assert from 'node:assert/strict';
import {Box3, Matrix4, Ray, Triangle, Vector3} from 'three';

// Use the actual upholstery, curved fronts and furniture after instancing.
// A clear sightline alone does not leave space to sit in an angled chair.
export function validateAuditoriumClearance({models, chairs, paneName}) {
  const loges = chairs.filter(c => c.name.startsWith('Chairs / box'));
  assert.equal(loges.length, 144);
  const {position} = loges[0].geometry.attributes;
  const pad = [];
  for (let i = 0; i < position.count; i++) {
    const v = new Vector3().fromBufferAttribute(position, i);
    if (v.y > .34 && v.y < .49 && v.z < -.22) pad.push(v);
  }
  const front = Math.min(...pad.map(v => v.z));
  assert(front < -.3 && front > -.4, 'Cannot locate the front of the chair cushion');

  // Allow both shins and knees in the chair's own forward direction.
  // Start just clear of the footboard and upholstery. Test the entire
  // volume so even a slender post between sample rays would be caught.
  const legs = new Box3(new Vector3(-.16, .02, front - .311), new Vector3(.16, .62, front - .001));
  const items = models.map(model => ({
    model, bounds: model.geometry.boundingBox.clone().applyMatrix4(model.matrix),
  }));
  const tri = new Triangle(), frame = new Matrix4(), contact = new Vector3();
  const feet = new Ray(new Vector3(), new Vector3(0, -1, 0));
  const decks = models.filter(m => m.name === 'Boxes');
  let minimum = Infinity;
  for (const seat of loges) {
    const inverse = seat.matrix.clone().invert();
    const zone = legs.clone().applyMatrix4(seat.matrix);
    // Include glazing beyond the knee envelope and neighbouring panes.
    const around = zone.clone().expandByScalar(1.5);
    const label = seat.name + ' at ' + [seat.x, seat.y, seat.z].map(v => v.toFixed(3));
    // Both feet must meet the carpet or the footrest below an elevated
    // chair. The deck beneath the riser is too far down to count.
    for (const x of [-.125, .125]) for (const z of [-.41, -.54]) {
      feet.origin.set(x, .02, z).applyMatrix4(seat.matrix);
      assert(decks.some(m => m.hits(feet, .09)), 'Missing foot support for ' + label + ' at ' + [x, z]);
    }
    // The chairs turn independently but all six share a stepped bench.
    // Probe the tread out to the aisle and both neighbouring risers.
    for (const du of [-.34, .34]) for (const dv of [-.329,0,.329]) {
      feet.origin.set(seat.x + du, seat.y + .002, seat.z + dv);
      assert(decks.some(m => m.hits(feet, .004)), 'Gap under chair beside aisle at ' + label);
    }
    let nearest = Infinity;
    for (const {model, bounds} of items) {
      const pane = model.name === paneName || model.name === 'Loge rails';
      if (!bounds.intersectsBox(pane ? around : zone)) continue;
      const {attributes, index: {array}} = model.geometry;
      frame.multiplyMatrices(inverse, model.matrix);
      for (let i = 0; i < array.length; i += 3) {
        tri.setFromAttributeAndIndices(attributes.position, array[i], array[i + 1], array[i + 2]);
        tri.a.applyMatrix4(frame);
        tri.b.applyMatrix4(frame);
        tri.c.applyMatrix4(frame);
        const {a, b, c} = tri;
        if (Math.min(a.y, b.y, c.y) > legs.max.y || Math.max(a.y, b.y, c.y) < legs.min.y) continue;
        if (legs.intersectsTriangle(tri)) assert.fail(model.name + ' intrudes on legroom for ' + label);
        if (!pane) continue;
        // Measure to the nearest facet at cushion height, including the
        // ends where the glazing bows in towards the outermost seats.
        for (const v of pad) {
          tri.closestPointToPoint(v, contact);
          nearest = Math.min(nearest, v.distanceTo(contact));
        }
      }
    }
    assert(nearest >= .35 && nearest < 1.5, 'Cushion to parapet ' + nearest + ' m for ' + label);
    minimum = Math.min(minimum, nearest);
  }
  console.log(`Checked ${loges.length} box seats for foot support and 32 × 31 × 60 cm leg space. ` +
    `Closest cushion sample to parapet ${(minimum * 100).toFixed(1)} cm.`);
}
