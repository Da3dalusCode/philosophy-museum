import {buildHouse} from './assembly';
import {pack} from './packing';

import {paintValance} from './embroidery';

const packet={...pack(buildHouse()),pixels:paintValance()};
const transfer=packet.meshes.flatMap(m=>Object.values(m).map(a=>a.buffer));
self.postMessage(packet,{transfer:[...transfer,packet.pixels.buffer]});
