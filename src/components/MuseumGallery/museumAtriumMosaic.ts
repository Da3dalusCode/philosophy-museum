// Opus sectile below the armillary. Measure the cuts in floor metres and
// integrate narrow fillets over a pixel at shallow viewing angles.
export const atriumMosaic = `
  float cutBand(float distanceToCentre, float halfWidth, float pixel) {
    return clamp(.5 + (halfWidth - abs(distanceToCentre)) / pixel, 0., min(1., 2. * halfWidth / pixel));
  }

  vec3 inlaidStone(vec2 floorPoint, vec2 centre) {
    vec2 p = floorPoint - centre;
    float r = length(p);
    vec2 pixel = max(fwidth(p), vec2(.002));
    float dr = max(.003, fwidth(r));
    if (r > 9.56 + dr) return vec3(1.);

    // The nearest two of eight identical circles. Fold the octants to
    // obtain both distances from two dot products, without a loop.
    vec2 q = abs(p);
    float diagonal = .70710678 * (q.x + q.y);
    float axis = max(q.x, q.y);
    vec2 arcs = sqrt(max(vec2(.0001), r*r + 4.6*4.6 - 9.2*vec2(axis, diagonal))) - 2.7;
    // Continue the bronze fillet across one ribbon at each intersection.
    // The upper ribbon alternates at the inner and outer crossings.
    float sense = p.x * p.y * (q.x - q.y) * (r - 4.25);
    float upper = abs(sense > 0. ? arcs.x : arcs.y);
    float petal = min(abs(arcs.x), abs(arcs.y));
    float width = max(.003, max(pixel.x, pixel.y));
    vec3 verde = vec3(.14,.66,.79);
    vec3 ivory = vec3(3.48,3.52,3.33);
    vec3 bronze = vec3(2.35,1.53,.65);
    vec3 basalt = vec3(.22,.25,.26);
    vec3 piece = mix(verde, vec3(.43,1.04,1.13),
      smoothstep(-width, width, max(arcs.x,arcs.y)));
    piece = mix(piece, basalt, cutBand(petal,.31,width));
    float crossing = cutBand(upper-.27,.04,width);
    piece = mix(piece, ivory, cutBand(petal,.23,width) * (1. - crossing));
    piece = mix(piece, bronze, max(cutBand(petal-.27,.021,width), cutBand(upper-.27,.021,width)));

    // A double bezel encloses the central boss. A wider verde annulus
    // carries 24 ivory roundels and a divided scale like the horizon ring.
    piece = mix(piece, verde, max(smoothstep(7.45,7.6,r), 1. - smoothstep(1.49,1.63,r)));
    piece = mix(piece, bronze, cutBand(r,.91,dr));
    piece = mix(piece, ivory, cutBand(r-1.23,.14,dr));
    piece = mix(piece, basalt, cutBand(r,.68,dr));
    piece = mix(piece, verde, cutBand(r,.59,dr));
    piece = mix(piece, ivory, cutBand(abs(r-8.48)-.594,.134,dr));
    piece = mix(piece, basalt, cutBand(abs(r-8.48)-.882,.075,dr));
    piece = mix(piece, bronze, cutBand(abs(r-8.48)-.882,.034,dr));
    if (r > 7.65) {
      float angle = atan(p.y,p.x) * 3.81971863;
      float along = (fract(angle + .5) - .5) * 2.22;
      float across = r - 8.48;
      float dw = max(.003, dot(abs(p.yx)/r, pixel));
      float tick = abs(fract(4. * angle + .5) - .5) * .555;
      piece = mix(piece, bronze, cutBand(tick,.036,dw) * cutBand(across,.255,dr));
      float cab = length(vec2(along,across));
      piece = mix(piece, ivory, cutBand(cab,.317,width));
      piece = mix(piece, basalt, cutBand(cab,.202,width));
      piece = mix(piece, bronze, cutBand(cab,.128,width));
    }

    // Leave a dark reveal on either side of the uninterrupted brass
    // wayfinding strip, including the two right angles at the centreline.
    float route = min(max(-floorPoint.x, abs(floorPoint.y)),
                      max(floorPoint.x, abs(floorPoint.y-14.)));
    route = min(route, max(abs(floorPoint.x), abs(floorPoint.y-7.)-7.));
    piece = mix(piece, basalt, cutBand(route,.29,width));
    return mix(vec3(1.), piece, cutBand(r,9.52,dr));
  }
`;
