import {ChevronRight} from 'lucide-react';
import {useEffect, useState, type RefObject} from 'react';
import type {MuseumPose} from '../../data/museum/museumWorldTypes';

/** A fresh location opens with its name. Looking around costs no reading time. */
export function MuseumLocation({title, number, shortName, active, immersive, arrival, poseRef}: {
  title: string;
  number?: number;
  shortName: string;
  active: boolean;
  immersive: boolean;
  arrival: number;
  poseRef: RefObject<MuseumPose>;
}) {
  // Remember one arrival, so returning to the same gallery still reveals its name.
  const [compactAt, setCompactAt] = useState(immersive ? arrival : undefined);
  const compact = compactAt === arrival;
  const [hover, setHover] = useState(false);
  const expanded = !compact || hover;
  const badge = number ? String(number).padStart(2, '0') : undefined;

  useEffect(() => {
    if (!active) {
      setHover(false);
      return;
    }
    if (compact) return;
    const fold = () => window.setTimeout(() => setCompactAt(arrival), 2400);
    if (immersive) {
      const hide = fold();
      return () => window.clearTimeout(hide);
    }
    // Check actual displacement so touch, keys and floor destinations agree.
    // Stop sampling after the first step. No updates on the render loop.
    const {x, z} = poseRef.current;
    let hide: number | undefined;
    const check = window.setInterval(() => {
      const pose = poseRef.current;
      if (Math.hypot(pose.x - x, pose.z - z) < .12) return;
      window.clearInterval(check);
      hide = fold();
    }, 400);
    return () => {
      window.clearInterval(check);
      window.clearTimeout(hide);
    };
  }, [active, arrival, compact, immersive, poseRef]);

  return <header className="museum-location" data-compact={!expanded}>
    {badge && <span>{badge}</span>}
    <h1 id="museum-title" tabIndex={-1}>{!expanded && !badge ? shortName : title}</h1>
    {active && <button type="button"
      aria-label={badge ? `Gallery ${badge} · ${title}` : title}
      aria-expanded={expanded} aria-controls="museum-title"
      onPointerEnter={event => {if (event.pointerType === 'mouse') setHover(true);}}
      onPointerLeave={() => setHover(false)}
      onClick={() => {
        if (!compact) setHover(false);
        setCompactAt(compact ? undefined : arrival);
      }}
    >
      <ChevronRight size={15} aria-hidden="true"/>
    </button>}
  </header>;
}
