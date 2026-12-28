import assert from 'node:assert/strict'
import {createMuseumRenderClock, needsMotionScaling} from '../src/components/MuseumGallery/museumMotionPressure.ts'
const interval = createMuseumRenderClock()
assert.equal(interval(7, 16), undefined)
assert.equal(interval(8, 17), 16)
assert.equal(interval(8, 18), undefined)
assert.equal(interval(8, 19), undefined)
assert.equal(interval(9, 20), 54, 'Include both skipped callbacks')
assert.equal(interval(12, 400), 20, 'Several passes still count as one submission')
assert.equal(interval(13, 10), 400, 'A following idle interval belongs to the next frame')
const state={moving:false,until:0,samples:0,slow:0,late:0,guided:false}
let now=0
function frame(ms,guided=true,render=true){
  now+=ms
  return needsMotionScaling(state,now,ms/1000,guided,render)
}
for(let i=0;i<24;i++){
  assert.equal(frame(70,true,false),false,'planned rest')
  assert.equal(frame(63),false,'first frame on waking')
}
for(let i=0;i<36;i++)assert.equal(frame(i%3===0?50:33.4),false,'paced turn')
assert.equal(frame(2802),false,'one freeze is not sustained overload')
for(let i=0;i<7;i++)assert.equal(frame(52),false,'premature loss of detail')
assert.equal(frame(52),true,'sustained guided overload must still adapt')
assert.equal(frame(52,false),false,'manual motion inherits tour samples')
assert.equal(frame(32,false),false)
assert.equal(frame(32,false),false)
assert.equal(frame(32,false),true,'free walking still adapts')
state.timer=10
for(let i=0;i<25;i++)assert.equal(frame(80),false,'no second scale during a hold')
delete state.timer
assert.equal(frame(620),false,'reset after pause')
console.log('Resolution policy passed for idle, walking, tour, takeover and sustained load.')
