import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const stateUrl = new URL('src/components/MuseumGallery/museumPointerLockState.ts', root);
const stateSource = await readFile(stateUrl, 'utf8');
const stateModule = ts.transpileModule(stateSource, {
  compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022},
  fileName: stateUrl.pathname,
}).outputText;
const pointerState = await import(`data:text/javascript;base64,${Buffer.from(stateModule).toString('base64')}`);

assert.equal(
  pointerState.museumControlModeAfterUngesturedResume(true),
  'locked',
  'an exact surviving browser canvas lock must retain locked mouse-look',
);
assert.equal(
  pointerState.museumControlModeAfterUngesturedResume(false),
  'drag-look',
  'an unlocked resume must retain the existing drag-look fallback',
);

const {
  MUSEUM_POINTER_LOCK_SETTLED: free,
  transitionMuseumPointerLock: change,
  museumPointerLockEventFailureRequestId: eventRequest,
} = pointerState;
const request = id => change(free, {type: 'enable-mouse-look', requestId: id});
const acquire = state => change(state, {type: 'lock-acquired'});
const reject = (state, requestId) => change(state, {type: 'lock-rejected', requestId});
const release = state => change(state, {type: 'release-observed'});
const cancel = state => change(state, {type: 'cancel'});

const pending = request(1);
assert.equal(eventRequest(pending), 1, 'legacy event-only requests can report a denial');
assert.equal(reject(pending, 1), free, 'a denial leaves the cursor available');
assert.equal(acquire(cancel(pending)), free, 'permission arriving after a pause or dialog cannot recapture the cursor');
assert.equal(acquire(reject(pending, 1)), free, 'a rejected request cannot become active later');
const retry = change(request(2), {type: 'use-promise-failure', requestId: 2});
assert.equal(eventRequest(retry), undefined, 'ignore duplicate errors for a promise-based browser');
assert.equal(reject(retry, 1), retry, 'late rejection cannot cancel a new request');
assert.equal(release(retry), retry, 'an earlier release cannot cancel a new request');
assert.equal(reject(retry, 2), free);
const locked = acquire(retry);
assert.equal(locked.kind, 'locked');
assert.equal(reject(locked, 2), locked, 'failure events cannot invalidate a real lock');
assert.equal(release(locked), free, 'native unlock restores ordinary controls');
assert.equal(cancel(locked), free, 'opening an interface revokes the lock');
assert.equal(acquire(release(locked)), free, 'a stray grant cannot undo an unlock');

let cases = 0;
for (const desktop of [false,true]) for (const preferred of [false,true]) {
  for (const supported of [false,true]) for (const transition of [free,locked,pending,retry]) {
    for (const activated of [false,true]) for (const previouslyLocked of [false,true]) {
      const state = {desktop, preferred, supported, transition, activated, previouslyLocked};
      const eligible = desktop && preferred && supported && transition === free;
      const expected = !eligible ? 'keep' : activated || previouslyLocked ? 'capture' : 'resume';
      assert.equal(pointerState.museumLookOnReturn(state), expected, JSON.stringify(state));
      cases++;
    }
  }
}

const controlsSource = await readFile(new URL('src/components/MuseumGallery/useMuseumControls.ts', root), 'utf8');
const pageSource = await readFile(new URL('src/components/MuseumGallery/MuseumPage.tsx', root), 'utf8');
const sceneSource = await readFile(new URL('src/components/MuseumGallery/MuseumWorldScene.tsx', root), 'utf8');
assert.match(
  controlsSource,
  /setMode\(museumControlModeAfterUngesturedResume\(locked\)\)/,
  'readiness and route resumes must synchronize application mode with the exact browser lock',
);
assert.doesNotMatch(
  pageSource,
  /interfaceOpen:\s*modalOpen\s*\|\|\s*atGrandEntrance/,
  'Grand Entrance location alone must not suppress Resume Visit after focus loss',
);
const lockCalls = controlsSource.match(/\.requestPointerLock\(/g) ?? [];
assert.equal(lockCalls.length, 1, 'entry, recovery and explicit requests must share one capture path');
assert.match(controlsSource, /\[walkLook, setWalkLook\] = useState\(true\)/, 'desktop visits begin with continuous look');
assert.match(controlsSource, /\[tourLook, setTourLook\] = useState\(false\)/, 'tour controls start with a free cursor');
assert.match(pageSource, /name="museum-look"[\s\S]{0,360}setMouseLookPreferred\(false\)/,
  'visitors can choose the free cursor before entry');
assert.match(controlsSource, /const beginExploring = useCallback\([\s\S]{0,350}if \(mouseLookPreferred\) captureMouseLook\(\)/,
  'the actual entry gesture must request the preferred mode');
assert.match(controlsSource, /canvas\?\.isConnected \? canvas : callbacksRef\.current\.surfaceRef\.current/,
  'a slow renderer must not lose the first user gesture');
assert.match(controlsSource, /document\.pointerLockElement === lockTargetRef\.current/,
  'the browser must own the exact requested scene element');
assert.match(controlsSource, /const toggleMouseLook = useCallback\([\s\S]{0,355}captureMouseLook\(\)/,
  'the explicit toggle must also request capture');
const sceneGesture = controlsSource.match(/const handleSceneGesture = useCallback[\s\S]*?\n  \}, \[/)?.[0];
assert.ok(sceneGesture?.includes('floorDestination'), 'free clicks retain floor walking');
assert.doesNotMatch(sceneGesture, /captureMouseLook|toggleMouseLook/, 'ordinary scenic clicks cannot hide the cursor');
assert.match(controlsSource, /if \(automaticReturnRef.current && canOwnMouseLook\(\)\) return suspendForFocusLoss\(\);[\s\S]{0,65}chooseCursor\(\)/,
  'denied automatic capture offers one centered resume even during loading, then a fresh denial leaves a free cursor');
assert.match(controlsSource, /automaticReturnRef.current = source === 'return'/,
  'automatic returns and explicit Resume clicks have distinct denial behavior');
assert.match(controlsSource, /if \(action === 'capture'\) captureMouseLook\('return'\)/,
  'closing an exhibit with Escape is automatic even when E still supplies browser activation');
assert.match(pageSource, /const returningHallTitle[\s\S]{0,380}phase === 'focus-suspended' \? phase : transitionMuseumVisitPhase/,
  'exhibit navigation preserves Resume Visit after synchronous capture denial');
assert.match(controlsSource, /const canOwnMouseLook = useCallback\(\(\) =>\s*activeRef.current\s*&& !suspendedRef.current\s*&& !blockedRef.current,/,
  'mouse capture requires an active visit without a dialog or suspension');
assert.match(controlsSource, /const canControl = useCallback\(\(\) =>\s*canOwnMouseLook\(\)\s*&& !callbacksRef.current.loading/,
  'capturing on the travel click must not enable movement while loading');
assert.match(controlsSource, /const restoreTravelLook = useCallback\(\(\) => \{\s*if \(!previouslyLockedRef.current \|\| !mouseLookPreferred \|\| cursorReleased \|\| !pointerLockSupported\) return;\s*captureMouseLook\('return'\)/,
  'restore prior capture on the travel gesture while preserving cursor choices');
for (const origin of ['VisitorMap', 'Directory']) {
  const travel = pageSource.split('const visitHallFrom' + origin + ' = useCallback(')[1]?.split('}, [travelToHall]')[0];
  assert.match(travel, /travelToHall\(hallId, destination\)[\s\S]*?controlsRef.current\?\.restoreTravelLook\(\)/, origin);
  assert.doesNotMatch(travel, /await |requestAnimationFrame|\.then\(/, 'capture must stay in the travel click');
}
assert.match(pageSource, /if \(mode === 'travel' && !meeting\) controlsRef.current\?\.restoreTravelLook\(\)/,
  'return to the entrance restores look without capturing the tour cursor');
assert.match(controlsSource, /nativeRelease\) setCursorReleased\(true\)/,
  'native release must survive closing a panel');
assert.match(controlsSource, /preferred: mouseLookPreferred && !cursorReleased/,
  'a panel close cannot restore mouse look after Escape');
assert.match(controlsSource, /setCursorReleased\(false\);\s*if \(mouseLookPreferred\) captureMouseLook\(\)/,
  'a fresh Resume gesture restores the chosen look mode');
assert.match(controlsSource, /event\.code === 'Escape'[\s\S]{0,210}chooseCursor\(true\)/,
  'Escape is a temporary release');
assert.match(controlsSource, /if \(!temporary\) setMouseLookPreferred\(false\)/,
  'explicit cursor selection stays in effect across Resume');
assert.match(controlsSource, /event\.code === 'KeyT'[\s\S]{0,150}onOpenTours\(\)/, 'tours must work without a cursor');
assert.match(controlsSource, /const turnCodes = new Set\(\['Comma', 'Period'\]\)/, 'turning must work without mouse capture');
assert.match(sceneSource, /input\.turn\) invalidate\(\)/, 'keyboard turning requests the next frame while held');
assert.match(controlsSource, /event\.code === 'KeyL'[\s\S]{0,100}toggleMouseLook\(\)/,
  'provide a keyboard toggle and a way to release without relying on a browser Escape event');
assert.doesNotMatch(pageSource, /requestPointerLock|request-pointer-lock|requestOverlayCloseResume/,
  'the input controller must own all capture requests');

console.log(`Museum pointer-lock audit passed: ${cases} return states, early and normal entry, cursor choice, cancellation, denial, native release, keyboard steering and guided tours.`);
