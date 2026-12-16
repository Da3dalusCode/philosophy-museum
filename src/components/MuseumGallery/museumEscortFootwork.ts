import {MathUtils, Quaternion, Vector3, type Object3D} from 'three';
import type {MuseumVisitorPlayer} from './museumVisitorMotion';

/** The motion clips are straight walks. The tours have corners and
 * different step lengths. Hold a planted sole in world space, with a
 * small allowance for rolling onto the toe, and solve the knee above it. */
export function createEscortFootwork(toes: Object3D[], player: MuseumVisitorPlayer) {
  const legs = toes.map(toe => {
    const foot = toe.parent!, calf = foot.parent!, thigh = calf.parent!;
    player.correct(thigh,calf);
    return {toe, foot, calf, thigh, anchor: new Vector3(), offset: new Vector3(), last: new Vector3(), held: false};
  });
  const current = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3(), target = new Vector3();
  const axis = new Vector3(), pole = new Vector3(), knee = new Vector3(), from = new Vector3(), to = new Vector3();
  const parent = new Quaternion(), upper = new Quaternion(), lower = new Quaternion();
  const ankle = new Quaternion(), rotation = new Quaternion();
  let previous = -1;
  return (time: number, weight: number, body: Vector3, yaw: number) => {
    const dt = time-previous;
    previous = time;
    for (const leg of legs) {
      const {toe,foot,calf,thigh,anchor,offset} = leg;
      if (dt > .15 || dt < 0 || !weight) {
        leg.held = false;
        offset.set(0,0,0);
        if (!weight) continue;
      }
      toe.getWorldPosition(current);
      c.setFromMatrixPosition(foot.matrixWorld);
      // Settle an upturned shoe before heel strike. Leave push-off alone.
      const ahead = (c.x-body.x)*Math.sin(yaw) + (c.z-body.z)*Math.cos(yaw);
      const roll = .23 * MathUtils.smoothstep(ahead,.035,.23) * MathUtils.smoothstep(current.y,.02,.118);
      if (roll) {
        foot.rotateZ(-roll);
        toe.getWorldPosition(current);
      }
      // Reject the passing foot even when its toe brushes the stone.
      if (dt > 0 && dt <= .15) {
        const planted = current.y < .014 && c.y < .18 && current.distanceToSquared(leg.last) < dt*dt*.88;
        if (planted && !leg.held) anchor.copy(current).add(offset);
        leg.held = planted;
        if (planted) {
          offset.lerp(target.subVectors(anchor,current).setY(0).clampLength(0,.037), 1-Math.exp(-dt*60));
        } else {
          offset.multiplyScalar(Math.exp(-dt*13));
        }
      }
      leg.last.copy(current);
      if (offset.lengthSq() < 1e-8) continue;

      // Preserve both leg lengths and the captured knee plane. Soften
      // the correction as the leg straightens instead of snapping back.
      a.setFromMatrixPosition(thigh.matrixWorld);
      b.setFromMatrixPosition(calf.matrixWorld);
      const hip = a.distanceTo(b), shin = b.distanceTo(c);
      target.copy(c).addScaledVector(offset,weight);
      const straight = a.distanceTo(c), room = Math.max(0, hip+shin-straight-.002);
      const demand = a.distanceTo(target)-straight;
      if (demand > 0) target.lerp(c,1-room/Math.hypot(demand,room));
      const length = axis.subVectors(target,a).length();
      if (length > hip+shin-.00005) continue;
      axis.divideScalar(length);
      const along = (length*length+hip*hip-shin*shin)/(2*length);
      from.subVectors(c,a).normalize();
      pole.subVectors(b,a).projectOnPlane(from).projectOnPlane(axis).normalize();
      knee.copy(a).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(hip*hip-along*along));
      thigh.parent!.getWorldQuaternion(parent);
      upper.multiplyQuaternions(parent,thigh.quaternion);
      lower.multiplyQuaternions(upper,calf.quaternion);
      ankle.multiplyQuaternions(lower,foot.quaternion);
      upper.premultiply(rotation.setFromUnitVectors(from.subVectors(b,a).normalize(),to.subVectors(knee,a).normalize()));
      lower.premultiply(rotation.setFromUnitVectors(from.subVectors(c,b).normalize(),to.subVectors(target,knee).normalize()));
      thigh.quaternion.copy(parent.invert().multiply(upper));
      calf.quaternion.copy(upper.invert().multiply(lower));
      foot.quaternion.copy(lower.invert().multiply(ankle));
    }
  };
}
