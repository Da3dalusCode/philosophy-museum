import assert from 'node:assert/strict';
import {Ray, Vector3} from 'three';

// Probe across the edge from the walk side. In a section through a guard,
// an opening can be real daylight between bars. Check its vertical size
// and the top of the guard independently of any individual rail profile.
export async function validateAuditoriumReturns({data, models}) {
  const {house, houseSeats, stageY, baySpan, circleFloor, logeFloor} = await data('museumAuditorium');
  const bridges = models.filter(m => m.name === 'Arcades');
  const circle = models.filter(m => m.name === 'Upper circle');
  const ray = new Ray();
  let sections = 0;

  function check(geometry, u, v, floor, du, dv, setback) {
    const label = `edge at (${u.toFixed(3)}, ${floor.toFixed(3)}, ${v.toFixed(3)})`;
    ray.direction.set(du, 0, dv);
    let last = 0;
    for (let cm = 1; cm <= 132; cm++) {
      ray.origin.set(u, floor + cm / 100, v);
      const obstruction = geometry.find(m => m.hits(ray, .44));
      if (!obstruction) continue;
      assert(!obstruction.hits(ray, setback - .001), 'Guard projects into walkway at ' + label);
      if (last < 110) assert(cm - last <= 10, 'Opening in guard at ' + label + ', above ' + last + ' cm');
      last = cm;
    }
    assert(last >= 110, 'Low or missing guard at ' + label);
    sections++;
  }

  const end = baySpan * 3, front = house.boxFront;
  // A short gap can pass the safety tests when the rail behind it is
  // continuous. Match the actual moulding and cap vertices on each cut.
  const vertexKey = p => p.toArray().map(v => Math.round(v * 10000)).join(',');
  function cutVertices(models) {
    const byCorner = new Map();
    const p = new Vector3();
    for (const {geometry, matrix} of models) {
      const attr = geometry.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        p.fromBufferAttribute(attr, i).applyMatrix4(matrix);
        if (Math.abs(p.z - end) > .00001 || Math.abs(p.x) > 11.1) continue;
        const key = Math.sign(p.x) * (p.y > house.box + 2 ? 2 : 1);
        if (!byCorner.has(key)) byCorner.set(key, new Set());
        byCorner.get(key).add(vertexKey(p));
      }
    }
    return byCorner;
  }
  const fronts = cutVertices(models.filter(m => m.name === 'Loge rails'));
  const returns = cutVertices(circle);
  for (const k of [-2,-1,1,2]) {
    const shared = [...fronts.get(k)].filter(p => returns.get(k).has(p));
    assert(shared.length >= 29, 'Detached moulding at balcony turn ' + k);
  }
  for (const tier of [0, 1]) for (const side of [-1, 1]) {
    for (let u = 11.56; u < 13.21; u += .08) {
      check(bridges, side * u, -end + .28, logeFloor(-end, tier), 0, -1, .12);
    }
    const bridge = v => check(bridges, side * 12.2, v, logeFloor(v, tier), -side, 0, .23);
    for (let v = end + .027; v < front; v += .08) bridge(v);
    // The sloping handrail comes closest to the floor at each tread nose.
    for (let i = 0; i < house.logeRampCount; i++) {
      bridge(house.logeStart - i * (house.logeStart - house.logeEnd) / house.logeRampCount - .002);
    }
    for (let u = tier ? .03 : 8.06; u < 11.91; u += .08) {
      check(circle, side * u, front + .28, circleFloor(tier), 0, -1, .14);
    }
  }
  // A round cap can leave the exact central ray clear yet cover a mouth
  // as someone leans back. Check both faces with room to shift in the seat.
  const faces = [-1, 1].flatMap(side => {
    const x = side * (house.lectern + .24);
    return [[0,0], [0,-.1], [0,.1], [-.1,0], [.1,0]].map(([dx,dy]) =>
      new Vector3(x + dx, stageY + 1.6 + dy, house.lecternV - .9));
  });
  let views = 0;
  for (const seat of houseSeats()) {
    if (seat.tier !== 'circle') continue;
    for (const [du,dv] of [[0,0], [-.075,0], [.075,0], [0,-.075], [0,.075]]) {
      ray.origin.set(seat.u + du, seat.y + 1.15, seat.v + dv);
      for (const face of faces) {
        ray.direction.subVectors(face, ray.origin).normalize();
        const far = ray.origin.distanceTo(face);
        const obstruction = models.find(m => m.hits(ray, far));
        assert(!obstruction, `${obstruction?.name} hides speaker at ${face.toArray()} from circle at ${ray.origin.toArray()}`);
        views++;
      }
    }
  }
  console.log(`Checked ${sections} guard sections at the bridge treads, aisle ends and circle returns, ` +
    `and ${views} seated sightlines from the circle.`);
}
