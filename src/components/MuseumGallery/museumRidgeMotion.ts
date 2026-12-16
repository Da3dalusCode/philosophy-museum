// Each ridge can descend first. Thereafter the potter's report must precede
// the direct sight of fire. A second press finishes the current movement.
export function createRidgeMotion() {
  let step = 0, progress = 1;
  let left = 0, right = 0, potter = 0, door = 0;
  let firstRight = false;
  const ease = (x: number) => {
    const t = Math.max(0,Math.min(1,x));
    return t*t*(3-2*t);
  };
  return {
    get step() {return step;},
    get moving() {return progress<1;},
    get left() {return left;},
    get right() {return right;},
    get potter() {return potter;},
    get door() {return door;},
    reset() {
      step = left = right = potter = door = 0;
      firstRight = false;
      progress = 1;
    },
    advance(chooseRight = false) {
      if (progress<1) {
        progress = 1;
        this.tick(0,true);
        return;
      }
      if (!step) firstRight = chooseRight;
      step = !step ? (firstRight ? 2 : 1) : step<3 ? 3 : step===5 ? 0 : step+1;
      progress = 0;
    },
    tick(dt: number, reduced: boolean) {
      if (!step && progress===1) return this.reset();
      const duration = !step ? 2.1 : step===4 ? 1.1 : step===5 ? 1.34 : 1.66;
      progress = reduced ? 1 : Math.min(1,progress+dt/duration);
      const travel = ease(progress);
      if (!step) {
        door = 1-ease(progress*3);
        potter = 1-ease(progress*2.2);
        left = right = 1-ease((progress-.25)/.75);
      } else if (step<=3) {
        if (step!==2) left = step===3 && !firstRight ? 1 : travel;
        if (step!==1) right = step===3 && firstRight ? 1 : travel;
      } else if (step===4) potter = travel;
      else door = travel;
    },
  };
}

export type RidgeMotion = ReturnType<typeof createRidgeMotion>;
