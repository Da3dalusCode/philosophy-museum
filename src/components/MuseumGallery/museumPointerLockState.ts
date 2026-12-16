export type MuseumPointerLockTransition =
  | {kind: 'settled'}
  | {kind: 'locked'}
  | {
    kind: 'requesting';
    requestId: number;
    failureChannel: 'event' | 'promise';
  };

export type MuseumPointerLockEvent =
  | {type: 'enable-mouse-look'; requestId: number}
  | {type: 'use-promise-failure'; requestId: number}
  | {type: 'lock-acquired'}
  | {type: 'lock-rejected'; requestId: number}
  | {type: 'release-observed'}
  | {type: 'cancel'};

export const MUSEUM_POINTER_LOCK_SETTLED: MuseumPointerLockTransition = {kind: 'settled'};

export const transitionMuseumPointerLock = (
  transition: MuseumPointerLockTransition,
  event: MuseumPointerLockEvent,
): MuseumPointerLockTransition => {
  switch (event.type) {
    case 'enable-mouse-look':
      return {kind: 'requesting', requestId: event.requestId, failureChannel: 'event'};
    case 'use-promise-failure':
      return transition.kind === 'requesting' && transition.requestId === event.requestId
        ? {...transition, failureChannel: 'promise'}
        : transition;
    case 'lock-acquired':
      // A dialog or focus change can cancel a request before the browser
      // grants it. Never accept a late grant without a current request.
      return transition.kind === 'requesting' ? {kind: 'locked'} : transition;
    case 'lock-rejected':
      return transition.kind === 'requesting' && transition.requestId === event.requestId
        ? MUSEUM_POINTER_LOCK_SETTLED
        : transition;
    case 'release-observed':
      // A release from a previous lock may arrive during a new request.
      return transition.kind === 'locked' ? MUSEUM_POINTER_LOCK_SETTLED : transition;
    case 'cancel':
      return MUSEUM_POINTER_LOCK_SETTLED;
  }
};

export const museumPointerLockEventFailureRequestId = (
  transition: MuseumPointerLockTransition,
): number | undefined => (
  transition.kind === 'requesting' && transition.failureChannel === 'event'
    ? transition.requestId
    : undefined
);

/**
 * A readiness or route synchronization may resume an already-active visit
 * without a fresh user gesture. When the browser still owns the exact Museum
 * scene surface, application state stays locked so document mouse deltas keep
 * driving the camera across physical thresholds.
 */
export const museumControlModeAfterUngesturedResume = (
  exactSurfaceIsLocked: boolean,
): 'locked' | 'drag-look' => exactSurfaceIsLocked ? 'locked' : 'drag-look';

/** Called only as an active scene becomes available. A cursor choice and
 * a browser denial both last until the visitor asks for mouse look again. */
export function museumLookOnReturn({
  desktop, preferred, supported, transition, activated, previouslyLocked,
}: {
  desktop: boolean;
  preferred: boolean;
  supported: boolean;
  transition: MuseumPointerLockTransition;
  activated: boolean;
  previouslyLocked: boolean;
}) {
  if (!desktop || !preferred || !supported || transition.kind !== 'settled') return 'keep';
  // Some browsers permit reacquisition after the application (e.g. the map)
  // released capture. Never initiate a fresh capture from history alone.
  if (!activated && !previouslyLocked) return 'resume';
  return 'capture';
}
