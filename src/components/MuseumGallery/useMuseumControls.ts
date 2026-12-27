import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type PointerEventHandler,
  type RefObject,
} from 'react';
import {
  createMuseumInputState,
  hasMuseumBrowserModifier,
  type MuseumControlMode,
  type MuseumInputState,
  type MuseumSceneGesture,
} from './museumRuntime';
import {
  normalizeMoveInput,
  resolveMuseumWalkingSpeed,
  type MuseumWalkingPace,
} from './museumMovement';
import {
  MUSEUM_POINTER_LOCK_SETTLED,
  museumControlModeAfterUngesturedResume,
  museumLookOnReturn,
  museumPointerLockEventFailureRequestId,
  transitionMuseumPointerLock,
  type MuseumPointerLockEvent,
  type MuseumPointerLockTransition,
} from './museumPointerLockState';
import type {MuseumControlScheme} from './museumControlScheme';
import {
  canClaimMuseumTouchPointer,
  resolveMuseumTouchAxes,
} from './museumTouchInput';

const DRAG_THRESHOLD = 7;
const MOUSE_LOOK_UNAVAILABLE = 'Mouse look unavailable. Drag to look or turn with the comma and period keys.';
const movementCodes = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const turnCodes = new Set(['Comma', 'Period']);
const temporaryFastCodes = new Set(['ShiftLeft', 'ShiftRight']);
const jumpCodes = new Set(['Space']);
const slideCodes = new Set(['ControlLeft', 'ControlRight', 'KeyC']);

type PointerSlot = {
  id: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  dragged: boolean;
  target: Element;
};

export type MuseumPointerBindings = {
  onPointerDown: PointerEventHandler<HTMLElement>;
  onPointerMove: PointerEventHandler<HTMLElement>;
  onPointerUp: PointerEventHandler<HTMLElement>;
  onPointerCancel: PointerEventHandler<HTMLElement>;
  onLostPointerCapture: PointerEventHandler<HTMLElement>;
};

export type UseMuseumControlsOptions = {
  active: boolean;
  suspended: boolean;
  blocked: boolean;
  loading: boolean;
  guided: boolean;
  surfaceRef: RefObject<HTMLDivElement | null>;
  controlScheme: MuseumControlScheme;
  canInteract: boolean;
  seated: boolean;
  onInteract: () => void;
  onManualInput?: (kind: 'move' | 'look') => void;
  onNextStop?: () => void;
  onReset: () => void;
  onOpenVisitorMap: () => void;
  onOpenTours?: () => void;
  onFindExhibit?: () => void;
  onPause?: () => void;
  onSuspend?: () => void;
  onReactivate?: () => void;
};

export type MuseumControls = {
  inputRef: MutableRefObject<MuseumInputState>;
  mode: MuseumControlMode;
  walkingPace: MuseumWalkingPace;
  studying: boolean;
  toggleZoom: () => void;
  pointerLockSupported: boolean;
  mouseLookPreferred: boolean;
  setMouseLookPreferred: (enabled: boolean) => void;
  toggleMouseLook: () => void;
  mouseLookError: string | null;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
  beginExploring: () => void;
  restoreTravelLook: () => void;
  handleSceneGesture: MuseumSceneGesture;
  resumeWithoutGesture: () => void;
  blockInput: () => void;
  pauseExploring: () => void;
  clearInput: () => void;
  setWalkingPace: (pace: MuseumWalkingPace) => void;
  requestJump: () => void;
  requestSlide: () => void;
  movementBindings: MuseumPointerBindings;
  lookBindings: MuseumPointerBindings;
  shouldSuppressActivation: () => boolean;
};

const capture = (target: Element, pointerId: number): void => {
  try {
    if (target instanceof Element && 'setPointerCapture' in target) target.setPointerCapture(pointerId);
  } catch { /* The browser may already have cancelled the pointer. */ }
};

const release = (target: Element, pointerId: number): void => {
  try {
    if (target instanceof Element && 'hasPointerCapture' in target && target.hasPointerCapture(pointerId)) {
      target.releasePointerCapture(pointerId);
    }
  } catch { /* lostpointercapture is already a complete cleanup signal. */ }
};

const isReservedKey = ({target, code}: KeyboardEvent): boolean => {
  if (!(target instanceof Element)) return false;
  if (target.closest('input, textarea, select, a, [contenteditable="true"], [role="dialog"], [role="menu"]')) return true;
  // A click on a HUD action can leave focus on its button. Keep native
  // button activation but let the visitor walk again immediately.
  return Boolean(target.closest('button'))
    && (code === 'Enter' || code === 'Space' || !target.closest('.museum-page'));
};

export function useMuseumControls(options: UseMuseumControlsOptions): MuseumControls {
  const inputRef = useRef<MuseumInputState>(createMuseumInputState());
  const [mode, setModeState] = useState<MuseumControlMode>('idle');
  const [mouseLookError, setMouseLookError] = useState<string | null>(null);
  const [walkLook, setWalkLook] = useState(true);
  const [studying, setStudying] = useState(false);
  // Escape and Tab give the visitor a cursor until the next explicit entry.
  // They must neither opt out of mouse look nor recapture on a panel close.
  const [cursorReleased, setCursorReleased] = useState(false);
  const [tourLook, setTourLook] = useState(false);
  const mouseLookPreferred = options.guided ? tourLook : walkLook;
  const setMouseLookPreferred = options.guided ? setTourLook : setWalkLook;
  const pointerLockSupported = options.controlScheme === 'desktop'
    && typeof Element !== 'undefined' && typeof Element.prototype.requestPointerLock === 'function';
  const [walkingPace, setWalkingPaceState] = useState<MuseumWalkingPace>('standard');
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const modeRef = useRef(mode);
  const walkingPaceRef = useRef(walkingPace);
  const activeRef = useRef(options.active);
  const suspendedRef = useRef(options.suspended);
  const blockedRef = useRef(options.blocked);
  const controlSchemeRef = useRef(options.controlScheme);
  const canInteractRef = useRef(options.canInteract);
  const callbacksRef = useRef(options);
  const keysRef = useRef(new Set<string>());
  const touchMoveRef = useRef({strafe: 0, forward: 0});
  const movePointerRef = useRef<PointerSlot | null>(null);
  const lookPointerRef = useRef<PointerSlot | null>(null);
  const suppressDragClickRef = useRef(false);
  const windowBlurredRef = useRef(false);
  const nextPointerLockRequestIdRef = useRef(0);
  const pointerLockTransitionRef = useRef<MuseumPointerLockTransition>(MUSEUM_POINTER_LOCK_SETTLED);
  const lockTargetRef = useRef<HTMLElement | null>(null);
  const previouslyLockedRef = useRef(false);
  const automaticReturnRef = useRef(false);
  walkingPaceRef.current = walkingPace;
  activeRef.current = options.active;
  suspendedRef.current = options.suspended;
  blockedRef.current = options.blocked;
  controlSchemeRef.current = options.controlScheme;
  canInteractRef.current = options.canInteract;
  callbacksRef.current = options;

  // A tour opens with its controls available. On leaving, restore the way
  // the visitor walked before joining the group.
  useEffect(() => { if (!options.guided) setTourLook(false); }, [options.guided]);

  const setMode = useCallback((next: MuseumControlMode) => {
    modeRef.current = next;
    setModeState(next);
  }, []);

  const advancePointerLock = useCallback((event: MuseumPointerLockEvent) => {
    const next = transitionMuseumPointerLock(pointerLockTransitionRef.current, event);
    pointerLockTransitionRef.current = next;
    return next;
  }, []);

  const updateMovement = useCallback((shiftKey = false) => {
    const keys = keysRef.current;
    const keyboardForward = Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'));
    const keyboardStrafe = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'));
    const normalized = normalizeMoveInput(
      keyboardStrafe + touchMoveRef.current.strafe,
      keyboardForward + touchMoveRef.current.forward,
    );
    inputRef.current.strafe = normalized.x;
    inputRef.current.forward = normalized.z;
    inputRef.current.turn = Number(keys.has('Period')) - Number(keys.has('Comma'));
    inputRef.current.walkingSpeed = resolveMuseumWalkingSpeed(
      walkingPaceRef.current,
      // Shift can already be held when a dialog closes or the tab regains
      // focus. The next movement event carries the physical modifier.
      shiftKey || keys.has('ShiftLeft') || keys.has('ShiftRight'),
    );
    inputRef.current.requestFrame?.();
  }, []);

  const setWalkingPace = useCallback((pace: MuseumWalkingPace) => {
    walkingPaceRef.current = pace;
    setWalkingPaceState(pace);
    updateMovement();
  }, [updateMovement]);

  const cancelLookDrag = useCallback(() => {
    const look = lookPointerRef.current;
    if (!look) return;
    suppressDragClickRef.current = true;
    lookPointerRef.current = null;
    release(look.target, look.id);
  }, []);

  const magnify = useCallback((enabled: boolean) => {
    if (Boolean(inputRef.current.magnify) === enabled) return;
    inputRef.current.magnify = enabled;
    setStudying(enabled);
    inputRef.current.requestFrame?.();
  }, []);

  const toggleZoom = useCallback(() => magnify(!inputRef.current.magnify),[magnify]);
  useEffect(() => {
    if (!options.seated) magnify(false);
  }, [options.seated, magnify]);

  const clearInput = useCallback(() => {
    keysRef.current.clear();
    if (!callbacksRef.current.seated) magnify(false);
    touchMoveRef.current = {strafe: 0, forward: 0};
    inputRef.current.forward = 0;
    inputRef.current.strafe = 0;
    inputRef.current.walkingSpeed = resolveMuseumWalkingSpeed(walkingPaceRef.current);
    inputRef.current.jumpRequested = false;
    inputRef.current.slideRequested = false;
    inputRef.current.lookX = 0;
    inputRef.current.lookY = 0;
    inputRef.current.turn = 0;
    inputRef.current.floorDestination = undefined;
    inputRef.current.requestFrame?.();
    const movement = movePointerRef.current;
    if (movement?.target instanceof HTMLElement) {
      movement.target.style.removeProperty('--museum-touch-x');
      movement.target.style.removeProperty('--museum-touch-y');
    }
    if (movement) release(movement.target, movement.id);
    movePointerRef.current = null;
    cancelLookDrag();
  }, [cancelLookDrag, magnify]);

  const canOwnMouseLook = useCallback(() =>
    activeRef.current
    && !suspendedRef.current
    && !blockedRef.current, []);

  const canControl = useCallback(() =>
    canOwnMouseLook()
    && !callbacksRef.current.loading
    && (modeRef.current === 'locked' || modeRef.current === 'drag-look'), [canOwnMouseLook]);

  const manualInput = useCallback((kind: 'move' | 'look') => {
    inputRef.current.floorDestination = undefined;
    callbacksRef.current.onManualInput?.(kind);
  }, []);

  const requestJump = useCallback(() => {
    if (!canControl()) return;
    manualInput('move');
    inputRef.current.jumpRequested = true;
    inputRef.current.requestFrame?.();
  }, [canControl, manualInput]);

  const requestSlide = useCallback(() => {
    if (!canControl()) return;
    manualInput('move');
    inputRef.current.slideRequested = true;
    inputRef.current.requestFrame?.();
  }, [canControl, manualInput]);

  const ownsMouseLook = useCallback(() => Boolean(lockTargetRef.current
    && document.pointerLockElement === lockTargetRef.current), []);

  const releaseMouseLook = useCallback(() => {
    advancePointerLock({type: 'cancel'});
    if (ownsMouseLook()) document.exitPointerLock?.();
  }, [advancePointerLock, ownsMouseLook]);

  const chooseCursor = useCallback((temporary = false) => {
    setCursorReleased(temporary);
    if (!temporary) setMouseLookPreferred(false);
    releaseMouseLook();
    setMode('drag-look');
    inputRef.current.lookX = 0;
    inputRef.current.lookY = 0;
  }, [releaseMouseLook, setMode, setMouseLookPreferred]);

  const blockInput = useCallback(() => {
    releaseMouseLook();
    clearInput();
    setMode(activeRef.current || suspendedRef.current ? 'suspended' : 'paused');
  }, [clearInput, releaseMouseLook, setMode]);

  const suspendForFocusLoss = useCallback(() => {
    if (!activeRef.current || blockedRef.current) return;
    activeRef.current = false;
    suspendedRef.current = true;
    blockInput();
    callbacksRef.current.onSuspend?.();
  }, [blockInput]);

  const rejectPointerLock = useCallback((requestId: number) => {
    if (ownsMouseLook()) return;
    const previous = pointerLockTransitionRef.current;
    const next = advancePointerLock({type: 'lock-rejected', requestId});
    if (next === previous) return;
    // Keep the visitor's preference on a failed automatic return, including
    // during loading. A denied explicit Resume click still leaves a cursor.
    if (automaticReturnRef.current && canOwnMouseLook()) return suspendForFocusLoss();
    chooseCursor();
    setMouseLookError(MOUSE_LOOK_UNAVAILABLE);
  }, [advancePointerLock, canOwnMouseLook, ownsMouseLook, suspendForFocusLoss, chooseCursor]);

  useEffect(() => {
    if (!mouseLookError) return;
    const timer = window.setTimeout(() => setMouseLookError(null), 4500);
    return () => window.clearTimeout(timer);
  }, [mouseLookError]);

  const captureMouseLook = useCallback((source: 'explicit' | 'return' = 'explicit') => {
    if (controlSchemeRef.current === 'touch') {
      setMode('drag-look');
      return;
    }
    if (pointerLockTransitionRef.current.kind !== 'settled' || document.hidden || windowBlurredRef.current) return;
    // The welcome button can be clicked seconds before WebGL is ready.
    // Lock the permanent scene surface in that case while this gesture is
    // still valid. Keep ownership tied to the exact element we requested.
    const target = canvas?.isConnected ? canvas : callbacksRef.current.surfaceRef.current;
    if (!target || typeof target.requestPointerLock !== 'function') {
      chooseCursor();
      setMouseLookError(MOUSE_LOOK_UNAVAILABLE);
      return;
    }
    setMouseLookError(null);
    cancelLookDrag();
    inputRef.current.floorDestination = undefined;
    lockTargetRef.current = target;
    automaticReturnRef.current = source === 'return';
    const requestId = ++nextPointerLockRequestIdRef.current;
    advancePointerLock({type: 'enable-mouse-look', requestId});
    try {
      const result = target.requestPointerLock() as unknown;
      if (result && typeof (result as Promise<void>).catch === 'function') {
        advancePointerLock({type: 'use-promise-failure', requestId});
        void (result as Promise<void>).catch(() => rejectPointerLock(requestId));
      }
    } catch {
      rejectPointerLock(requestId);
    }
  }, [advancePointerLock, cancelLookDrag, canvas, rejectPointerLock, setMode, chooseCursor]);

  const toggleMouseLook = useCallback(() => {
    if (!canControl() || controlSchemeRef.current === 'touch') return;
    canvas?.focus({preventScroll: true});
    if (pointerLockTransitionRef.current.kind !== 'settled' || ownsMouseLook()) return chooseCursor();
    setCursorReleased(false);
    setMouseLookPreferred(true);
    captureMouseLook();
  }, [canControl, canvas, captureMouseLook, ownsMouseLook, setMouseLookPreferred, chooseCursor]);

  // The map needs a cursor. Reclaim the previous look mode in the travel
  // button's own click, while the browser still has that user gesture.
  const restoreTravelLook = useCallback(() => {
    if (!previouslyLockedRef.current || !mouseLookPreferred || cursorReleased || !pointerLockSupported) return;
    captureMouseLook('return');
  }, [captureMouseLook, cursorReleased, mouseLookPreferred, pointerLockSupported]);

  const pauseExploring = useCallback(() => {
    activeRef.current = false;
    suspendedRef.current = false;
    releaseMouseLook();
    clearInput();
    setMode('paused');
    callbacksRef.current.onPause?.();
  }, [clearInput, releaseMouseLook, setMode]);

  const beginExploring = useCallback(() => {
    activeRef.current = true;
    suspendedRef.current = false;
    windowBlurredRef.current = false;
    clearInput();
    canvas?.focus({preventScroll: true});
    setMode('drag-look');
    setCursorReleased(false);
    if (mouseLookPreferred) captureMouseLook();
  }, [canvas, captureMouseLook, clearInput, mouseLookPreferred, setMode]);

  const handleSceneGesture = useCallback<MuseumSceneGesture>((point) => {
    if (blockedRef.current || callbacksRef.current.loading) return;
    if (suspendedRef.current) {
      beginExploring();
      callbacksRef.current.onReactivate?.();
    } else if (activeRef.current) {
      // A plain click must not cancel a held movement key.
      canvas?.focus({preventScroll: true});
      if (point && canControl() && modeRef.current === 'drag-look'
        && controlSchemeRef.current === 'desktop' && !suppressDragClickRef.current
        && pointerLockTransitionRef.current.kind === 'settled') {
        inputRef.current.floorDestination = {x: point.x, y: point.y, z: point.z};
        inputRef.current.requestFrame?.();
      }
    }
  }, [beginExploring, canControl, canvas]);

  const resumeWithoutGesture = useCallback(() => {
    if (suspendedRef.current) return;
    if (!canControl()) clearInput();
    activeRef.current = true;
    suspendedRef.current = false;
    // The platform can report hasFocus() as false throughout a visit
    // even while delivering normal keyboard and pointer input. Require
    // recovery after a real loss of focus or visibility.
    if (document.hidden || windowBlurredRef.current) {
      activeRef.current = false;
      suspendedRef.current = true;
      blockInput();
      callbacksRef.current.onSuspend?.();
      return;
    }
    // A physical crossing can leave a chosen lock intact. A modal has
    // already revoked it, even if the browser is still processing the exit.
    const locked = ownsMouseLook() && pointerLockTransitionRef.current.kind === 'locked';
    setMode(museumControlModeAfterUngesturedResume(locked));
  }, [blockInput, canControl, clearInput, ownsMouseLook, setMode]);

  useEffect(() => {
    const onPointerLockChange = () => {
      if (ownsMouseLook()) {
        const next = advancePointerLock({type: 'lock-acquired'});
        if (next.kind !== 'locked' || !canOwnMouseLook() || controlSchemeRef.current === 'touch'
          || document.hidden || windowBlurredRef.current) {
          releaseMouseLook();
          return;
        }
        cancelLookDrag();
        previouslyLockedRef.current = true;
        suppressDragClickRef.current = false;
        setMode('locked');
        return;
      }
      const nativeRelease = pointerLockTransitionRef.current.kind === 'locked';
      advancePointerLock({type: 'release-observed'});
      if (modeRef.current !== 'locked') return;
      inputRef.current.lookX = 0;
      inputRef.current.lookY = 0;
      if (activeRef.current && !blockedRef.current) {
        if (document.hidden || windowBlurredRef.current) suspendForFocusLoss();
        else {
          if (nativeRelease) setCursorReleased(true);
          setMode('drag-look');
        }
      } else if (suspendedRef.current || blockedRef.current) setMode('suspended');
      else setMode('paused');
    };
    const onPointerLockError = () => {
      const requestId = museumPointerLockEventFailureRequestId(pointerLockTransitionRef.current);
      if (requestId !== undefined) rejectPointerLock(requestId);
    };
    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('pointerlockerror', onPointerLockError);
    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('pointerlockerror', onPointerLockError);
    };
  }, [advancePointerLock, canOwnMouseLook, cancelLookDrag, ownsMouseLook, rejectPointerLock, releaseMouseLook, setMode, suspendForFocusLoss]);

  useEffect(() => {
    if (options.blocked || options.suspended) {
      blockInput();
      return;
    }
    if (options.active) {
      if (document.hidden || windowBlurredRef.current) return suspendForFocusLoss();
      // Loading freezes input, but unlike a dialog it does not need the cursor.
      if (options.loading) return clearInput();
      if ((!mouseLookPreferred || cursorReleased) && pointerLockTransitionRef.current.kind !== 'settled') {
        releaseMouseLook();
        setMode('drag-look');
      }
      if (modeRef.current !== 'locked') setMode('drag-look');
      const activated = navigator.userActivation?.isActive !== false || Boolean(document.fullscreenElement);
      const action = museumLookOnReturn({
        desktop: options.controlScheme === 'desktop',
        preferred: mouseLookPreferred && !cursorReleased,
        supported: pointerLockSupported,
        transition: pointerLockTransitionRef.current,
        activated,
        previouslyLocked: previouslyLockedRef.current,
      });
      if (action === 'resume') suspendForFocusLoss();
      // Escape can close an exhibit while the E press still counts as
      // activation. This is an automatic return even on a quick dismissal.
      if (action === 'capture') captureMouseLook('return');
      return;
    }
    releaseMouseLook();
    clearInput();
    if (modeRef.current !== 'idle' && modeRef.current !== 'paused') setMode('idle');
  }, [blockInput, captureMouseLook, clearInput, cursorReleased, mouseLookPreferred, options.active, options.blocked,
    options.controlScheme, options.loading, options.suspended, pointerLockSupported, releaseMouseLook, setMode, suspendForFocusLoss]);

  useEffect(() => {
    if (!canvas || !options.active || options.blocked || options.loading || options.suspended) return;
    // Finish clearing the dialog's inert background, then restore keyboard
    // control without waiting for a potentially busy 3D frame. Leave focus
    // alone if the visitor has already tabbed to something else.
    queueMicrotask(() => {
      if (canvas.isConnected && canControl() && !windowBlurredRef.current && !document.hidden
        && document.activeElement === document.body) canvas.focus({preventScroll: true});
    });
  }, [canControl, canvas, options.active, options.blocked, options.loading, options.suspended]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isReservedKey(event) || !canControl()) return;
      if (event.code === 'Tab') {
        chooseCursor(true);
        return;
      }
      if (event.code === 'Escape' && !event.repeat) {
        if (modeRef.current === 'locked' || pointerLockTransitionRef.current.kind === 'requesting') {
          event.preventDefault();
          chooseCursor(true);
        } else if (!document.fullscreenElement) {
          event.preventDefault();
          pauseExploring();
        }
        return;
      }
      if (hasMuseumBrowserModifier(event) && event.code !== 'ControlLeft' && event.code !== 'ControlRight') return;
      if (!event.repeat && jumpCodes.has(event.code) && canControl()) {
        event.preventDefault();
        requestJump();
        return;
      }
      if (!event.repeat && slideCodes.has(event.code) && canControl()) {
        event.preventDefault();
        requestSlide();
        return;
      }
      if (temporaryFastCodes.has(event.code)) {
        event.preventDefault();
        keysRef.current.add(event.code);
        updateMovement(event.shiftKey);
        return;
      }
      if (movementCodes.has(event.code)) {
        event.preventDefault();
        if (!keysRef.current.has(event.code)) manualInput('move');
        keysRef.current.add(event.code);
        updateMovement(event.shiftKey);
        return;
      }
      if (turnCodes.has(event.code)) {
        event.preventDefault();
        manualInput('look');
        keysRef.current.add(event.code);
        updateMovement(event.shiftKey);
        return;
      }
      if (event.repeat) return;
      if (event.code === 'KeyZ') {
        event.preventDefault();
        if (callbacksRef.current.seated) toggleZoom();
        else magnify(true);
      } else if (event.code === 'KeyL') {
        event.preventDefault();
        toggleMouseLook();
      } else if ((event.code === 'KeyE' || event.code === 'Enter') && canInteractRef.current) {
        event.preventDefault();
        callbacksRef.current.onInteract();
      } else if (event.code === 'KeyN' && callbacksRef.current.onNextStop) {
        event.preventDefault();
        clearInput();
        callbacksRef.current.onNextStop();
      } else if (event.code === 'KeyR') {
        event.preventDefault();
        clearInput();
        callbacksRef.current.onReset();
      } else if (event.code === 'KeyM') {
        event.preventDefault();
        clearInput();
        callbacksRef.current.onOpenVisitorMap();
      } else if (event.code === 'KeyT' && callbacksRef.current.onOpenTours) {
        event.preventDefault();
        clearInput();
        callbacksRef.current.onOpenTours();
      } else if ((event.code === 'Slash' || event.key === '/') && callbacksRef.current.onFindExhibit) {
        event.preventDefault();
        clearInput();
        callbacksRef.current.onFindExhibit();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'KeyZ' && !callbacksRef.current.seated) return magnify(false);
      if (!movementCodes.has(event.code) && !temporaryFastCodes.has(event.code) && !turnCodes.has(event.code)) return;
      if (keysRef.current.delete(event.code) || (temporaryFastCodes.has(event.code) && canControl())) {
        updateMovement(event.shiftKey);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [canControl, clearInput, magnify, toggleZoom, manualInput, pauseExploring, requestJump, requestSlide, toggleMouseLook, updateMovement, chooseCursor]);

  useEffect(() => {
    const onVisibility = () => document.hidden && suspendForFocusLoss();
    const onBlur = () => {
      windowBlurredRef.current = true;
      suspendForFocusLoss();
    };
    const onFocus = () => { windowBlurredRef.current = false; };
    const onViewportChange = () => clearInput();
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [clearInput, suspendForFocusLoss]);

  const startLook = useCallback((pointerId: number, clientX: number, clientY: number, target: Element) => {
    if (!canControl() || !canClaimMuseumTouchPointer(
      pointerId,
      lookPointerRef.current?.id,
      movePointerRef.current?.id,
    )) return;
    suppressDragClickRef.current = false;
    lookPointerRef.current = {id: pointerId, startX: clientX, startY: clientY, lastX: clientX, lastY: clientY, dragged: false, target};
    capture(target, pointerId);
  }, [canControl]);

  const moveLook = useCallback((pointerId: number, clientX: number, clientY: number) => {
    const pointer = lookPointerRef.current;
    if (!pointer || pointer.id !== pointerId || !canControl()) return;
    if (!pointer.dragged && Math.hypot(clientX - pointer.startX, clientY - pointer.startY) < DRAG_THRESHOLD) return;
    const deltaX = clientX - pointer.lastX;
    const deltaY = clientY - pointer.lastY;
    if (!deltaX && !deltaY) return;
    pointer.lastX = clientX;
    pointer.lastY = clientY;
    pointer.dragged = true;
    manualInput('look');
    // A continuous mouse can travel indefinitely. A drag needs to turn a
    // corner in one stroke, including on a phone with a narrow look pad.
    const gain = controlSchemeRef.current === 'touch' ? 3 : 2;
    inputRef.current.lookX += deltaX * gain;
    inputRef.current.lookY += deltaY * gain;
    inputRef.current.requestFrame?.();
  }, [canControl, manualInput]);

  const endLook = useCallback((pointerId: number, releaseCapture: boolean) => {
    const pointer = lookPointerRef.current;
    if (!pointer || pointer.id !== pointerId) return;
    if (pointer.dragged) suppressDragClickRef.current = true;
    if (releaseCapture) release(pointer.target, pointer.id);
    lookPointerRef.current = null;
  }, []);

  useEffect(() => {
    if (!canvas) return;
    const previousTouchAction = canvas.style.touchAction;
    canvas.style.touchAction = options.active && !options.blocked ? 'none' : previousTouchAction;
    // The scene's picking listener lives on the wrapper. Under mouse look
    // only relative mousemove and the centered click are meaningful. Keep
    // stale pointer coordinates out of the gallery's per-object hit tests.
    const lockedPointer = (event: PointerEvent) => {
      if (modeRef.current !== 'locked' || document.pointerLockElement !== canvas) return false;
      event.stopPropagation();
      return true;
    };
    const down = (event: PointerEvent) => {
      if (lockedPointer(event) || event.button !== 0) return;
      if (modeRef.current !== 'drag-look') return;
      if (event.shiftKey && canControl()) updateMovement(true);
      startLook(event.pointerId, event.clientX, event.clientY, canvas);
    };
    const move = (event: PointerEvent) => {
      if (!lockedPointer(event)) moveLook(event.pointerId, event.clientX, event.clientY);
    };
    const up = (event: PointerEvent) => {
      if (!lockedPointer(event)) endLook(event.pointerId, true);
    };
    const lost = (event: PointerEvent) => endLook(event.pointerId, false);
    const click = (event: MouseEvent) => {
      // Ignore only the click produced by this drag. A new pointerdown
      // begins an independent gesture, even if it follows immediately.
      if (!suppressDragClickRef.current) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('lostpointercapture', lost);
    canvas.addEventListener('click', click, true);
    return () => {
      canvas.style.touchAction = previousTouchAction;
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('lostpointercapture', lost);
      canvas.removeEventListener('click', click, true);
    };
  }, [canControl, canvas, endLook, moveLook, options.active, options.blocked, startLook, updateMovement]);

  useEffect(() => {
    if (options.controlScheme !== 'touch' || pointerLockTransitionRef.current.kind === 'settled') return;
    releaseMouseLook();
    clearInput();
    if (canControl()) setMode('drag-look');
  }, [canControl, clearInput, options.controlScheme, releaseMouseLook, setMode]);

  useEffect(() => {
    const onMouseMove = (event: MouseEvent) => {
      if (modeRef.current !== 'locked' || !canControl() || !canvas || !ownsMouseLook()
        || (!event.movementX && !event.movementY)) return;
      manualInput('look');
      inputRef.current.lookX += event.movementX;
      inputRef.current.lookY += event.movementY;
      inputRef.current.requestFrame?.();
    };
    // A locked click keeps the cursor's old screen coordinates. Intercept it
    // before the scene can raycast there. The center target agrees with E.
    const onLockedClick = (event: MouseEvent) => {
      if (!ownsMouseLook() || event.target !== lockTargetRef.current) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.button === 0 && modeRef.current === 'locked' && canControl() && canInteractRef.current) {
        // A seated visitor needs the cursor for transport controls. Leaving
        // the seat ends playback, so reserve that for E or the explicit button.
        if (callbacksRef.current.seated) chooseCursor(true);
        else callbacksRef.current.onInteract();
      }
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('click', onLockedClick, true);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('click', onLockedClick, true);
    };
  }, [canControl, canvas, chooseCursor, manualInput, ownsMouseLook]);

  useEffect(() => () => {
    releaseMouseLook();
    clearInput();
  }, [clearInput, releaseMouseLook]);

  const beginMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (!canControl() || !canClaimMuseumTouchPointer(
      event.pointerId,
      movePointerRef.current?.id,
      lookPointerRef.current?.id,
    )) return;
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    movePointerRef.current = {
      id: event.pointerId,
      startX: bounds.left + bounds.width / 2,
      startY: bounds.top + bounds.height / 2,
      lastX: event.clientX,
      lastY: event.clientY,
      dragged: false,
      target: event.currentTarget,
    };
    capture(event.currentTarget, event.pointerId);
    const axes = resolveMuseumTouchAxes(
      movePointerRef.current.startX,
      movePointerRef.current.startY,
      event.clientX,
      event.clientY,
    );
    if (axes.strafe || axes.forward) manualInput('move');
    touchMoveRef.current = axes;
    event.currentTarget.style.setProperty('--museum-touch-x', `${axes.strafe * 18}px`);
    event.currentTarget.style.setProperty('--museum-touch-y', `${-axes.forward * 18}px`);
    updateMovement();
  }, [canControl, manualInput, updateMovement]);
  const moveJoystick = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    const pointer = movePointerRef.current;
    if (!pointer || pointer.id !== event.pointerId || !canControl()) return;
    event.preventDefault();
    const axes = resolveMuseumTouchAxes(pointer.startX, pointer.startY, event.clientX, event.clientY);
    if (axes.strafe || axes.forward) manualInput('move');
    touchMoveRef.current = axes;
    if (pointer.target instanceof HTMLElement) {
      pointer.target.style.setProperty('--museum-touch-x', `${axes.strafe * 18}px`);
      pointer.target.style.setProperty('--museum-touch-y', `${-axes.forward * 18}px`);
    }
    updateMovement();
  }, [canControl, manualInput, updateMovement]);
  const endMove = useCallback((event: ReactPointerEvent<HTMLElement>, releaseCapture: boolean) => {
    const pointer = movePointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    if (releaseCapture) release(pointer.target, pointer.id);
    movePointerRef.current = null;
    touchMoveRef.current = {strafe: 0, forward: 0};
    if (pointer.target instanceof HTMLElement) {
      pointer.target.style.removeProperty('--museum-touch-x');
      pointer.target.style.removeProperty('--museum-touch-y');
    }
    updateMovement();
  }, [updateMovement]);

  useEffect(() => {
    const finishPointer = (event: PointerEvent) => {
      const movePointer = movePointerRef.current;
      if (movePointer?.id === event.pointerId) {
        movePointerRef.current = null;
        touchMoveRef.current = {strafe: 0, forward: 0};
        if (movePointer.target instanceof HTMLElement) {
          movePointer.target.style.removeProperty('--museum-touch-x');
          movePointer.target.style.removeProperty('--museum-touch-y');
        }
        updateMovement();
      }
      endLook(event.pointerId, false);
    };
    window.addEventListener('pointerup', finishPointer, true);
    window.addEventListener('pointercancel', finishPointer, true);
    return () => {
      window.removeEventListener('pointerup', finishPointer, true);
      window.removeEventListener('pointercancel', finishPointer, true);
    };
  }, [endLook, updateMovement]);

  const movementBindings: MuseumPointerBindings = {
    onPointerDown: beginMove,
    onPointerMove: moveJoystick,
    onPointerUp: (event) => endMove(event, true),
    onPointerCancel: (event) => endMove(event, true),
    onLostPointerCapture: (event) => endMove(event, false),
  };
  const lookBindings: MuseumPointerBindings = {
    onPointerDown: (event) => { event.preventDefault(); startLook(event.pointerId, event.clientX, event.clientY, event.currentTarget); },
    onPointerMove: (event) => { event.preventDefault(); moveLook(event.pointerId, event.clientX, event.clientY); },
    onPointerUp: (event) => endLook(event.pointerId, true),
    onPointerCancel: (event) => endLook(event.pointerId, true),
    onLostPointerCapture: (event) => endLook(event.pointerId, false),
  };

  return {
    inputRef,
    mode,
    walkingPace,
    studying,
    toggleZoom,
    pointerLockSupported,
    mouseLookPreferred,
    setMouseLookPreferred,
    toggleMouseLook,
    mouseLookError,
    onCanvasReady: setCanvas,
    beginExploring,
    restoreTravelLook,
    handleSceneGesture,
    resumeWithoutGesture,
    blockInput,
    pauseExploring,
    clearInput,
    setWalkingPace,
    requestJump,
    requestSlide,
    movementBindings,
    lookBindings,
    shouldSuppressActivation: () => suppressDragClickRef.current,
  };
}
