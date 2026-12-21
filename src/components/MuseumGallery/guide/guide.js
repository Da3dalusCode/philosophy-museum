import {LinearMipmapLinearFilter} from 'three'
import {bindRig} from './rig.js'
import {prepareHands} from './hands.js'
import {fitFeet, polish} from './shoes.js'
import {prepareStance} from './stance.js'
import {prepareReach} from './reach.js'
import {fitMouth} from './mouth.js'

// The same skeletal motion drives every tour. Apply garment, hand and
// stance corrections after each transfer and before planting the feet.
export function fitGuide(scene, model, expression, coverage) {
  fitFeet(model)
  const hands=prepareHands(model)
  const rig=bindRig(scene,expression,coverage,model,pose)
  const releaseMouth=fitMouth(model,coverage,rig.lips)
  polish(model)
  const reach=prepareReach(model)
  const stand=prepareStance(model)
  const map=model.getObjectByName('Head_Mesh').material.map
  map.generateMipmaps=true
  map.minFilter=LinearMipmapLinearFilter
  map.needsUpdate=true

  function pose(line,time,still,speaking,clip,at,rest,actor) {
    stand(still?0:time,rest,actor)
    hands()
    reach(clip,at,still)
  }

  return {
    animate(actor,time,still,rest) {
      if(!actor)scene.userData.waiting=0
      rig.update(actor?.firstLine ?? -1,time,still,actor?.speaking,actor?.spokenStop,actor?.spokenTime ?? 0,rest,actor)
    },
    dispose() {
      releaseMouth()
      rig.dispose()
    }
  }
}
