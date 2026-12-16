import {Color, DynamicDrawUsage} from 'three';
import {BRASS, STONE, TIMBER, tint} from './museumAtriumSurface';
import {Cabinet, Contact, mechanism} from './museumInstrumentCabinet';

const tau = Math.PI*2;
const midnight = 0x101c31, cobalt = 0x183f65, jade = 0x2e7774;
const ebony = 0x241813, walnut = 0x5d341e, bronze = 0x986032;
const gold = 0xdbac5f, silver = 0xd6d6cc, ivory = 0xffe5ae;
const spring = 2.48, dialR = .813, spacing = .272;
const keyX = (key: number) => (key-2.5)*spacing;
const lipY = (key: number) => 1.387+key*.098;
const hammerLength = (key: number) => lipY(key)-1.16-.031;
const dialAngle = (i: number) => Math.PI*(.88-.152*i);

// Original phrase for the museum. The manuscript next door belongs to
// Beethoven. The six bells are in pitch order, the six lamps in time order.
export const carillonNotes = [293.66,329.63,369.99,440,493.88,587.33];
const order = [5,3,4,2,1,0];
const attacks = [.6,.99,1.38,1.93,2.32,2.76];
const turn = 3.61, delay = 1.5;
const catchAt = turn+attacks[5]-.185;
const hold = catchAt+delay;
const duration = turn+attacks[5]+delay+1.95;
const beats = [...attacks,...attacks.slice(0,5).map(t => t+turn),attacks[5]+turn+delay];
const steps = [...beats.slice(0,11).map(t => t+.08),hold,beats[11]+.08,duration];
const clamp = (x: number) => Math.min(1,Math.max(0,x));
const ease = (x: number) => clamp(x)**2*(3-2*clamp(x));

export function carillonKeyAt(x: number,y: number): number | undefined {
  if (y < 1.16 || y > spring) return;
  const key = Math.round(x/spacing+2.5);
  if (key >= 0 && key < 6) return key;
}

// Walls are fixed. Build outwards from the plaster in local +z, keeping
// even the hammer at full lift behind the visitor's collision clearance.
function cabinet() {
  const s = new Cabinet();
  // The plinth clears the stone skirting at the back of the room.
  s.box(0,.102,.161,2.085,.204,.158,ebony,TIMBER);
  s.box(0,.086,.17,2.106,.089,.148,walnut,TIMBER);
  s.box(0,.034,.169,2.159,.057,.164,ebony,TIMBER);
  s.box(0,.141,.171,2.122,.012,.156,bronze,BRASS);
  s.box(0,.18,.17,2.16,.051,.16,walnut,TIMBER);
  s.box(0,1.313,.032,2.135,2.335,.064,ebony,TIMBER);
  s.box(0,1.319,.055,1.96,2.30,.038,midnight,STONE);
  s.grid(56,10,STONE,(u,v) => {
    const a = Math.PI*u;
    const dawn = Math.exp(-46*(v-.68)**2)*(.69+.2*Math.cos(12*a));
    return [[1.065*Math.cos(a)*v,spring+1.065*Math.sin(a)*v,.069],
      new Color(0x144669).lerp(new Color(midnight),Math.sqrt(v)).lerp(new Color(0x307f9b),dawn)];
  });
  s.grid(56,1,TIMBER,(u,v) => [[1.065*Math.cos(u*Math.PI),spring+1.065*Math.sin(u*Math.PI),v*.096],walnut]);
  // Bands of walnut, chased brass, and tiny ivory minute marks.
  for (const [r,width,z,c] of [[1.016,.103,.096,walnut],[1.052,.016,.112,bronze],[1.02,.008,.116,gold],
    [.968,.024,.116,gold],[.952,.006,.118,ivory],[.662,.012,.101,bronze],[.646,.005,.101,gold]]) {
    s.arc(0,spring,z,r,width,c,0,Math.PI,1,c===walnut ? TIMBER : BRASS,84);
  }
  for (let i=0;i<=60;i++) {
    const a = Math.PI*i/60, r = i%5 ? .978 : .953;
    s.grid(1,1,BRASS,(u,v) => {
      const k = a+(u-.5)*(i%5 ? .004 : .011), d = v ? r : 1.01;
      return [[d*Math.cos(k),spring+d*Math.sin(k),.122],i%5 ? gold : ivory];
    });
  }
  // Pins in the blue sky remain still behind the moving hand.
  for (let i=0;i<77;i++) {
    const a = .143 + 2.85*((i*.38197)%1), r = .245+.4*((i*.17318)%1);
    const x = Math.cos(a)*r, y = spring+Math.sin(a)*r;
    if (i%8 === 0) s.rosette(x,y,.082,.021,ivory,4);
    else s.quad([x-.004,y,.083],[x,y+.008,.083],[x+.004,y,.083],[x,y-.008,.083],gold);
  }
  for (let i=0;i<6;i++) {
    const a = dialAngle(i);
    const x = dialR*Math.cos(a), y = spring+dialR*Math.sin(a);
    s.arc(x,y,.108,.126,.024,bronze,0,tau,1,BRASS,32);
    s.arc(x,y,.111,.134,.005,ivory,0,tau,1,BRASS,32);
    s.arc(x,y,.111,.11,.009,gold,0,tau,1,BRASS,32);
    if (i<5) {
      const middle = (a+dialAngle(i+1))/2;
      const px = Math.cos(middle), py = Math.sin(middle);
      s.grid(1,1,BRASS,(u,v)=>{
        const r = .653+.298*v, edge = (.003+.025*Math.abs(v-.5))*(2*u-1);
        return [[r*px+edge*py,spring+r*py-edge*px,.106],u ? bronze : gold];
      });
      s.rosette(dialR*px,spring+dialR*py,.113,.048,ivory,4);
    }
  }
  for (const sign of [-1,1]) {
    const x = sign*.995;
    s.box(x,1.398,.108,.135,2.261,.089,walnut,TIMBER);
    s.turning(x,.34,.151,[[0,.078],[.044,.081],[.064,.073],[.087,.085],[.107,.063],[.204,.048],
      [.26,.061],[1.849,.061],[1.872,.072],[1.913,.048],[1.973,.067],[2.021,.087],[2.053,.083],
      [2.092,.089],[2.126,.064],[2.164,.052],[2.187,0]],walnut,'y',TIMBER,20);
    for (let i=-2;i<=2;i++) {
      const phi = i*.487;
      s.turning(x+.058*Math.sin(phi),.643,.151+.058*Math.cos(phi),[[0,.005],[1.494,.005]],bronze,'y',BRASS,6);
    }
    for (const [h,r] of [[.45,.079],[.582,.074],[.617,.069],[2.17,.073],[2.21,.081],[2.33,.081],
      [2.394,.087],[2.436,.089],[2.491,.067]]) {
      s.turning(x,h,.151,[[-.012,r-.014],[-.009,r],[.01,r],[.016,r-.014]],gold,'y',BRASS,16);
    }
    s.box(sign*.886,1.841,.119,.014,1.26,.064,gold,BRASS);
  }
  for (const [h,w] of [[.256,2.206],[1.161,1.91],[2.46,1.93]]) {
    s.box(0,h,.124,w,.101,.192,walnut,TIMBER);
    s.box(0,h,.217,w-.041,.059,.012,midnight);
    for (const d of [-1,1]) {
      s.box(0,h+d*.042,.213,w+.018,.015,.023,gold,BRASS);
    }
    for (let i=-8;i<=8;i++) {
      const x = (w-.176)*i/16;
      s.rosette(x,h,.225,.024,i%2 ? gold : ivory,4);
    }
  }
  // The bronze comb and the exposed lower gear train.
  s.box(0,.853,.123,1.931,.034,.15,ebony,TIMBER);
  s.box(0,.862,.206,1.923,.012,.031,gold,BRASS);
  for (const sign of [-1,1]) {
    for (const x of [.54,.73,.832]) {
      s.turning(sign*x,.316,.116,[[0,.016],[.056,.027],[.124,.014],[.436,.012],[.522,.024]],bronze,'y',BRASS,8);
      s.turning(sign*x,.435,.117,[[0,.015],[.05,.027],[.129,.016]],gold,'y',BRASS,8);
    }
    s.arc(.673*sign,.565,.158,.155,.012,gold,0,tau,1,BRASS,36);
    s.rosette(.673*sign,.565,.159,.153,bronze,10);
    s.rosette(.673*sign,.565,.164,.108,0xf1c879,8);
    s.pin(.673*sign,.565,.166,.034);
    s.box(sign*.867,.992,.118,.041,.244,.163,bronze,BRASS);
    s.pin(sign*.867,.994,.216,.028);
  }
  for (const x of [-.341,0,.341]) {
    s.turning(x,.568,.074,[[0,.044],[.031,.044],[.039,.021],[.139,.019]],bronze,'z',BRASS,16);
  }
  // Towers behind the chimes deepen the recesses between them.
  for (let i=0;i<6;i++) {
    const x = keyX(i);
    for (const sign of [-1,1]) s.box(x+sign*.12,1.819,.082,.008,1.218,.014,bronze,BRASS);
    s.turning(x,2.253,.141,[[0,.017],[.063,.017],[.076,.048],[.111,.048],[.124,.06],[.179,.056]],bronze,'y',BRASS,14);
    s.turning(x,2.367,.141,[[0,.063],[.017,.07],[.024,.066]],gold,'y',BRASS,16);
    s.pin(x,1.161,.221,.027);
    chime(s,i);
  }
  return s;
}

function gear(size: number, teeth: number) {
  const wheel = new Cabinet();
  const root = size-.009;
  wheel.turning(0,0,0,[[-.015,root-.024],[-.015,root],[.015,root],[.015,root-.024],[-.015,root-.024]],bronze,'z',BRASS,40);
  wheel.arc(0,0,.016,root-.008,.013,gold);
  wheel.turning(0,0,0,[[-.034,.028],[.027,.031],[.032,.026],[.036,.013],[.036,0]],gold,'z',BRASS,20);
  for (let i=0;i<teeth;i++) {
    const a = tau*i/teeth;
    wheel.grid(1,1,BRASS,(u,v) => {
      const k = a + (u-.5)*(tau/teeth)*(.59-.25*v);
      const r = root+v*.019;
      return [[r*Math.sin(k),r*Math.cos(k),.015],v ? ivory : gold];
    });
    if (i%4===0) {
      wheel.grid(2,1,BRASS,(u,v) => {
        const k = a+(u-.5)*(v ? .088 : .51), r = v ? root-.014 : .021;
        return [[r*Math.sin(k),r*Math.cos(k),.008+u*.004],u>.5 ? bronze : gold];
      });
    }
  }
  return wheel;
}

function barrel() {
  const s = new Cabinet();
  s.turning(0,0,0,[[-.875,.021],[-.812,.021],[-.805,.091],[-.79,.099],[.79,.099],
    [.805,.091],[.812,.022],[.875,.022]],0xb8864a,'x',BRASS,32);
  for (let i=0;i<=6;i++) {
    const x = (i-3)*.263;
    s.turning(x,0,0,[[-.014,.099],[-.007,.105],[.007,.105],[.014,.099]],i%6 ? 0x492c1c : gold,'x',BRASS,20);
  }
  for (let i=0;i<6;i++) {
    const a = tau*attacks[i]/turn;
    s.grid(10,2,BRASS,(u,v) => {
      const r = .096+.024*v, b = v===1 ? 0 : .021;
      return [[keyX(order[i])+b*Math.cos(tau*u),r*Math.cos(a)-b*Math.sin(a)*Math.sin(tau*u),
        r*Math.sin(a)+b*Math.cos(a)*Math.sin(tau*u)],v ? ivory : bronze];
    });
  }
  return s;
}

function chime(s: Cabinet,key: number) {
  const x = keyX(key), low = lipY(key), high = 2.31-low;
  // A flat striking rim. The 31 mm hammer meets it squarely from below.
  // The bell narrows at the waist before the light-catching shoulder.
  const body = [[0,.054,bronze],[0,.106,bronze],[.009,.115,silver],[.023,.115,ivory],
    [.032,.112,gold],[.053,.096,bronze],[.126,.073,gold],[.138,.075,ivory],[.145,.071,gold],
    [high-.144,.066,gold],[high-.132,.078,ivory],[high-.115,.077,gold],[high-.106,.068,bronze],
    [high-.08,.07,gold],[high-.039,.055,ivory],[high-.013,.031,gold],[high,.011,bronze]];
  s.grid(24,body.length-1,BRASS,(u,v)=>{
    const [h,r,metal] = body[Math.round(v*(body.length-1))];
    const a = u*tau;
    const window = Math.max(0,Math.cos(a+.59))**18;
    const edge = Math.max(0,Math.cos(a-1.05))**23;
    const sheen = .14+.46*Math.cos(a+.72)**2+1.24*window+.62*edge;
    return [[x+r*Math.sin(a),low+h,.136+r*Math.cos(a)],tint(metal,sheen*(1.28-.54*v))];
  });
}

function hammer(key: number) {
  const s = new Cabinet();
  const h = hammerLength(key);
  s.turning(0,0,0,[[0,.024],[.038,.024],[.054,.012],[h-.051,.011],[h-.035,.019],[h,.017]],gold,'y',BRASS,12);
  s.turning(0,h,0,[[-.023,.012],[-.018,.029],[.013,.031],[.02,.021],[.024,0]],ivory,'z',BRASS,16);
  s.turning(0,h,.023,[[0,.019],[.005,.017],[.008,0]],jade,'z',BRASS,10);
  return s;
}

function hand() {
  const s = new Cabinet();
  s.quad([.0,-.037,0],[.54,-.007,0],[.54,.007,0],[0,.037,0],gold,ivory,BRASS);
  s.quad([.493,0,.002],[.574,-.037,.002],[.67,0,.002],[.574,.037,.002],gold,ivory,BRASS);
  s.arc(.574,0,.004,.013,.025,midnight,0,tau,1,0,16);
  s.arc(0,0,.014,.054,.108,midnight);
  s.arc(0,0,.015,.104,.008,gold);
  s.rosette(0,0,.016,.157,0xf1c879,16);
  s.arc(0,0,.019,.064,.009,gold);
  s.rosette(0,0,.021,.068,ivory);
  s.pin(0,0,.023,.019);
  return s;
}

function shadow() {
  const s = new Contact();
  s.grid(22,12,(u,v) => [[(u-.5)*2.472,.022+v*2.43,.001],
    .7*(1-(2*u-1)**12)**2*(1-(1-v)**14)**2]);
  s.grid(36,10,(u,v) => [[1.236*v*Math.cos(u*Math.PI),2.452+1.193*v*Math.sin(u*Math.PI),.001],
    .7*(1-v**10)**2]);
  return s;
}

function lamps() {
  const s = new Cabinet();
  const normals: [number,number][] = [];
  const facets = 28, collarSides = 16, collarRows = 3;
  for (let i=0;i<6;i++) {
    const a = dialAngle(i);
    const x = dialR*Math.cos(a), y = spring+dialR*Math.sin(a);
    const key = order[i], bar = keyX(key);
    // Project a hemisphere on each opal. A full disc wanes to a crescent
    // in time with the note. Its rim remembers the attack until the repeat.
    s.grid(facets,6,0,(u,v) => {
      const r = Math.sin(v*Math.PI/2), nz = Math.cos(v*Math.PI/2);
      const nx = r*Math.cos(u*tau), ny = r*Math.sin(u*tau);
      if (i===0) normals.push([nx,nz]);
      const glint = Math.max(0,-.39*nx+.4*ny+.829*nz)**28;
      return [[x+.106*nx,y+.106*ny,.113+.036*nz],
        tint(0x266481,.27+.62*nz+2.4*glint+.21*ny)];
    });
    s.grid(facets,1,0,(u,v)=>{
      const r = .114+.017*v;
      return [[x+r*Math.cos(u*tau),y+r*Math.sin(u*tau),.114],0x372623];
    });
    s.grid(collarSides,collarRows,0,(u,v) => {
      const a = (u-.5)*Math.PI, r = .097-.023*v;
      return [[bar+r*Math.sin(a),lipY(key)+.054+.071*v,.137+r*Math.cos(a)],
        tint(jade,.24+1.36*Math.sin(Math.PI*u)**2)];
    });
    // The blue enamel behind the hammer catches light from the bell.
    s.grid(8,8,STONE,(u,v) => {
      const falloff = (1-.75*(2*v-1)**6)*(1-.71*(2*u-1)**6);
      const shade = 1-.76*Math.exp(-26*(u-.64)**2)*Math.min(1,2*v);
      return [[bar+(u-.5)*.24,1.21+v*1.21,.08],tint(cobalt,falloff*shade)];
    });
  }
  const ringEnd = normals.length+2*(facets+1);
  return {s,normals,ringEnd,bandEnd:ringEnd+(collarSides+1)*(collarRows+1)};
}

export function makeMusicBox() {
  const {group,part,dispose} = mechanism();
  part('Wall shade',shadow());
  part('Husserl · celestial carillon',cabinet());
  const rotor = part('Pinned barrel',barrel(),0,.993,.132);
  const big = part('Wheel',gear(.205,36),0,.568,.143);
  const wheels = [-1,1].map(sign => part('Pinion',gear(.136,24),sign*.341,.568,.143));
  const needle = part('Dial',hand(),0,spring+.01,.215);
  const arms = carillonNotes.map((_,i) => {
    return part('Hammer '+(i+1),hammer(i),keyX(i),1.16,.195);
  });
  // One small mutable colour buffer for the six fading lights. No extra
  // scene lights, texture uploads or shadow-map passes on each note.
  const {s,normals,ringEnd,bandEnd} = lamps();
  const glow = part('Afterglow',s).geometry.getAttribute('color');
  const original = glow.array.slice();
  const stride = original.length/6;
  const levels = Array(6).fill(-1);
  const rims = Array(6).fill(-1);
  if ('setUsage' in glow) glow.setUsage(DynamicDrawUsage);
  function illuminate(slot: number, level: number, rim: number) {
    if (level===levels[slot] && rim===rims[slot]) return;
    levels[slot] = level;
    rims[slot] = rim;
    const dx = Math.sin(Math.PI*level), dz = -Math.cos(Math.PI*level);
    const intensity = level**2;
    for (let j=slot*stride;j<(slot+1)*stride;j+=3) {
      const k = (j-slot*stride)/3;
      const amount = k<normals.length ? clamp((normals[k][0]*dx+normals[k][1]*dz)*4)*(level+.6)
        : k<ringEnd ? rim
        : k<bandEnd ? intensity*1.43
        : intensity*original[j+2]*2.8;
      glow.array[j] = original[j]+1.24*amount;
      glow.array[j+1] = original[j+1]+.76*amount;
      glow.array[j+2] = original[j+2]+.26*amount;
    }
    glow.needsUpdate = true;
  }
  function sample(time: number, previous = time, manual?: readonly number[]) {
    const phase = Math.min(turn*2,time-Math.min(delay,Math.max(0,time-catchAt)));
    const position = phase >= turn ? phase-turn : phase;
    rotor.rotation.x = -tau*phase/turn;
    big.rotation.z = -rotor.rotation.x;
    for (const wheel of wheels) wheel.rotation.z = Math.PI/24 - big.rotation.z*1.5;
    let angle = dialAngle(0);
    for (let i=1;i<6;i++) angle += (dialAngle(i)-dialAngle(i-1))*ease((position-attacks[i]+.32)/.32);
    if (phase < turn) angle += (dialAngle(0)-dialAngle(5))*ease((position-2.96)/.65);
    needle.rotation.z = angle;
    let note = 0;
    for (let i=0;i<6;i++) {
      const key = order[i];
      const t = time < beats[i+6] ? beats[i] : beats[i+6];
      const delta = position-attacks[i];
      const age = Math.min(manual?.[key] ?? Infinity,time<t ? Infinity : time-t);
      // The hammer draws back, pitches up to just touch the lip and
      // then springs clear. Leave the last hammer drawn at the pause.
      const lift = ease((delta+.41)/.235)-ease((delta+.165)/.165);
      const strike = Math.max(ease((delta+.16)/.16)-ease(delta/.124),1-ease(age/.124));
      const recoil = Math.sin(clamp(age/.29)*Math.PI);
      const h = hammerLength(key);
      arms[key].rotation.x = Math.asin((.013*(1-strike)+.014*lift)/h);
      arms[key].rotation.z = Math.asin((.047*(1-strike)+.063*lift+.021*recoil)/h);
      const rim = position<attacks[i] ? 0 : phase<turn ? 1-ease((phase-3.29)/.32) : 1;
      illuminate(i,1-clamp(age/1.95),rim);
      if (previous<t && time>=t && time-t<.16) note = carillonNotes[key];
    }
    return note;
  }
  sample(0);
  return {group,dispose,sample,duration,hold,steps};
}
