import {useThree} from '@react-three/fiber';
import {useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import {BufferGeometry, Color, DoubleSide, Float32BufferAttribute, type Mesh, type MeshBasicMaterial, type Scene} from 'three';
import type {MuseumPoint} from '../../data/museum/museumWorldTypes';
import type {MuseumArcadeMotionState} from './museumMovement';
import type {MuseumSceneRuntimeProps} from './museumRuntime';
import {advanceMuseumFloorWalk, planMuseumFloorWalk, type MuseumFloorWalk} from './museumFloorWalk';

// One untextured mesh, sharing the transparent vertex-colour program used
// for shadows. The compass is absent from picking and from idle draws.
function compassGeometry() {
  const geometry = new BufferGeometry();
  const positions: number[] = [], colors: number[] = [];
  const bronze = new Color('#473522'), brass = new Color('#e9b879'), light = new Color('#fff2c3');
  function vertex(radius: number, angle: number, ink: Color) {
    positions.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    colors.push(ink.r, ink.g, ink.b);
  }
  function ring(inner: number, outer: number, ink: Color) {
    for (let i = 0; i < 64; i++) {
      const a = i * Math.PI / 32, b = (i + 1) * Math.PI / 32;
      vertex(inner, a, ink); vertex(outer, b, ink); vertex(outer, a, ink);
      vertex(inner, a, ink); vertex(inner, b, ink); vertex(outer, b, ink);
    }
  }
  ring(.78, .83, bronze);
  ring(.83, .94, light);
  ring(.94, 1, bronze);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, tip = i % 2 ? .42 : .73;
    vertex(0, a, brass); vertex(.2, a + Math.PI / 8, brass); vertex(tip, a, brass);
    vertex(0, a, light); vertex(tip, a, light); vertex(.2, a - Math.PI / 8, light);
  }
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

// People are separate from the architecture's click targets. Reject a hit
// behind a visible visitor without raycasting all the animated skeletons.
function visitorInWay(scene: Scene, start: MuseumPoint, end: MuseumPoint) {
  const dx = end.x - start.x, dz = end.z - start.z;
  let occupied = false;
  scene.traverseVisible(object => {
    if (occupied || !object.userData.museumVisitor) return;
    const m = object.matrixWorld.elements;
    const x = m[12] - start.x, z = m[14] - start.z;
    const u = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz)));
    occupied = Math.hypot(x - dx * u, z - dz * u) < .27;
  });
  return occupied;
}

type FloorWalkOptions = Pick<MuseumSceneRuntimeProps,
  'definition' | 'poseRef' | 'inputRef' | 'poseRevision' | 'reducedMotion'> & {enabled: boolean};

export function useMuseumPointWalk({definition, poseRef, inputRef, poseRevision, reducedMotion, enabled}: FloorWalkOptions) {
  const scene = useThree(state => state.scene);
  const camera = useThree(state => state.camera);
  const invalidate = useThree(state => state.invalidate);
  const walk = useRef<MuseumFloorWalk | undefined>(undefined);
  const compass = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null);
  const geometry = useMemo(compassGeometry, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useLayoutEffect(() => {
    inputRef.current.floorDestination = undefined;
    walk.current = undefined;
    if (compass.current?.visible) {
      compass.current.visible = false;
      invalidate();
    }
  }, [definition.id, enabled, inputRef, invalidate, poseRevision]);

  function step(rawDelta: number, motion: MuseumArcadeMotionState) {
    const input = inputRef.current;
    const hit = input.floorDestination;
    if (!hit && !walk.current) return;
    const pose = poseRef.current;
    const marker = compass.current;
    if (enabled && hit && motion.mode === 'grounded'
      && !input.forward && !input.strafe && !input.lookX && !input.lookY && !input.turn
      && !input.jumpRequested && !input.slideRequested) {
      if (walk.current?.hit !== hit) {
        walk.current = planMuseumFloorWalk(definition, pose, hit);
        if (walk.current && visitorInWay(scene, camera.position, hit)) walk.current = undefined;
      }
      const path = walk.current;
      const movement = path && advanceMuseumFloorWalk(path, pose, input.walkingSpeed, rawDelta);
      if (path && movement) {
        if (marker) {
          marker.visible = true;
          marker.position.set(hit.x, hit.y+.015, hit.z);
          const radius = Math.min(.53, .24 + path.remaining * .016);
          marker.scale.setScalar(radius);
          marker.material.opacity = reducedMotion ? .84 : Math.min(.92, .48 + path.elapsed * 4, path.remaining / .6);
        }
        return {...input, ...movement};
      }
    }
    if (marker) marker.visible = false;
    walk.current = undefined;
    input.floorDestination = undefined;
  }

  return {step, marker: <mesh ref={compass} geometry={geometry} visible={false} name="Walking destination">
    <meshBasicMaterial vertexColors transparent depthWrite={false} side={DoubleSide} forceSinglePass toneMapped={false}/>
  </mesh>};
}
