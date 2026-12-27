import type {MuseumPointerBindings} from './useMuseumControls';
import type {MuseumWalkingPace} from './museumMovement';

export type MuseumTouchControlsProps = {
  active: boolean;
  seated?: boolean;
  blocked: boolean;
  canInteract: boolean;
  nearbyLabel?: string;
  walkingPace: MuseumWalkingPace;
  movementBindings: MuseumPointerBindings;
  lookBindings: MuseumPointerBindings;
  onInteract: () => void;
  onWalkingPaceChange: (pace: MuseumWalkingPace) => void;
  onJump: () => void;
  onSlide: () => void;
};

/** DOM touch controls kept outside the Canvas so they remain large and accessible. */
export function MuseumTouchControls({
  active,
  seated = false,
  blocked,
  canInteract,
  nearbyLabel,
  walkingPace,
  movementBindings,
  lookBindings,
  onInteract,
  onWalkingPaceChange,
  onJump,
  onSlide,
}: MuseumTouchControlsProps) {
  const enabled = active && !blocked;
  return <div
    className="museum-touch-controls"
    data-active={enabled ? 'true' : 'false'}
    aria-label="Museum touch controls"
  >
    {!seated && <div
      className="museum-touch-joystick"
      {...movementBindings}
      aria-hidden="true"
    ><span aria-hidden="true"><b>Move</b></span><i aria-hidden="true"/></div>}
    <div
      className="museum-touch-look"
      {...lookBindings}
      aria-hidden="true"
    ><span aria-hidden="true"><b>Look</b></span></div>
    {!seated && <div className="museum-touch-actions">
      <button
        className="museum-touch-speed"
        type="button"
        disabled={!enabled}
        aria-pressed={walkingPace === 'fast'}
        aria-label={`Walking speed is ${walkingPace}. Switch to ${walkingPace === 'fast' ? 'standard' : 'fast'} speed`}
        onClick={() => onWalkingPaceChange(walkingPace === 'fast' ? 'standard' : 'fast')}
      >Fast</button>
      <button
        className="museum-touch-jump"
        type="button"
        disabled={!enabled}
        aria-label="Jump"
        onClick={onJump}
      >Jump</button>
      <button
        className="museum-touch-slide"
        type="button"
        disabled={!enabled}
        aria-label="Slide"
        onClick={onSlide}
      >Slide</button>
      <button
        className="museum-touch-interact"
        type="button"
        disabled={!enabled || !canInteract}
        aria-label={nearbyLabel ? `Interact with ${nearbyLabel}` : 'Interact with a nearby Museum stop'}
        onClick={onInteract}
      >Interact</button>
    </div>}
  </div>;
}
