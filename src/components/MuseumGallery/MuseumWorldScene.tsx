import {ReceptionDetail} from './guide/reception.js';
import {cityBytes, cityReservation, CityDetailBudget} from './MuseumCityDetail';
import {Group,Frustum,Matrix4} from 'three';
import {museumWalkingFov} from './museumExhibitArrival';
import type {MuseumDocentFrame} from './museumDocentFrame';
import {MuseumArtStudy, useStudyTarget} from './MuseumArtStudy';
import {raphaelLevel, raphaelReservation, raphaelZoom} from './museumRaphaelStudy';
import {visitZoom} from './museumVisitFocus';
import {museumFloorLevel} from '../../data/museum/museumAuditorium';
import {CurtainContext} from './auditorium/useHouseCurtain';
import {DoorContext} from './auditorium/useHouseDoors';
import {Canvas, useFrame, useThree} from '@react-three/fiber';
import {
  Component,
  lazy,
  memo,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import {
  Box3,
  Light,
  type Material,
  Mesh,
  type Object3D,
  PerspectiveCamera,
  Vector3,
  type WebGLRenderer,
} from 'three';
import type {
  MuseumExhibitRef,
  MuseumInteractionTarget,
  MuseumSupplementalExhibitRef,
} from '../../data/museum/museumWorldTypes';
import {
  getMuseumConnectionTargetHallId,
  getMuseumHallDefinition,
  getMuseumNodeConnections,
  getMuseumRuntimeNode,
} from '../../data/museum/museumBuildingRuntime';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {museumAtriumDetailsResident, studyDimensions, type MuseumDoorwayDetail} from '../../data/museum/museumTextureBudget';
import {AtriumMotionProvider} from './museumAtriumMotion';
import {MuseumPeople} from './MuseumPeople';
import {useMuseumPointWalk} from './MuseumPointWalk';
import {MuseumInstruments} from './MuseumInstruments';
import {MuseumGreekCases} from './MuseumGreekCases';
import {greekHall} from '../../data/museum/museumGreekCases';
import {MuseumBronzeCase} from './MuseumBronzeCase';
import {MUSEUM_BRONZE_VISIT} from '../../data/museum/museumInstrumentGeometry';
import {MuseumSound, useMuseumPeopleAudio} from './museumPeopleAudio';
import {MuseumGalleryPlants, MuseumPlantProvider} from './MuseumAtriumPlants';
import {galleryPlants} from '../../data/museum/museumGalleryPlants';
import {MuseumGalleryTextiles} from './MuseumGalleryTextiles';
import {galleryWeave} from './museumWeave';
import {useMuseumLighting} from './museumLightingResource';
import {isMuseumCoherentPilotEnabled, museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import {getMuseumHallCatalog, type MuseumPublicHallId} from '../../data/museumCatalog';
import {
  advanceMuseumPlayerFrame,
  createMuseumArcadeMotionState,
  resolveMuseumArcadeCameraOffset,
} from './museumMovement';
import {createMuseumRenderClock} from './museumMotionPressure';
import {
  museumHallContentIsActive,
  museumHallEntryReadinessKey,
  MUSEUM_READINESS_GATE_CONFIG,
  MUSEUM_READINESS_PRESENTATIONS,
  resolveMuseumHallRenderedReadinessKeys,
  resolveMuseumReadinessGateGeometry,
  resolveMuseumReadinessGateStatus,
  resolveMuseumHallApproachAtPose,
  type MuseumHallApproach,
  type MuseumHallLoadStatus,
  type MuseumSceneRuntimeProps,
} from './museumRuntime';
import {loadMuseumHallContent, type MuseumHallRegistration} from './museumWorldRegistry';
import {MuseumMediaReadiness, type MuseumPendingMedia} from './museumMediaReadiness';
import type {MuseumAssetId} from '../../data/museum/museumAssetTypes';
import {museumPoseToWorld} from './museumWorldTransform';
import {resolveMuseumInteractionTargetAtPose} from './museumInteractionTarget';
import {advanceMuseumPhysicalFrame, museumConnectionAtPose, resolveMuseumStep} from './museumHallTransitions';
import {MuseumBuildingArchitecture} from './MuseumBuildingArchitecture';
import {installMuseumVisibility} from './museumVisibility';
import {MuseumRenderPreparation, museumPreparationEnabled} from './MuseumRenderPreparation';
import {
  planMuseumContentRetention,
  MuseumHallRetentionProvider,
} from './MuseumContentRetention';
import {usePlaqueTexture} from './plaqueTextures';
import {
  museumPilotDebugEnabled,
  registerMuseumPilotPerformanceSampler,
  registerMuseumPilotSceneReader,
  type MuseumPilotMaterialTelemetry,
  type MuseumPilotPerformanceSample,
} from './museumPilotDebug';

function DoorReadinessGate({title, entrance, status}: {
  title: string;
  entrance: MuseumSceneRuntimeProps['definition']['entrances'][number];
  status: Exclude<MuseumHallLoadStatus, 'ready'>;
}) {
  const presentation = MUSEUM_READINESS_PRESENTATIONS[status];
  const geometry = resolveMuseumReadinessGateGeometry(entrance);
  const texture = usePlaqueTexture({
    title: presentation.title,
    kicker: title,
    subtitle: presentation.subtitle,
    accent: presentation.accent,
    width: MUSEUM_TEXTURE_SPECS.readinessSign.width,
    height: MUSEUM_TEXTURE_SPECS.readinessSign.height,
  });
  return <group
    position={[entrance.position.x, 0, entrance.position.z]}
    rotation={[0, geometry.rotation, 0]}
    userData={{museumReadinessGate: true, status, nonOccluding: true}}
  >
    <mesh position={[0, MUSEUM_READINESS_GATE_CONFIG.threshold.centerY, MUSEUM_READINESS_GATE_CONFIG.threshold.centerZ]} userData={{readinessThreshold: true}}>
      <boxGeometry args={[geometry.thresholdWidth, MUSEUM_READINESS_GATE_CONFIG.threshold.height, MUSEUM_READINESS_GATE_CONFIG.threshold.depth]}/>
      <meshBasicMaterial color={presentation.accent} toneMapped={false}/>
    </mesh>
    {[-geometry.stanchionOffset, geometry.stanchionOffset].map((x) => <group key={x} position={[x, 0, MUSEUM_READINESS_GATE_CONFIG.stanchion.centerZ]}>
      <mesh position={[0, MUSEUM_READINESS_GATE_CONFIG.stanchion.postCenterY, 0]}>
        <cylinderGeometry args={[
          MUSEUM_READINESS_GATE_CONFIG.stanchion.postTopRadius,
          MUSEUM_READINESS_GATE_CONFIG.stanchion.postBottomRadius,
          MUSEUM_READINESS_GATE_CONFIG.stanchion.postHeight,
          12,
        ]}/>
        <meshStandardMaterial color="#272827" metalness={.72} roughness={.34}/>
      </mesh>
      <mesh position={[0, MUSEUM_READINESS_GATE_CONFIG.stanchion.markerCenterY, 0]}>
        <sphereGeometry args={[MUSEUM_READINESS_GATE_CONFIG.stanchion.markerRadius, 12, 8]}/>
        <meshBasicMaterial color={presentation.accent} toneMapped={false}/>
      </mesh>
    </group>)}
    <mesh position={[geometry.plaqueX, MUSEUM_READINESS_GATE_CONFIG.plaque.centerY, MUSEUM_READINESS_GATE_CONFIG.plaque.backingCenterZ]}>
      <boxGeometry args={[
        geometry.plaqueWidth + MUSEUM_READINESS_GATE_CONFIG.plaque.backingPadding,
        geometry.plaqueHeight + MUSEUM_READINESS_GATE_CONFIG.plaque.backingPadding,
        MUSEUM_READINESS_GATE_CONFIG.plaque.backingDepth,
      ]}/>
      <meshStandardMaterial color="#202120" roughness={.42} metalness={.5}/>
    </mesh>
    <mesh position={[geometry.plaqueX, MUSEUM_READINESS_GATE_CONFIG.plaque.centerY, MUSEUM_READINESS_GATE_CONFIG.plaque.planeCenterZ]}>
      <planeGeometry args={[geometry.plaqueWidth, geometry.plaqueHeight]}/>
      <meshBasicMaterial map={texture} toneMapped={false}/>
    </mesh>
  </group>;
}

function MuseumReadinessGates({definition, readyHallEntryKeys, hallEntryLoadStatus}: Pick<MuseumSceneRuntimeProps, 'definition' | 'readyHallEntryKeys' | 'hallEntryLoadStatus'>) {
  const ready = new Set(readyHallEntryKeys);
  const gates = getMuseumNodeConnections(definition.id).flatMap((connection) => {
    const hallId = getMuseumConnectionTargetHallId(connection);
    const entrance = definition.entrances.find(({id}) => id === connection.localEntranceId);
    if (!hallId || !entrance) return [];
    const readinessKey = museumHallEntryReadinessKey(hallId, connection.targetEntranceId);
    const status = resolveMuseumReadinessGateStatus(
      hallEntryLoadStatus[readinessKey],
      ready.has(readinessKey),
    );
    if (!status || (isMuseumCoherentPilotEnabled() && status !== 'failed')) return [];
    return [{
      id: connection.id,
      title: getMuseumHallCatalog(hallId)?.title ?? 'Connected gallery',
      entrance,
      status,
    }];
  });
  if (!gates.length) return null;
  return <group position={[definition.worldTransform.x, 0, definition.worldTransform.z]} rotation={[0, definition.worldTransform.yaw, 0]}>
    {gates.map((gate) => <DoorReadinessGate key={gate.id} title={gate.title} entrance={gate.entrance} status={gate.status}/>)}
  </group>;
}

class WorldSceneErrorBoundary extends Component<{
  children: ReactNode;
  onError: (error: unknown) => void;
}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError(): {failed: boolean} { return {failed: true}; }
  componentDidCatch(error: unknown, _info: ErrorInfo): void { this.props.onError(error); }
  render() { return this.state.failed ? null : this.props.children; }
}

class HallContentErrorBoundary extends Component<{
  children: ReactNode;
  hallId: MuseumPublicHallId;
  onError: MuseumSceneRuntimeProps['onHallContentError'];
}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError(): {failed: boolean} { return {failed: true}; }
  componentDidCatch(error: unknown): void { this.props.onError(this.props.hallId, error); }
  render() { return this.state.failed ? null : this.props.children; }
}

const interactionTargetKey = (target: MuseumInteractionTarget | undefined): string => {
  if (!target) return '';
  if (target.kind === 'entrance-stop') return target.furnishingId;
  if (target.kind === 'exhibit') return `${target.kind}:${target.hallId}:${target.exhibitId}`;
  if (target.kind === 'supplemental-exhibit') return `${target.kind}:${target.hallId}:${target.supplementalExhibitId}`;
  return `${target.kind}:${target.nodeId}:${target.kioskId}`;
};

function MuseumPlayerRig({
  definition,
  docent,
  active,
  blocked,
  poseRevision,
  reducedMotion,
  inputRef,
  poseRef,
  onNearbyInteractionChange,
  onNearbyVisualChange,
  readyHallEntryKeys,
  onNodeTransition,
  onNodeTransitionBlocked,
  onApproachHall,
}: Pick<
  MuseumSceneRuntimeProps,
  'definition' | 'active' | 'blocked' | 'poseRevision' | 'reducedMotion' | 'inputRef' | 'poseRef' | 'onNearbyInteractionChange'
  | 'readyHallEntryKeys' | 'onNodeTransition' | 'onNodeTransitionBlocked' | 'onApproachHall' | 'docent'
> & {onNearbyVisualChange: (target: MuseumInteractionTarget | undefined) => void}) {
  const {camera, invalidate, size: viewportSize, scene} = useThree();
  const {seat, update: updateSeat} = useContext(CurtainContext);
  const inHouse = definition.kind === 'auditorium';
  const picturesReady = useMemo(()=>(ids:string[])=>{
    const waiting = new Set(ids);
    if (waiting.size) scene.traverseVisible(object=>{
      const id = object.userData.studyAsset;
      if (id) waiting.delete(id);
    });
    return !waiting.size;
  },[scene]);
  const lastNearbyRef = useRef<MuseumInteractionTarget | undefined>(undefined);
  const transitionLatchRef = useRef<string | undefined>(undefined);
  const transitionTargetRef = useRef<string | undefined>(undefined);
  const blockedTransitionLatchRef = useRef<string | undefined>(undefined);
  const layout = definition.layout;
  const readyHallEntrySet = useMemo(() => new Set(readyHallEntryKeys), [readyHallEntryKeys]);
  const approachedHallRef = useRef<MuseumHallApproach | undefined>(undefined);
  const arcadeMotionRef = useRef(createMuseumArcadeMotionState());
  const movingRef = useRef(false);
  const walk = useMuseumPointWalk({definition, inputRef, poseRef, poseRevision, reducedMotion,
    enabled: active && !blocked && !docent && seat.phase==='walking'});
  const wake = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (!docent) return;
    if (active && !blocked) invalidate();
    return () => {
      clearTimeout(wake.current);
      docent.suspend();
    };
  }, [active, blocked, docent, invalidate]);

  useEffect(() => {
    const requestFrame = () => invalidate();
    inputRef.current.requestFrame = requestFrame;
    return () => {
      if (inputRef.current.requestFrame === requestFrame) delete inputRef.current.requestFrame;
    };
  }, [inputRef, invalidate]);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    // Keep the table and both ends of the kinetic reliefs in a narrow
    // visitor's field of view without moving them through a fellow guest.
    const width = Math.max(1,viewportSize.width);
    const portraitFov = 2 * Math.atan(.59*viewportSize.height/width) * 180/Math.PI;
    camera.fov = docent ? Math.min(104,Math.max(layout.cameraFov,portraitFov))
      : museumWalkingFov(layout.cameraFov, width/Math.max(1,viewportSize.height));
    camera.near = .08;
    camera.far = layout.cameraFar;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, docent, invalidate, layout.cameraFar, layout.cameraFov, viewportSize.width, viewportSize.height]);

  const applyPose = useCallback(() => {
    const pose = poseRef.current;
    const worldPose = museumPoseToWorld(definition, pose);
    camera.position.set(
      worldPose.x,
      layout.eyeHeight + museumFloorLevel(definition.id,pose,true) - seat.lower*(layout.eyeHeight-1.22) + resolveMuseumArcadeCameraOffset(arcadeMotionRef.current, reducedMotion),
      worldPose.z,
    );
    camera.rotation.order = 'YXZ';
    camera.rotation.set(worldPose.pitch, worldPose.yaw, 0);
    camera.updateMatrixWorld();
  }, [camera, definition, layout.eyeHeight, poseRef, reducedMotion, seat]);

  const publishNearby = useCallback(() => {
    const next = resolveMuseumInteractionTargetAtPose(definition, poseRef.current);
    const nextKey = interactionTargetKey(next);
    const previous = lastNearbyRef.current;
    const previousKey = interactionTargetKey(previous);
    if (nextKey === previousKey) return;
    lastNearbyRef.current = next;
    onNearbyVisualChange(next);
    onNearbyInteractionChange(next);
  }, [definition, onNearbyInteractionChange, onNearbyVisualChange, poseRef]);

  const prepareDoorway = useCallback((previous?: {x: number; z: number}) => {
    const pose = poseRef.current;
    const last = approachedHallRef.current;
    const next = resolveMuseumHallApproachAtPose(definition, pose, last,
      previous && {x: pose.x - previous.x, z: pose.z - previous.z});
    if (last?.hallId === next?.hallId && last?.entranceId === next?.entranceId) return;
    approachedHallRef.current = next;
    onApproachHall(next);
  }, [definition, onApproachHall, poseRef]);

  useLayoutEffect(() => {
    // A physical doorway continues the same jump or slide. A reset, map
    // jump or direct link still starts with the visitor on the floor.
    if (transitionTargetRef.current !== definition.id) {
      movingRef.current = false;
      arcadeMotionRef.current = createMuseumArcadeMotionState();
      inputRef.current.jumpRequested = false;
      inputRef.current.slideRequested = false;
    }
    transitionLatchRef.current = undefined;
    blockedTransitionLatchRef.current = undefined;
    approachedHallRef.current = undefined;
  }, [definition.id, inputRef, poseRevision]);

  // A change to the curtain collider refreshes the view in place. Only a
  // new arrival above can reset a jump, slide, or pending doorway crossing.
  useLayoutEffect(() => {
    applyPose();
    publishNearby();
    invalidate();
  }, [applyPose, invalidate, poseRevision, publishNearby, updateSeat]);

  useEffect(() => {
    if (!isMuseumCoherentPilotEnabled()) return;
    if ((active && !blocked) || definition.id === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId) prepareDoorway();
  }, [active, blocked, definition.id, poseRevision, prepareDoorway]);

  useEffect(() => {
    if (active && !blocked) return;
    const input = inputRef.current;
    input.forward = 0;
    input.strafe = 0;
    input.jumpRequested = false;
    input.slideRequested = false;
    input.lookX = 0;
    input.lookY = 0;
    input.turn = 0;
    movingRef.current = false;
    arcadeMotionRef.current = createMuseumArcadeMotionState();
    applyPose();
    publishNearby();
    invalidate();
  }, [active, applyPose, blocked, inputRef, invalidate, publishNearby]);

  useFrame(({size}, rawDelta) => {
    // Bring the real 3D view closer without moving the visitor or changing
    // the E target. Use the same camera for picking and visibility tests.
    const intro = docent && !docent.freeLook && docent.get().following ? docent.frame.poster ?? 0 : 0;
    const lens = camera instanceof PerspectiveCamera ? Math.max(
      raphaelZoom(docent,camera,reducedMotion), visitZoom(docent,camera,reducedMotion),
      1+intro*Math.min(3.15,2.8*camera.aspect),
    ) : 1;
    // Fit both lecterns through the visitor's own lens in either row.
    const magnification = inHouse && seat.phase==='seated' && camera instanceof PerspectiveCamera
      ? Math.max(1.1,Math.min(seat.row===1 ? 3.45 : 6.1,
          camera.aspect*Math.tan(camera.fov*Math.PI/360)/(seat.row===1 ? .384 : .205))) : 2.25;
    const zoom = active && !blocked && inputRef.current.magnify ? magnification*lens : lens;
    if (camera.zoom !== zoom) {
      const offset = zoom-camera.zoom;
      camera.zoom = reducedMotion || blocked || !active || Math.abs(offset)<.006
        ? zoom : camera.zoom+offset*(1-Math.exp(-22*Math.min(.05,rawDelta)));
      camera.updateProjectionMatrix();
      if (camera.zoom !== zoom) invalidate();
    }
    if (!active || blocked) return;
    // The target node is committed after the crossing frame returns. Do not
    // let the source rig reinterpret its resolved arrival as source-local data.
    const transitionTargetId = transitionTargetRef.current;
    if (transitionTargetId) {
      if (transitionTargetId !== definition.id) return;
      transitionTargetRef.current = undefined;
    }
    const input = inputRef.current;
    const pose = poseRef.current;
    let changed = false;
    let physicalFrame: ReturnType<typeof advanceMuseumPhysicalFrame> | undefined;
    if (docent) {
      if (docent.awaitingRoom(definition)) return;
      clearTimeout(wake.current);
      const sideVisit = docent.get().aside;
      const tracking = docent.tour.continuous && docent.get().following;
      const previous = tracking ? {...pose} : undefined;
      // Retry the same position until the adjacent scene is ready. Advancing
      // the score while a gate is closed would strand the group across it.
      const holding = tracking && Boolean(blockedTransitionLatchRef.current);
      const delay = docent.tick(pose,holding ? 0 : rawDelta,size.width/size.height,reducedMotion,definition,picturesReady);
      docent.frame.continuousDraw = delay===0 && !holding;
      if (poseRef.current !== pose) return; // A skip or rejoin changed rooms.
      changed = docent.get().following || sideVisit !== docent.get().aside;
      if (previous && changed && (pose.x!==previous.x || pose.z!==previous.z)) {
        physicalFrame = resolveMuseumStep(definition,previous,{...pose},readyHallEntrySet);
        if (physicalFrame.kind === 'blocked') {
          pose.x = previous.x;
          pose.z = previous.z;
          docent.suspend();
        } else blockedTransitionLatchRef.current = undefined;
      }
      if (physicalFrame?.kind === 'blocked') wake.current = window.setTimeout(()=>invalidate(),90);
      else if (!delay) invalidate();
      else if (Number.isFinite(delay)) wake.current = window.setTimeout(() => invalidate(),delay);
    }
    const riding = inHouse && seat.phase !== 'walking';
    if (riding) {
      arcadeMotionRef.current = createMuseumArcadeMotionState();
      input.floorDestination = undefined;
      input.jumpRequested = input.slideRequested = false;
      if (updateSeat(pose,rawDelta)) {
        changed = true;
        invalidate();
      }
    }
    const arcadeFrame = advanceMuseumPlayerFrame({
      previous: arcadeMotionRef.current, input, pose, zoom: camera.zoom, rawDelta,
      continuing: movingRef.current, floorStep: riding ? () => ({...input, forward:0, strafe:0}) : walk.step,
      move: (motion, delta) => {
        physicalFrame = advanceMuseumPhysicalFrame({
          definition, pose, input: motion, rawDelta: delta, readyHallEntryKeys: readyHallEntrySet,
        });
        pose.x = physicalFrame.pose.x;
        pose.z = physicalFrame.pose.z;
        if (physicalFrame.pose.auditoriumStorey) pose.auditoriumStorey = physicalFrame.pose.auditoriumStorey;
        else if (pose.auditoriumStorey) delete pose.auditoriumStorey;
        // React must commit a crossing before any further local movement.
        return physicalFrame.kind === 'moved';
      },
    });
    arcadeMotionRef.current = arcadeFrame.state;
    movingRef.current = Boolean(arcadeFrame.forward || arcadeFrame.strafe || arcadeFrame.active || input.turn);
    if (arcadeFrame.changed) changed = true;

    if (inHouse && !riding) updateSeat(pose,0);
    if (!changed) return;
    if (pose.arrival && (Math.hypot(pose.x-pose.arrival.x,pose.z-pose.arrival.z) >= .38 ||
      Math.cos(pose.yaw-pose.arrival.yaw) <= .91)) delete pose.arrival;
    prepareDoorway(physicalFrame?.previousPose);
    if (physicalFrame?.kind === 'transition') {
      const {connection} = physicalFrame.transition;
      if (transitionLatchRef.current !== connection.id) {
        transitionLatchRef.current = connection.id;
        transitionTargetRef.current = connection.targetNodeId;
        // Submit the final movement step even if React commits the new
        // hall on a later frame. Both local poses map to this same point.
        applyPose();
        if (!onNodeTransition(physicalFrame.transition)) {
          transitionTargetRef.current = undefined;
          transitionLatchRef.current = undefined;
          pose.x = physicalFrame.previousPose.x;
          pose.z = physicalFrame.previousPose.z;
          applyPose();
          publishNearby();
          if (arcadeFrame.forward || arcadeFrame.strafe || arcadeFrame.active || input.lookX || input.lookY || input.turn) invalidate();
        }
      }
      return;
    }
    if (physicalFrame?.kind === 'blocked') {
      const {connection, reason} = physicalFrame;
      // Keep the visitor on the inward side of an unready threshold. Holding
      // movement can then produce a fresh signed-plane crossing as soon as the
      // adjacent hall becomes ready, without asking the visitor to backtrack.
      if (blockedTransitionLatchRef.current !== connection.id) {
        blockedTransitionLatchRef.current = connection.id;
        onNodeTransitionBlocked(connection, reason);
      }
    } else if (!museumConnectionAtPose(definition, pose)) {
      transitionLatchRef.current = undefined;
      blockedTransitionLatchRef.current = undefined;
    }
    applyPose();
    publishNearby();
    if (arcadeFrame.forward || arcadeFrame.strafe || arcadeFrame.active || input.lookX || input.lookY || input.turn) invalidate();
  }, -.5); // Resolve the eye before visitor gaze, culling and spatial audio.
  return walk.marker;
}

const LoadedHall = memo(function LoadedHall({
  registration,
  detail,
  active,
  retainFull,
  admitted,
  entryEntranceId,
  nearby,
  nearbySupplemental,
  visitorMapNearby,
  onSelectExhibit,
  onSelectSupplementalExhibit,
  onSelectVisitorMap,
  onSceneGesture,
  onHallContentReady,
  onHallContentUnavailable,
  onHallContentError,
}: {
  registration: MuseumHallRegistration;
  detail?: MuseumDoorwayDetail;
  active: boolean;
  retainFull: boolean;
  admitted: boolean;
  entryEntranceId?: string;
  nearby?: MuseumExhibitRef;
  nearbySupplemental?: MuseumSupplementalExhibitRef;
  visitorMapNearby: boolean;
  onSelectExhibit: MuseumSceneRuntimeProps['onSelectExhibit'];
  onSelectSupplementalExhibit: MuseumSceneRuntimeProps['onSelectSupplementalExhibit'];
  onSelectVisitorMap: MuseumSceneRuntimeProps['onSelectVisitorMap'];
  onSceneGesture: MuseumSceneRuntimeProps['onSceneGesture'];
  onHallContentReady: MuseumSceneRuntimeProps['onHallContentReady'];
  onHallContentUnavailable: MuseumSceneRuntimeProps['onHallContentUnavailable'];
  onHallContentError: MuseumSceneRuntimeProps['onHallContentError'];
}) {
  const HallContent = useMemo(
    () => lazy(() => loadMuseumHallContent(registration.definition.id)!),
    [registration],
  );
  const pending = useMemo<MuseumPendingMedia>(() => new Map(), [registration]);
  const {prefetch} = registration.definition;
  const readinessKeys = admitted ? resolveMuseumHallRenderedReadinessKeys(
    registration.definition.id,
    active,
    entryEntranceId,
  ) : [];
  const lighting = useMuseumLighting(registration.definition.id);
  // Keep the physical shell visible while the pack loads. Never signal a
  // loaded doorway for a placeholder or build all exhibits twice.
  if (lighting === 'loading') return null;
  return <HallContentErrorBoundary hallId={registration.definition.id} onError={onHallContentError}>
    <Suspense fallback={null}>
      <MuseumMediaReadiness.Provider value={pending}>
        <MuseumHallRetentionProvider retainFull={retainFull}>
          <HallContent
            definition={registration.definition}
            detail={detail}
            active={active}
            entryEntranceId={entryEntranceId}
            nearby={nearby}
            nearbySupplemental={nearbySupplemental}
            visitorMapNearby={visitorMapNearby}
            onSelectExhibit={onSelectExhibit}
            onSelectSupplementalExhibit={onSelectSupplementalExhibit}
            onSelectVisitorMap={onSelectVisitorMap}
            onSceneGesture={onSceneGesture}
          />
        </MuseumHallRetentionProvider>
      </MuseumMediaReadiness.Provider>
      {readinessKeys.map((readinessKey) => <HallRenderedSignal
        key={readinessKey}
        hallId={registration.definition.id}
        readinessKey={readinessKey}
        pending={pending}
        entryAssets={readinessKey === museumHallEntryReadinessKey(registration.definition.id)
          ? prefetch.entrySceneAssetIds
          : prefetch.entrySceneAssetIdsByEntrance?.[entryEntranceId ?? '']}
        onReady={onHallContentReady}
        onUnavailable={onHallContentUnavailable}
      />)}
    </Suspense>
  </HallContentErrorBoundary>;
});

function HallRenderedSignal({hallId, readinessKey, pending, entryAssets, onReady, onUnavailable}: {
  hallId: MuseumPublicHallId;
  readinessKey: string;
  pending: MuseumPendingMedia;
  entryAssets?: readonly MuseumAssetId[];
  onReady: MuseumSceneRuntimeProps['onHallContentReady'];
  onUnavailable: MuseumSceneRuntimeProps['onHallContentUnavailable'];
}) {
  const invalidate = useThree(state => state.invalidate);
  const notify = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    notify.current = () => onReady(hallId, readinessKey);
    invalidate();
    return () => {
      notify.current = undefined;
      // StrictMode remounts the signal synchronously. A simulated unmount
      // must not reject the pending trip while the same signal is live.
      queueMicrotask(() => { if (!notify.current) onUnavailable(hallId, readinessKey); });
    };
  }, [hallId, invalidate, onReady, onUnavailable, readinessKey]);
  useFrame(({gl}) => {
    const ready = notify.current;
    if (!ready) return;
    for (const asset of pending.values()) if (entryAssets?.includes(asset)) return;
    // A deferred draw schedules a retry. Only admit this entrance after
    // Three has actually submitted a frame with its entry assets ready.
    const before = gl.info.render.frame;
    queueMicrotask(() => {
      if (notify.current !== ready || gl.info.render.frame === before) return;
      notify.current = undefined;
      ready();
    });
  });
  return null;
}

const materialTelemetry = (material: Material): MuseumPilotMaterialTelemetry => {
  const source = material as Material & {
    color?: {getHexString: () => string};
    emissive?: {getHexString: () => string};
    roughness?: number;
    metalness?: number;
  };
  return {
    uuid: material.uuid,
    type: material.type,
    ...(source.color ? {color: `#${source.color.getHexString()}`} : {}),
    ...(source.emissive ? {emissive: `#${source.emissive.getHexString()}`} : {}),
    ...(typeof source.roughness === 'number' ? {roughness: source.roughness} : {}),
    ...(typeof source.metalness === 'number' ? {metalness: source.metalness} : {}),
    opacity: material.opacity,
    transparent: material.transparent,
  };
};

function MuseumPilotSceneBridge() {
  const {camera, gl, scene, size, invalidate} = useThree();
  const activePerformanceSampleRef = useRef<{
    deltas: number[];
    interval: ReturnType<typeof createMuseumRenderClock>;
    resolve: (result: MuseumPilotPerformanceSample) => void;
  } | undefined>(undefined);
  const lastPerformanceSampleRef = useRef<MuseumPilotPerformanceSample | undefined>(undefined);

  useFrame((_state, delta) => {
    const sample = activePerformanceSampleRef.current;
    if (!sample) return;
    const interval = sample.interval(gl.info.render.frame, delta);
    if (interval !== undefined) sample.deltas.push(interval * 1000);
    if (sample.deltas.length < 660) {
      invalidate();
      return;
    }
    const measured = sample.deltas.slice(60).sort((left, right) => left - right);
    const result: MuseumPilotPerformanceSample = {
      frameCount: 600,
      p50Milliseconds: measured[Math.floor(measured.length * .5)],
      p95Milliseconds: measured[Math.floor(measured.length * .95)],
      p99Milliseconds: measured[Math.floor(measured.length * .99)],
      maximumMilliseconds: measured.at(-1)!,
    };
    lastPerformanceSampleRef.current = result;
    activePerformanceSampleRef.current = undefined;
    sample.resolve(result);
  });

  useEffect(() => {
    if (!museumPilotDebugEnabled()) return;
    const unregisterReader = registerMuseumPilotSceneReader(() => {
      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      let shadowCasterCount = 0;
      const structuralMeshes: {
        id: string;
        category: string;
        ownerHallId?: string;
        ownerNodeId?: string;
        residencyLayer?: string;
        openingId?: string;
        bounds: {
          min: readonly [number, number, number];
          max: readonly [number, number, number];
        };
        materials: readonly MuseumPilotMaterialTelemetry[];
      }[] = [];
      scene.traverse((object) => {
        if (object instanceof Mesh && object.castShadow) shadowCasterCount += 1;
        const semanticStructuralId = typeof object.userData.museumStructuralId === 'string'
          ? object.userData.museumStructuralId
          : undefined;
        const id = semanticStructuralId
          ?? (typeof object.userData.wallColliderId === 'string'
          ? object.userData.wallColliderId
          : typeof object.userData.structuralWallId === 'string'
            ? object.userData.structuralWallId
            : undefined);
        if (!id) return;
        let owner: Object3D = object;
        let ownerHallId: string | undefined;
        let ownerNodeId: string | undefined;
        let residencyLayer: string | undefined;
        while (owner) {
          if (!ownerHallId && typeof owner.userData.museumHallId === 'string') {
            ownerHallId = owner.userData.museumHallId;
          }
          if (!ownerNodeId && typeof owner.userData.museumPhysicalNodeId === 'string') {
            ownerNodeId = owner.userData.museumPhysicalNodeId;
          }
          if (!residencyLayer && typeof owner.userData.museumStructuralResidency === 'string') {
            residencyLayer = owner.userData.museumStructuralResidency;
          }
          if (!owner.parent) break;
          owner = owner.parent;
        }
        const materialMap = new Map<string, MuseumPilotMaterialTelemetry>();
        object.traverse((child) => {
          if (!(child instanceof Mesh)) return;
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          for (const material of materials) {
            materialMap.set(material.uuid, materialTelemetry(material));
          }
        });
        const bounds = new Box3().setFromObject(object);
        structuralMeshes.push({
          id,
          category: semanticStructuralId?.split(':')[0] ?? 'wall',
          ...(ownerHallId ? {ownerHallId} : {}),
          ...(ownerNodeId ? {ownerNodeId} : {}),
          ...(residencyLayer ? {residencyLayer} : {}),
          ...(typeof object.userData.openingId === 'string'
            ? {openingId: object.userData.openingId}
            : {}),
          bounds: {
            min: [bounds.min.x, bounds.min.y, bounds.min.z],
            max: [bounds.max.x, bounds.max.y, bounds.max.z],
          },
          materials: [...materialMap.values()],
        });
      });
      const lights: {
        id: string;
        role: string;
        ownerHallId?: string;
        uuid: string;
        type: string;
        intensity: number;
        color: string;
        position: readonly [number, number, number];
      }[] = [];
      scene.traverse((object) => {
        if (!(object instanceof Light)) return;
        let owner: Object3D = object;
        let ownerHallId: string | undefined;
        while (owner) {
          if (!ownerHallId && typeof owner.userData.museumHallId === 'string') {
            ownerHallId = owner.userData.museumHallId;
          }
          if (!owner.parent) break;
          owner = owner.parent;
        }
        const position = object.getWorldPosition(new Vector3());
        lights.push({
          id: typeof object.userData.museumLightId === 'string'
            ? object.userData.museumLightId
            : object.type,
          role: typeof object.userData.museumLightRole === 'string'
            ? object.userData.museumLightRole
            : 'unspecified',
          ...(ownerHallId ? {ownerHallId} : {}),
          uuid: object.uuid,
          type: object.type,
          intensity: object.intensity,
          color: `#${object.color.getHexString()}`,
          position: [position.x, position.y, position.z],
        });
      });
      return {
        camera: {
          position: [camera.position.x, camera.position.y, camera.position.z],
          rotation: [camera.rotation.x, camera.rotation.y, camera.rotation.z],
          ...(camera instanceof PerspectiveCamera
            ? {fov: camera.fov, near: camera.near, far: camera.far}
            : {}),
        },
        viewport: {
          width: size.width,
          height: size.height,
          dpr: gl.getPixelRatio(),
        },
        renderer: {
          calls: gl.info.render.calls,
          triangles: gl.info.render.triangles,
          lines: gl.info.render.lines,
          points: gl.info.render.points,
          geometries: gl.info.memory.geometries,
          textures: gl.info.memory.textures,
          programs: gl.info.programs?.length ?? 0,
          toneMapping: gl.toneMapping,
          exposure: gl.toneMappingExposure,
          outputColorSpace: gl.outputColorSpace,
          shadowMapEnabled: gl.shadowMap.enabled,
          shadowMapType: gl.shadowMap.type,
          shadowCasterCount,
        },
        structuralMeshes,
        lights,
        ...(lastPerformanceSampleRef.current ? {
          performanceSample: lastPerformanceSampleRef.current,
        } : {}),
      };
    }, invalidate);
    const unregisterSampler = registerMuseumPilotPerformanceSampler(() => new Promise((resolve, reject) => {
      if (activePerformanceSampleRef.current) {
        reject(new Error('A Museum performance sample is already running.'));
        return;
      }
      activePerformanceSampleRef.current = {deltas: [], interval: createMuseumRenderClock(), resolve};
      invalidate();
    }));
    return () => {
      unregisterReader();
      unregisterSampler();
    };
  }, [camera, gl, invalidate, scene, size.height, size.width]);

  return null;
}

const MemoizedBuilding = memo(MuseumBuildingArchitecture);

// Mount furnishings on approach with the rest of each room. Share the
// same thread pattern sheet across visits to every hall in this canvas.
const GalleryFurnishings = memo(function GalleryFurnishings({hallIds}: {hallIds: readonly string[]}) {
  const map = useMemo(() => museumCollectionStudy() ? galleryWeave() : undefined, []);
  useEffect(() => () => map?.dispose(), [map]);
  if (!map) return null;
  return <>{hallIds.map(id => {
    const hall = getMuseumHallDefinition(id);
    if (!hall) return null;
    const {x, z, yaw} = hall.worldTransform;
    return <group key={id} position={[x,0,z]} rotation={[0,yaw,0]} userData={{museumPlantedHall:id}}>
      <MuseumGalleryPlants placements={galleryPlants(id)}/>
      <MuseumGalleryTextiles hall={hall} map={map}/>
    </group>;
  })}</>;
});

const noTour = () => () => {};
function MuseumWorldContents(props: MuseumSceneRuntimeProps & {
  shadowsEnabled: boolean;
  onMotionResolution?: (dpr: number | undefined) => void;
}) {
  const {scene, camera} = useThree();
  const [nearbyTarget, setNearbyTarget] = useState<MuseumInteractionTarget | undefined>();
  const running = props.active && !props.blocked;
  const {docent} = props;
  const narrating = useSyncExternalStore(docent?.subscribe ?? noTour, () =>
    Boolean(docent && !docent.get().muted && !docent.get().unavailable &&
      docent.get().phase === 'speaking' && docent.tour.stops[docent.get().index-1]?.id === 'husserl-time-consciousness'));
  const tourPaused = useSyncExternalStore(docent?.subscribe ?? noTour, () =>
    Boolean(docent && (docent.get().paused || docent.get().waiting || docent.get().phase === 'answering')));
  const sound = props.atmosphere === 'sound' && museumCollectionStudy();
  const audio = useMuseumPeopleAudio(sound, running, props.definition.id, props.poseRef);
  const coherentProof = isMuseumCoherentPilotEnabled();
  const doors = useContext(DoorContext)?.drive;
  useLayoutEffect(() => {
    if (coherentProof && camera instanceof PerspectiveCamera) return installMuseumVisibility(scene, camera, doors);
  }, [camera, scene, coherentProof, doors]);
  // MuseumPage creates fresh arrays and action closures when an overlay or
  // proximity card changes. Keep the permanent building independent of those
  // updates while always invoking the latest committed interaction handlers.
  const surfaceKey = props.registrations.map(({definition}) => definition.id).join(',');
  const surfaceResidentHallIds = useMemo(() => surfaceKey ? surfaceKey.split(',') : [], [surfaceKey]);
  const actions = useRef(props);
  useLayoutEffect(() => {actions.current = props;});
  // Page updates (including each completed prefetch) must not reset the
  // movement rig, jump, or approach latch via a fresh callback identity.
  const publishInteraction = useCallback((target: MuseumInteractionTarget | undefined) =>
    actions.current.onNearbyInteractionChange(target), []);
  const selectMap = useCallback(() => actions.current.onSelectVisitorMap(), []);
  const selectEntranceStop = useCallback<MuseumSceneRuntimeProps['onSelectEntranceStop']>(
    (gallery,station) => actions.current.onSelectEntranceStop(gallery,station), []);
  const focusGallery = useCallback((gallery?: number) => actions.current.onFocusGallery(gallery), []);
  const selectExhibit = useCallback((ref: MuseumExhibitRef) => actions.current.onSelectExhibit(ref), []);
  const selectSupplemental = useCallback((ref: MuseumSupplementalExhibitRef) => actions.current.onSelectSupplementalExhibit(ref), []);
  const retainedRegistrationRef = useRef<readonly MuseumHallRegistration[]>([]);
  // Resolve through admitted canonical registrations rather than promoting a
  // legacy compatibility route ID into a public content-cache identity.
  const activeContentHallId = props.registrations.find(({definition}) => museumHallContentIsActive({
    physicalNodeId: props.definition.id,
    logicalActiveHallId: props.activeHallId,
    hallId: definition.id,
  }))?.definition.id;
  const connectedEntranceByHallId = useMemo(() => new Map(
    getMuseumNodeConnections(props.definition.id).flatMap((connection) => {
      const hallId = getMuseumConnectionTargetHallId(connection);
      return hallId ? [[hallId, connection.targetEntranceId] as const] : [];
    }),
  ), [props.definition.id]);
  const focus = useStudyTarget(running && coherentProof, props.inputRef, activeContentHallId);
  const tileRequest = useSyncExternalStore(docent?.subscribe ?? noTour, () =>
    raphaelReservation(docent,!props.shadowsEnabled));
  const cityRequest = useSyncExternalStore(docent?.subscribe ?? noTour, () =>
    cityReservation(docent));
  const studyBytes = tileRequest + cityRequest + (focus ? studyDimensions(focus.asset, !props.shadowsEnabled)?.bytes ?? 0 : 0);
  const retention = useMemo(() => coherentProof
    ? planMuseumContentRetention(retainedRegistrationRef.current, props.registrations,
        activeContentHallId, connectedEntranceByHallId, props.definition.id, props.approachedHall?.hallId, studyBytes)
    : undefined, [coherentProof, props.registrations, activeContentHallId, connectedEntranceByHallId, props.definition.id, props.approachedHall?.hallId, studyBytes]);
  const retainedRegistrations = retention?.registrations ?? [];
  const retentionCost = retention?.cost;
  const city = cityRequest>0 && (retentionCost?.studyBytes ?? 0)>=cityBytes;
  const raphael = raphaelLevel(Math.min(tileRequest,retentionCost?.studyBytes ?? 0));
  useLayoutEffect(() => {retainedRegistrationRef.current = retainedRegistrations;}, [retainedRegistrations]);
  const retainedHallIds = useMemo(() => new Set(retainedRegistrations.map(({definition}) => definition.id)), [retainedRegistrations]);
  const admittedHallIds = useMemo(() => new Set(props.registrations.map(({definition}) => definition.id)), [props.registrations]);
  const renderedRegistrations = useMemo(() => coherentProof
    ? [...new Map([...props.registrations, ...retainedRegistrations].map(registration => [registration.definition.id, registration])).values()]
    : props.registrations, [coherentProof, props.registrations, retainedRegistrations]);
  const nearby = nearbyTarget?.kind === 'exhibit' ? nearbyTarget : undefined;
  const nearbySupplemental = nearbyTarget?.kind === 'supplemental-exhibit' ? nearbyTarget : undefined;
  const visitorMapNearby = nearbyTarget?.kind === 'visitor-map';
  // The public hall remains the lighting/content owner while the visitor is in
  // its connector. This prevents a hall from unloading or changing shade at
  // the physical seam before the next hall is actually entered.
  const activeHallLighting = getMuseumHallDefinition(props.activeHallId)?.layout.lighting;
  // These authored values are the Museum's diffuse midtone baseline. Shadow
  // grounding is supplied by the single physical-node key; reducing global
  // fill here darkened every wall and display face without adding depth.
  const hemisphereIntensity = activeHallLighting?.hemisphereIntensity ?? .64;
  const ambientIntensity = activeHallLighting?.ambientIntensity ?? .48;
  useLayoutEffect(() => {
    if (!retentionCost) return;
    scene.userData.museumContentRetention = retentionCost;
    return () => {
      if (scene.userData.museumContentRetention === retentionCost) delete scene.userData.museumContentRetention;
    };
  }, [scene, retentionCost]);
  return <CityDetailBudget.Provider value={city}>
    <MuseumPilotSceneBridge/>
    <MuseumArtStudy focus={focus} compact={!props.shadowsEnabled} available={(retentionCost?.studyBytes ?? 0)-(raphael?.bytes ?? 0)-(city ? cityBytes : 0)}/>
    {museumPreparationEnabled() && <MuseumRenderPreparation
      guided={docent?.frame}
      revision={`${props.definition.id}:${props.readyHallEntryKeys.join(',')}:${[...retainedHallIds].join(',')}`}
      inputRef={props.inputRef}
      onResolution={props.onMotionResolution}
    />}
    <color attach="background" args={['#d8d3ca']}/>
    <hemisphereLight
      args={['#fff8e8', '#48433d', hemisphereIntensity]}
      userData={{museumLightId: 'world:hemisphere', museumLightRole: 'world-base'}}
    />
    <ambientLight
      color="#fff5e5"
      intensity={ambientIntensity}
      userData={{museumLightId: 'world:ambient', museumLightRole: 'world-base'}}
    />
    <AtriumMotionProvider
      detailed={museumAtriumDetailsResident(props.definition.id)}
      compact={!props.shadowsEnabled}
      inEntrance={props.definition.id === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId}
      running={props.active && !props.blocked && !props.reducedMotion && museumCollectionStudy()}
    >
      <MuseumPlantProvider>
        <MemoizedBuilding
          activeNodeId={props.definition.id}
          visitedGalleryNumbers={props.visitedGalleryNumbers}
          activeHallId={props.activeHallId}
          surfaceResidentHallIds={surfaceResidentHallIds}
          shadowsEnabled={props.shadowsEnabled}
          visitorMapNearby={visitorMapNearby}
          onSelectVisitorMap={selectMap}
          entranceStop={nearbyTarget?.kind === 'entrance-stop' ? nearbyTarget.stop : undefined}
          furnishingId={nearbyTarget?.kind === 'entrance-stop' ? nearbyTarget.furnishingId : undefined}
          onSelectEntranceStop={selectEntranceStop}
          onFocusGallery={focusGallery}
          onSceneGesture={props.onSceneGesture}
        />
        <GalleryFurnishings hallIds={surfaceResidentHallIds}/>
      </MuseumPlantProvider>
      {(props.atmosphere !== 'empty' || docent) && museumCollectionStudy() &&
        <MuseumPeople node={props.definition.id} running={running} audio={audio}
          escort={docent?.frame} escortOnly={props.atmosphere === 'empty'}
          reduced={props.reducedMotion} sound={sound} compact={!props.shadowsEnabled}/>}
      {museumCollectionStudy() && surfaceResidentHallIds.includes(greekHall) &&
        <MuseumGreekCases active={props.definition.publicHallId === greekHall} running={running && !tourPaused}
          compact={!props.shadowsEnabled} reduced={props.reducedMotion} tour={docent?.frame}/>}
      {museumCollectionStudy() && surfaceResidentHallIds.includes(MUSEUM_BRONZE_VISIT.hallId) &&
        <MuseumBronzeCase active={props.definition.publicHallId === MUSEUM_BRONZE_VISIT.hallId}
          running={running && !tourPaused} compact={!props.shadowsEnabled}
          reduced={props.reducedMotion} tour={docent?.frame}/>}
      <MuseumSound.Provider value={audio.output}>
        <MuseumInstruments tour={docent?.frame} raphael={raphael} onSelectSupplementalExhibit={selectSupplemental} node={props.definition.id} hallIds={surfaceResidentHallIds}
          quiet={props.atmosphere === 'empty'} narrating={narrating} touring={Boolean(docent)}
          running={running && !tourPaused} reduced={props.reducedMotion} sound={sound} compact={!props.shadowsEnabled}/>
      </MuseumSound.Provider>
    </AtriumMotionProvider>
    <MuseumReadinessGates
      definition={props.definition}
      readyHallEntryKeys={props.readyHallEntryKeys}
      hallEntryLoadStatus={props.hallEntryLoadStatus}
    />
    {renderedRegistrations.map((registration) => <LoadedHall
      key={`${registration.definition.id}-${props.hallContentEpochs[registration.definition.id] ?? 0}`}
      registration={registration}
      detail={retention?.detail?.hallId === registration.definition.id ? retention.detail : undefined}
      retainFull={retainedHallIds.has(registration.definition.id)}
      admitted={admittedHallIds.has(registration.definition.id)}
      active={museumHallContentIsActive({
        physicalNodeId: props.definition.id,
        logicalActiveHallId: props.activeHallId,
        hallId: registration.definition.id,
      })}
      entryEntranceId={admittedHallIds.has(registration.definition.id)
        ? connectedEntranceByHallId.get(registration.definition.id)
        : undefined}
      nearby={nearby?.hallId === registration.definition.id ? nearby : undefined}
      nearbySupplemental={nearbySupplemental?.hallId === registration.definition.id ? nearbySupplemental : undefined}
      visitorMapNearby={visitorMapNearby}
      onSelectExhibit={selectExhibit}
      onSelectSupplementalExhibit={selectSupplemental}
      onSelectVisitorMap={selectMap}
      onSceneGesture={props.onSceneGesture}
      onHallContentReady={props.onHallContentReady}
      onHallContentUnavailable={props.onHallContentUnavailable}
      onHallContentError={props.onHallContentError}
    />)}
    <MuseumPlayerRig
      docent={props.docent}
      definition={props.definition}
      active={props.active}
      blocked={props.blocked}
      poseRevision={props.poseRevision}
      reducedMotion={props.reducedMotion}
      inputRef={props.inputRef}
      poseRef={props.poseRef}
      onNearbyInteractionChange={publishInteraction}
      onNearbyVisualChange={setNearbyTarget}
      readyHallEntryKeys={props.readyHallEntryKeys}
      onNodeTransition={props.onNodeTransition}
      onNodeTransitionBlocked={props.onNodeTransitionBlocked}
      onApproachHall={props.onApproachHall}
    />
  </CityDetailBudget.Provider>;
}

// Canvas creation precedes the first draw. Keep the entrance still visible
// until a frame with the correct camera and the complete company has painted.
function EntranceFrame({docent, onPaint}: Pick<MuseumSceneRuntimeProps, 'docent'> & {onPaint: () => void}) {
  const queued = useRef<number | undefined>(undefined);
  useLayoutEffect(() => () => {
    if (queued.current !== undefined) cancelAnimationFrame(queued.current);
    queued.current = undefined;
  }, [docent]);
  const prep=useRef(0)
  const began=useRef<number | undefined>(undefined)
  useLayoutEffect(()=>()=>{if(docent)docent.frame.preparing=false},[docent])
  useFrame(({gl,scene,camera,invalidate}) => {
    if (queued.current !== undefined) return;
    // Both ways into the museum need the same room. A tour can also
    // prepare the full group together once everyone has arrived.
    const pass = docent?.frame.ready ? 2 : 1;
    if (prep.current < pass && gl.extensions.has("KHR_parallel_shader_compile")) {
      // Queue visible shader links together before asking for the first result.
      // Group.children here is a temporary draw list. It owns no scene nodes.
      scene.updateMatrixWorld()
      camera.updateMatrixWorld()
      const view=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      const list=new Group()
      scene.traverseVisible(o=>{
        if(o instanceof Mesh && o.layers.test(camera.layers) && (!o.frustumCulled || view.intersectsObject(o)))list.children.push(o)
      })
      if(list.children.length) {
        began.current ??= performance.now()
        gl.compile(list,camera,scene)
        prep.current=pass
      }
    }
    // On desktop the reception pass owns the first render. Poll only the
    // nonblocking link status while the actual welcome photograph is up.
    // A driver without this extension always takes the ordinary path.
    if(docent && !docent.get().index && began.current!==undefined){
      const gl2=gl.getContext(), ext=gl2.getExtension("KHR_parallel_shader_compile")
      const linking=ext && performance.now()-began.current<4500 &&
        (!docent.frame.ready || gl.info.programs?.some(p=>p.program && !gl2.getProgramParameter(p.program,ext.COMPLETION_STATUS_KHR)))
      docent.frame.preparing=!!linking
      if(linking) {invalidate();return}
    }
    if (docent && !docent.frame.ready && docent.get().phase === 'meeting') return;
    queued.current = requestAnimationFrame(onPaint);
  });
  return null;
}

// When GPU work trails the camera, streaming the next room can end up
// waiting for several obsolete views. Keep the newest pose in the simulation
// and let the GPU catch up before handing it another complete frame.
function MuseumFrames({auditorium}: {auditorium: boolean}) {
  const {player, raised, paused, changing} = useContext(CurtainContext);
  const renderer = useThree(s => s.gl);
  const ctx = renderer.getContext();
  const queue = useMemo(() => ({
    pending: [] as {sync: WebGLSync; sent: number}[],
    disabled: false, width: 0, height: 0,
  }), [ctx]);
  const clear = useCallback(() => {
    if ('deleteSync' in ctx && !ctx.isContextLost()) {
      for (const {sync} of queue.pending) ctx.deleteSync(sync);
    }
    queue.pending.length = 0;
  }, [ctx, queue]);
  useEffect(() => clear, [clear]);

  useFrame(({scene, camera, invalidate}) => {
    const {pending} = queue;
    const bypass = auditorium && (!player || !raised || paused || changing);
    if (bypass || queue.disabled ||
        !('fenceSync' in ctx) || ctx.isContextLost() || renderer.getRenderTarget()) {
      clear();
      renderer.render(scene, camera);
      return;
    }

    // Never defer the first draw into a resized (and thus empty) canvas.
    if (queue.width !== ctx.drawingBufferWidth || queue.height !== ctx.drawingBufferHeight) {
      clear();
      queue.width = ctx.drawingBufferWidth;
      queue.height = ctx.drawingBufferHeight;
    }
    if (pending.length >= (auditorium ? 4 : 3)) {
      const first = pending[0];
      const status = ctx.clientWaitSync(first.sync, ctx.SYNC_FLUSH_COMMANDS_BIT, 0);
      // At a sprint, 100 ms covers 90 cm. Don't hide a whole doorway's
      // worth of movement behind a persistently busy fence.
      if (status === ctx.TIMEOUT_EXPIRED && performance.now() - first.sent < (auditorium ? 200 : 100)) {
        // The simulation still advanced. Queue a retry even if the user
        // just paused, so a final seek or camera pose always gets drawn.
        invalidate();
        return;
      }
      if (status === ctx.WAIT_FAILED) queue.disabled = true;
      ctx.deleteSync(first.sync);
      pending.shift();
    }
    renderer.render(scene, camera);
    const sync = !queue.disabled && ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (sync) pending.push({sync, sent: performance.now()});
    else queue.disabled = true;
  }, 1);
  return null;
}

/** Owns the one Museum Canvas. Exhibit and future hall route changes must not key this component. */
export function MuseumWorldScene(props: MuseumSceneRuntimeProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [painted, setPainted] = useState<MuseumDocentFrame | null>();
  const arrival = props.definition.kind === 'entrance'
    && (painted === undefined || (props.docent && painted !== props.docent.frame));
  const contextCleanupRef = useRef<(() => void) | undefined>(undefined);
  const [documentVisible, setDocumentVisible] = useState(() => !document.hidden);
  const [inViewport, setInViewport] = useState(true);
  const [motionDpr, setMotionDpr] = useState<number>();
  const compactDevice = useMemo(() => window.matchMedia('(pointer: coarse), (max-width: 760px)').matches, []);
  // These hints can be absent or rounded. Visitors can always override Auto.
  const memory = (navigator as Navigator & {deviceMemory?: number}).deviceMemory;
  const modestDevice = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
    || (memory !== undefined && memory > 0 && memory <= 4);
  const lowPower = props.quality === 'low' || (props.quality === 'auto' && (compactDevice || modestDevice));
  const guidedEntrance = props.definition.kind === 'entrance' && !!props.docent;
  const adaptive = !guidedEntrance && props.quality === 'auto' && !lowPower && !museumPilotDebugEnabled();
  // Antialiasing and the GPU hint are creation-time options. Keep the same
  // WebGL context and all its resident rooms when changing quality in a visit.
  const [contextOptions] = useState(() => ({
    antialias: !lowPower, alpha: false,
    powerPreference: lowPower ? 'low-power' as const : 'high-performance' as const,
  }));
  const density = window.devicePixelRatio || 1;
  const lowDpr = props.quality === 'low' ? Math.min(1, density * .8)
    : compactDevice ? Math.min(1.25, density) : Math.min(1.1, density * .9);
  useEffect(() => {if (!adaptive) setMotionDpr(undefined);}, [adaptive]);

  useEffect(() => {
    const onVisibilityChange = () => setDocumentVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInViewport(Boolean(entry?.isIntersecting)),
      {rootMargin: '120px 0px', threshold: .01},
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => contextCleanupRef.current?.(), []);

  const onCreated = useCallback(({gl}: {gl: WebGLRenderer}) => {
    contextCleanupRef.current?.();
    // Three's first-use debug log queries can stall even prepared programs.
    // Retain diagnostics in development and in explicit shader verification runs.
    if (import.meta.env.PROD && isMuseumCoherentPilotEnabled() && !new URLSearchParams(location.search).has('museumShaderCheck')) gl.debug.checkShaderErrors = false;
    const canvas = gl.domElement;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      props.onSceneError(new Error('The Museum WebGL context was lost.'));
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    contextCleanupRef.current = () => canvas.removeEventListener('webglcontextlost', onContextLost);
    try { props.onCanvasReady(canvas); }
    catch (error) { props.onSceneError(error); }
  }, [props.onCanvasReady, props.onSceneError]);

  const renderable = documentVisible && inViewport;
  const layout = props.definition.layout;
  const initialCameraPose = museumPoseToWorld(props.definition, props.poseRef.current);
  return <div ref={hostRef} className="museum-scene-host"
    data-arriving={arrival ? props.docent ? 'meeting' : 'opening' : undefined}
    style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <WorldSceneErrorBoundary onError={props.onSceneError}>
      <Canvas
        className="museum-scene-canvas"
        camera={{position: [initialCameraPose.x, layout.eyeHeight + museumFloorLevel(props.definition.id,props.poseRef.current,true), initialCameraPose.z], fov: layout.cameraFov, near: .08, far: layout.cameraFar}}
        dpr={museumPilotDebugEnabled() ? 1 : lowPower ? lowDpr : (adaptive && motionDpr) || [1, 1.5]}
        frameloop={renderable ? 'demand' : 'never'}
        gl={contextOptions}
        shadows={lowPower ? false : 'percentage'}
        onCreated={onCreated}
        onPointerMissed={() => props.onSceneGesture()}
      >
        {(props.definition.kind === 'auditorium' || (!arrival && !props.docent && props.active && !props.blocked)) &&
          <MuseumFrames auditorium={props.definition.kind === 'auditorium'}/>}
        <MuseumWorldContents {...props} shadowsEnabled={!lowPower}
          onMotionResolution={adaptive ? setMotionDpr : undefined}/>
        {guidedEntrance && props.docent && !lowPower && !museumPilotDebugEnabled() &&
          <ReceptionDetail docent={props.docent}/>}
        {arrival && <EntranceFrame docent={props.docent} onPaint={() => setPainted(props.docent?.frame ?? null)}/>}
      </Canvas>
    </WorldSceneErrorBoundary>
  </div>;
}
