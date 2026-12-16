import {Color, Uint8BufferAttribute, type BoxGeometry, type MeshStandardMaterial} from 'three';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {galleryFinish} from '../../data/museum/museumGalleryFinishes';
import {museumCollectionStudy} from '../../data/museum/museumCoherentPilot';

const motifs = {key: 1, diamond: 2, reed: 3, circle: 4};
const inlays = {square: 1, timber: 2, star: 3, octagon: 4, firmament: 5, lotus: 6};
const rooms = MUSEUM_BUILDING_MANIFEST.nodes.filter(n => n.publicHallId).map(n => {
  const finish = galleryFinish(n.publicHallId!);
  const rgb = (hex: string) => new Color(hex).toArray().map(component => Math.round(component * 255));
  return {...n, wash: rgb(finish.wash), band: [...rgb(finish.band), motifs[finish.motif]]};
});

// Use the same ceiling coordinates at both levels of detail, across cell
// boundaries. A uniform selects the finish so rooms share a single program.
export function applyCeilingInlay(shader: Parameters<MeshStandardMaterial['onBeforeCompile']>[0], hallId: string) {
  const room = rooms.find(r => r.publicHallId === hallId);
  const inlay = galleryFinish(hallId)?.inlay;
  shader.uniforms.museumInlay = {value: [room?.transform.x ?? 0, room?.transform.z ?? 0, inlay ? inlays[inlay] : 0]};
  const vary = 'uniform vec3 museumInlay; varying vec2 vSoffit;\n';
  shader.vertexShader = vary + shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    vSoffit = (modelMatrix * vec4(position, 1.)).xz - museumInlay.xy;
  `);
  shader.fragmentShader = vary + shader.fragmentShader.replace('#include <opaque_fragment>', `
    if (museumInlay.z > .5) {
      vec2 size = museumInlay.z == 2. ? vec2(1.6, 3.2) : vec2(2.4);
      if (museumInlay.z > 3.5) size = vec2(3.5);
      vec2 p = vSoffit / size;
      vec2 fw = fwidth(p);
      float aa = max(max(fw.x, fw.y) * .55, .001);
      vec2 d = abs(fract(p + .5) - .5);
      float box = max(d.x, d.y);
      float diagonal = (d.x + d.y) * .707107;
      float edge = box;
      float line = abs(box - .37);
      vec3 gilt = vec3(.28, .155, .046);
      vec3 ground = outgoingLight;
      if (museumInlay.z > 5.5) {
        // Deep timber frames with a painted lotus in the central roundel.
        float r = length(d);
        float theta = atan(d.y, max(.0001, d.x));
        float petal = abs(cos(theta*6.));
        float carving = abs(r - .151 - .084 * petal);
        line = min(abs(box - .44), min(abs(r-.287), min(carving, abs(r-.054))));
        line = min(line, abs(box-.363));
        line = min(line, abs(diagonal-.509));
        ground *= mix(vec3(1.46,1.16,.94), vec3(.4,.6,.55),smoothstep(.025,.24,r));
        ground = mix(ground, vec3(.013,.054,.052),1.-smoothstep(.256,.294,r));
        ground += vec3(.122,.033,.015) * (1.-smoothstep(.017,.059,carving));
        ground += vec3(.38,.171,.047) * (1.-smoothstep(.022,.053,r));
        // Shade the joints between the rails, leaving the centre warm.
        ground *= .9 + .56 * smoothstep(.42,.48,box);
        ground *= 1.-.69*smoothstep(.482,.5,box);
        gilt = vec3(.26,.125,.043);
      } else if (museumInlay.z > 4.5) {
        // One gilt compass rose in each bay along the central aisle.
        // The stars continue beyond the two strips of skylight.
        vec2 bay = vec2(mod(vSoffit.x,14.) - 7.,vSoffit.y);
        float r = length(bay)/3.5;
        float angle = atan(bay.y,abs(bay.x)+.0001);
        float points = abs(cos(angle*8.));
        vec2 cell = floor(p*4.);
        float phase = fract(dot(cell,vec2(.721,.413)));
        vec2 q = abs(fract(p*4.)-.5+vec2(.27,-.29)*(phase-.5));
        float star = min(q.x,q.y)+.24*max(q.x,q.y);
        float dust = 1.-smoothstep(.022-aa*4.,.022+aa*4.,star-phase*.024);
        ground *= vec3(.8,.82,1.) * (.82 + .27 * cos(bay.y*1.2));
        ground += vec3(.42,.256,.109)*dust*min(1.,.014/aa)*smoothstep(.4,.46,r);
        ground += vec3(.151,.071,.024)*(1.-smoothstep(.04,.266,r));
        line = min(abs(r-.387),abs(r-.407));
        line = min(line,abs(r-.085-points*(.151+.083*cos(angle*4.))));
        line = min(line,abs(r-.054));
        line = min(line,abs(abs(bay.x)-6.74)/3.5);
        gilt = vec3(.36,.194,.062);
        edge = 0.;
      } else if (museumInlay.z > 3.5) {
        // The four bays around Gallery 02 share an octagonal coffer grid.
        // Bevels catch light on their lower edges, shadow along the upper.
        edge = max(box,diagonal);
        float r = length(d);
        vec2 local = fract(p+.5)-.5;
        float rosette = .092+.041*cos(8.*atan(d.y,max(.0001,d.x)));
        float bevel = smoothstep(.304,.345,edge)-smoothstep(.352,.384,edge);
        ground *= .76 + .54*(1.-smoothstep(.055,.312,r));
        ground *= 1. + 1.28*bevel*(local.y-local.x);
        ground += vec3(.091,.047,.018) * smoothstep(.335,.38,edge);
        ground *= mix(vec3(1.),vec3(.68,.26,.23),smoothstep(.298,.318,edge));
        ground *= 1.-.54*smoothstep(.457,.498,box);
        ground = mix(ground,vec3(.103,.027,.016),1.-smoothstep(.158,.181,r));
        line = min(min(abs(edge-.316),abs(edge-.389)),min(abs(edge-.441),abs(box-.485)));
        line = min(line, min(abs(r-.164),abs(r-rosette)));
        ground += vec3(.306,.155,.046) * (1.-smoothstep(.01,.044,r));
        gilt = vec3(.276,.148,.052);
      } else if (museumInlay.z < 1.5) {
        // Painted coffers, with a small lozenge inside each stepped frame.
        line = min(line, min(abs(box - .45), abs(diagonal - .075)));
      } else if (museumInlay.z < 2.5) {
        edge = max(d.x, 2. * d.y - .5);
        line = abs(edge - .405);
        gilt = vec3(.15, .066, .022);
      } else {
        // Eight-pointed stars between the two manuscript walls.
        edge = min(box, diagonal);
        line = min(abs(edge - .336), min(abs(edge - .365), abs(max(box, diagonal) - .145)));
      }
      float groove = smoothstep(.365 - aa, .41 + aa, edge) - smoothstep(.42 - aa, .45 + aa, edge);
      float trim = (1. - smoothstep(.006 - aa, .006 + aa, line)) * min(1., .009 / aa);
      vec3 painted = ground * (1.27 - .54 * edge - .62 * groove) + gilt * trim;
      outgoingLight = mix(painted, outgoingLight, smoothstep(.022, .09, aa));
    }
    #include <opaque_fragment>
  `);
}

// A partition can belong to the next gallery. Sample just off each face,
// in world space. Use the same face centres on plain and subdivided boxes.
// The outside of the museum and walls facing the entrance stay neutral.
export function setWallWash(geometry: BoxGeometry, hallId: string) {
  if (!museumCollectionStudy()) return;
  const transform = rooms.find(r => r.publicHallId === hallId)?.transform;
  if (!transform) return;
  const {position, normal} = geometry.attributes;
  const indices = geometry.index!;
  const wash = new Uint8Array(position.count * 3).fill(255);
  const band = new Uint8Array(position.count * 4);
  const c = Math.cos(transform.yaw), s = Math.sin(transform.yaw);
  for (const [i, {start}] of geometry.groups.entries()) {
    const first = indices.getX(start);
    const next = geometry.groups[i + 1];
    const last = (next ? indices.getX(next.start) : position.count) - 1;
    const x = (position.getX(first) + position.getX(last)) * .5 + normal.getX(first) * .01;
    const z = (position.getZ(first) + position.getZ(last)) * .5 + normal.getZ(first) * .01;
    const wx = transform.x + x * c + z * s, wz = transform.z + z * c - x * s;
    const room = rooms.find(({bounds: b}) => wx >= b.minX && wx <= b.maxX && wz >= b.minZ && wz <= b.maxZ);
    if (!room) continue;
    for (let v = first; v <= last; ++v) {
      wash.set(room.wash, 3 * v);
      band.set(room.band, 4 * v);
    }
  }
  geometry.setAttribute('museumWash', new Uint8BufferAttribute(wash, 3, true));
  geometry.setAttribute('museumBand', new Uint8BufferAttribute(band, 4, true));
}

// Wash only the architectural plaster. The lamp pools, plaque exposure,
// object colours and shared surface texture remain independent.
export function applyWallWash(shader: Parameters<MeshStandardMaterial['onBeforeCompile']>[0]) {
  if (!museumCollectionStudy()) return;
  const vary = 'varying vec3 vWash; varying vec4 vBand; varying vec2 vWall;\n';
  shader.vertexShader = vary + 'attribute vec3 museumWash; attribute vec4 museumBand;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vWash = museumWash;
      vBand = vec4(museumBand.rgb, museumBand.a * 255.);
      vWall = vec2(position.x + position.z, position.y);
    `);
  shader.fragmentShader = vary + shader.fragmentShader.replace('#include <lights_fragment_end>', `
    float aa = max(.002, fwidth(vWall.y) * .6);
    float scale = max(aa, fwidth(vWall.x) * .55);
    vec3 wash = vWash;
    if (vBand.a > .5) {
      float y = vWall.y;
      // A low dado and a narrow high frieze. Filter the brass lines at a distance.
      float edge = min(y - 1.02, abs(y - 4.74) - .16);
      wash = mix(vBand.rgb, wash, smoothstep(-aa, aa, edge));
      float gilding = 1. - smoothstep(.012 - aa, .012 + aa, min(abs(edge), abs(edge + .061)));
      if (abs(y - 4.74) < .112 && scale < .12) {
        vec2 p = vec2(fract(vWall.x / .4 + .5) * .4 - .2, y - 4.74);
        vec2 q = abs(p);
        float line;
        if (vBand.a < 1.5) {
          float turn = p.x < 0. ? -p.y : p.y;
          line = min(max(abs(turn - .065), q.x - .15), max(abs(q.x - .15), -turn));
          line = min(line, max(q.x - .012, q.y - .065));
        } else if (vBand.a < 2.5) {
          line = abs(q.x * .52 + q.y - .081);
        } else if (vBand.a < 3.5) {
          line = min(abs(q.x - .052), abs(q.x - .104));
        } else {
          line = min(abs(length(q) - .073), length(q) - .012);
        }
        gilding = max(gilding, (1. - smoothstep(.009 - scale, .009 + scale, line)) * (1. - smoothstep(.025, .095, scale)));
      }
      wash = mix(wash, vec3(1.65, 1.02, .44), gilding * min(1., .028 / aa));
    }
    irradiance *= wash;
    reflectedLight.directDiffuse *= wash;
    #include <lights_fragment_end>
  `);
}
