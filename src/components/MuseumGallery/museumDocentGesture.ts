import {Matrix4, Quaternion, Vector3, type Object3D} from 'three';
import {badgeCentre} from './museumDocentBadge';
import type {MuseumVisitorPlayer} from './museumVisitorMotion';

/** Aim an open hand at the thing being discussed. The same two-link solve
 * brings the other hand back to the badge during the Sartre conversation.
 * Both targets are in the gallery, independent of where the camera is. */
export function createDocentGesture(scene: Object3D, player: MuseumVisitorPlayer) {
  const joint = (name: string) => scene.getObjectByName('Bip01_' + name)!;
  const chest = joint('Spine2');
  function arm(side: 'L' | 'R') {
    const upper = joint(side + '_UpperArm'), lower = joint(side + '_Forearm'), hand = joint(side + '_Hand');
    player.correct(upper,lower,hand);
    return {upper, lower, hand, a: lower.position.length(), b: hand.position.length(), sign: side === 'L' ? 1 : -1};
  }
  const left = arm('L'), right = arm('R');
  const shoulder = new Vector3(), elbow = new Vector3(), wrist = new Vector3(), forward = new Vector3();
  const up = new Vector3(), side = new Vector3(), along = new Vector3(), pole = new Vector3();
  const upperX = new Vector3(), lowerX = new Vector3(), finger = new Vector3(), palm = new Vector3();
  const normal = new Vector3(), tangent = new Vector3(), basis = new Matrix4();
  const rotation = new Quaternion(), first = new Quaternion(), second = new Quaternion(), third = new Quaternion();
  let limb = right;
  return (target: Vector3, gesture: number, badge: number, exchange: number, answering: boolean, greeting = 0, greetingWeight = 1) => {
    const wave = Math.min(1,Math.sin(Math.PI*greeting)*1.37)*greetingWeight;
    const weight = Math.max(gesture,badge,exchange,wave);
    if (weight < .001) return;
    chest.getWorldQuaternion(rotation);
    up.set(1,0,0).applyQuaternion(rotation);
    forward.set(0,1,0).applyQuaternion(rotation);
    side.set(0,0,1).applyQuaternion(rotation);
    if (badge > 0 || wave > 0) limb = right;
    else if (exchange > 0) limb = answering ? left : right;
    else {
      const lateral = along.copy(target).sub(chest.getWorldPosition(shoulder)).dot(side);
      // A target on the body's midline shouldn't swap arms during a nod.
      if (Math.abs(lateral) > .16) limb = lateral > 0 ? left : right;
    }
    const {upper,lower,hand,sign,a,b} = limb;
    upper.getWorldPosition(shoulder);
    if (wave > 0) {
      const tilt = Math.sin(3*Math.PI*greeting);
      finger.copy(up).addScaledVector(side,.35*tilt).addScaledVector(forward,.08).normalize();
      palm.copy(forward);
      wrist.copy(shoulder).addScaledVector(forward,.23).addScaledVector(up,.2).addScaledVector(side,-.15+.04*tilt);
    } else if (badge > 0) {
      finger.copy(side).addScaledVector(up,.61).addScaledVector(forward,-.4).normalize();
      palm.copy(forward).negate();
      chest.localToWorld(wrist.set(...badgeCentre));
      wrist.addScaledVector(finger,-.158).addScaledVector(up,-.041).addScaledVector(forward,.029);
    } else if (exchange > 0) {
      // A longer open palm to welcome the group. Bring it closer to
      // the chest when answering an individual visitor's question.
      finger.copy(forward).addScaledVector(side,-sign*(answering ? .93 : .48)).addScaledVector(up,.14).normalize();
      palm.copy(up).addScaledVector(side,-sign*.42);
      wrist.copy(shoulder).addScaledVector(forward,answering ? .29 : .36)
        .addScaledVector(up,answering ? -.255 : -.204).addScaledVector(side,sign*(answering ? -.04 : .076));
    } else {
      finger.copy(target).sub(shoulder).normalize();
      palm.copy(up).addScaledVector(side,-sign*.48);
      wrist.copy(shoulder).addScaledVector(finger,.43).addScaledVector(up,-.105).addScaledVector(side,.045*sign);
    }

    // Project the elbow down and out on a circle centred on the reach
    // axis. Both limb lengths remain those of the fitted skeleton.
    along.copy(wrist).sub(shoulder);
    const d = Math.min(a+b-.007,along.length());
    along.normalize();
    wrist.copy(shoulder).addScaledVector(along,d);
    pole.copy(up).negate().addScaledVector(side,sign*.46).addScaledVector(forward,-.18);
    pole.addScaledVector(along,-pole.dot(along)).normalize();
    const reach = (d*d + a*a - b*b) / (2*d);
    elbow.copy(shoulder).addScaledVector(along,reach).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-reach*reach)));
    upperX.copy(elbow).sub(shoulder).normalize();
    lowerX.copy(wrist).sub(elbow).normalize();
    normal.crossVectors(lowerX,upperX).normalize();
    first.setFromRotationMatrix(basis.makeBasis(upperX,tangent.crossVectors(normal,upperX),normal));
    second.setFromRotationMatrix(basis.makeBasis(lowerX,tangent.crossVectors(normal,lowerX),normal));
    palm.addScaledVector(finger,-palm.dot(finger)).normalize();
    third.setFromRotationMatrix(basis.makeBasis(finger,palm,normal.crossVectors(finger,palm)));
    // Blend in local space so that the wrist follows the arm through its
    // full arc and the fingers retain the small movements of the speech take.
    hand.quaternion.slerp(rotation.copy(second).invert().multiply(third),weight);
    lower.quaternion.slerp(rotation.copy(first).invert().multiply(second),weight);
    upper.parent!.getWorldQuaternion(rotation);
    upper.quaternion.slerp(rotation.invert().multiply(first),weight);
  };
}
