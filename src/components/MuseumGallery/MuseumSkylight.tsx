import {useEffect, useMemo} from 'react';
import {DoubleSide, type ShaderMaterialParameters} from 'three';
import {MUSEUM_ATRIUM as roof} from '../../data/museum/museumEntranceAtrium';
import {useAtriumMotion} from './museumAtriumMotion';
import {makeAtriumGlazing} from './museumAtriumRoof';
import {cloudField} from './museumDaylight';

const vertexShader = `
  varying vec3 vPane, vRay;
  void main() {
    vPane = position;
    vec4 world = modelMatrix * vec4(position,1.);
    vRay = world.xyz - cameraPosition;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = `
  varying vec3 vPane, vRay;
  ${cloudField}
  void main() {
    // Project onto a high, horizontal layer. The sky stays at infinity as
    // visitors walk beneath it. Only the reflections belong to the glass.
    vec3 ray = normalize(vRay);
    vec2 slope = ray.xz / max(.12, ray.y);
    vec2 uv = cloudUV(slope);
    vec2 cloud = texture2D(cloudLayer, uv).rg;
    float high = texture2D(cloudLayer, slope * vec2(.20,.49) + vec2(.16,.4)
                              - seconds * vec2(.0017,.0002)).r;
    float sun = max(0., dot(ray, normalize(vec3(sunSlope.x,1.,sunSlope.y))));
    vec3 blue = mix(vec3(.86,.915,.99), vec3(.085,.344,.744), pow(ray.y,.67));
    blue += vec3(.113,.10,.083) * high + vec3(.21,.175,.10) * pow(sun, 8.);
    vec3 cloudColor = vec3(.94,.99,1.06) * cloud.g * 1.32 + vec3(.09,.059,.022) * cloud.r;
    vec3 sky = blue * (1. - cloud.r) + cloudColor;
    sky += vec3(1.,.87,.59) * (.42 * pow(sun, 55.) + 2. * pow(sun, 520.)) * (1. - .82 * cloud.r);

    // Recesses at the glazing bars and a little reflected brass.
    float r = length(vPane.xz);
    float a = atan(vPane.z,vPane.x);
    float n = ${(roof.ribs/2).toFixed(1)};
    float rib = r * abs(sin(a * n)) / n;
    float edge = 1. - smoothstep(0.,.12,rib);
    float pane = floor(a * n / 3.14159265);
    float tint = .986 + .014 * sin(pane * 13.53);
    sky = mix(sky,vec3(.91,.84,.70),.043 + .084 * (1. - ray.y));
    sky *= tint - .16 * edge - .20 * smoothstep(10.,10.65,r);
    gl_FragColor = vec4(sky, 1.);
    #include <colorspace_fragment>
  }
`;

export function MuseumSkylight() {
  const {time, clouds, showSky} = useAtriumMotion();
  // Constructor arguments preserve the shared clock and sampler references.
  // Fiber copies the individual entries of a declarative uniforms prop.
  const args = useMemo<[ShaderMaterialParameters]>(() => [{
    uniforms: {seconds: time, cloudLayer: clouds}, vertexShader, fragmentShader,
    side: DoubleSide, toneMapped: false,
  }], [time, clouds]);
  const glass = useMemo(makeAtriumGlazing, []);
  useEffect(() => () => glass.dispose(), [glass]);
  return <mesh position={[roof.centerX,0,roof.centerZ]} geometry={glass} onBeforeRender={showSky}
    userData={{museumEntranceFeature: 'skylight'}}>
    <shaderMaterial args={args}/>
  </mesh>;
}
