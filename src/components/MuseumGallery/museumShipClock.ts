import {parts, type ShipName} from '../../data/museum/museumShipyard';

type Log = {
  stage: 'refit' | 'first' | 'return' | 'name' | 'end';
  count: number;
  travelling: boolean;
  automatic: boolean;
  same?: boolean;
  name?: ShipName;
};

// One escapement drives the two models. Publish only finished pieces and
// decisions. Passing time alone cannot clear either of the two questions.
export function createShipClock() {
  const listeners = new Set<() => void>();
  let position=0, target=0;
  let log: Log = {stage:'refit',count:0,travelling:false,automatic:false};
  function publish(changes: Partial<Log>) {
    log = {...log,...changes};
    listeners.forEach(fn=>fn());
  }
  function reset() {
    position=target=0;
    publish({stage:'refit',count:0,travelling:false,automatic:false,same:undefined,name:undefined});
  }
  function operate(action: number, reduced:boolean) {
    if (action===0) return reset();
    if (log.stage==='refit') {
      if (log.travelling) {
        if (action===2) {
          target=log.automatic ? Math.ceil(position+.00001) : parts;
          target=Math.min(target,parts);
          publish({automatic:!log.automatic});
        }
        return;
      }
      target=action===2 ? parts : log.count+1;
      publish({travelling:true,automatic:action===2});
    } else if (log.stage==='first') {
      target=2*parts;
      publish({stage:'return',count:0,same:action===1,travelling:true,automatic:true});
    } else if (log.stage==='name' || log.stage==='end') {
      publish({stage:'end',name:action===1?'left':action===2?'right':'neither'});
    }
    if (reduced) tick(Infinity);
  }
  function tick(dt:number) {
    if (!log.travelling || dt<=0) return;
    const rate = log.stage==='return' ? 2.55 : log.automatic ? 2.1 : 1.05;
    position = Math.min(target,position+dt*rate);
    const count = Math.floor(position)-(log.stage==='return'?parts:0);
    if (position===target) {
      const stage = count===parts ? (log.stage==='return'?'name':'first') : log.stage;
      publish({stage,count,travelling:false,automatic:false});
    } else if (count!==log.count) publish({count});
  }
  return {
    tick, operate, reset,
    get:()=>log, position:()=>position,
    subscribe(fn:()=>void) {
      listeners.add(fn);
      return ()=>{listeners.delete(fn);};
    },
  };
}

export const shipClock = createShipClock();
