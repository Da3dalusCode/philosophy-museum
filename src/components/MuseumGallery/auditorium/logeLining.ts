import {baySpan,sides} from '../../../data/museum/museumAuditorium';
import {type Work,BRASS,DAMASK,TIMBER,VELVET,bell,cos,gold,oak,shade} from './craft';

// Across the back of a box the silk is stretched over a shallow pad.
// A pair of velvet rolls sweep in at elbow height and return to the
// cornice. The battens and the silk share the same line of stitching.
export function logeLining(s:Work) {
  const seam=[
    [0,1.97],[1.18,1.94],[1.45,1.815],[1.64,1.652],
    [1.81,1.587],[1.95,1.61],[2.08,1.698],[2.235,1.84],[2.44,1.949],
    [2.74,1.986],[3.13,1.984],[3.45,1.961],[4.1,1.961],
  ];
  const n=seam.length-1;
  for(const side of sides){
    s.grid(10,n,DAMASK,(u,v)=>{
      const [y,w]=seam[Math.round(v*n)];
      const i=Math.round(u*10);
      const x=[0,.38,.76,1.12,w-.221,w-.083,w,w+.088,2.108,2.174,baySpan/2][i];
      const depth=[.064,.058,.05,.054,.049,.035,.016,.051,.078,.117,.13][i];
      const tuck=[1,.96,.95,1,.91,.54,.21,.61,.48,.29,.16][i];
      const light=.27+1.21*bell((y-2.37)/1.08)+.92*bell((y-2.62)/.69)*bell((x-1.37)/.5);
      return [[side*x,y,depth],shade(0x871724,tuck*light*(.94+.054*cos(11*x)))];
    });
    // Turn the short pile over the nose of the roll. The gilded welt
    // catches the light on the inside, just above its fixing groove.
    const roll=[
      [-.084,.021,.19],[-.075,.074,.48],[-.057,.092,.95],[-.045,.093,.67],
      [-.036,.089,.59],[-.032,.131,.65],[.001,.166,1.21],[.04,.17,1.54],
      [.071,.141,.93],[.084,.097,.44],[.087,.027,.22],
    ];
    s.grid(n-1,roll.length-1,VELVET,(u,v)=>{
      const [y,w]=seam[Math.round(u*(n-1))];
      const [dx,z,q]=roll[Math.round(v*(roll.length-1))];
      return [[side*(w+dx),y,z],shade(0x731121,q*(.51+.6*bell((y-2.36)/1.02)))];
    });
    s.grid(n-1,2,BRASS,(u,v)=>{
      const [y,w]=seam[Math.round((n-1)*u)];
      return [[side*(w-.057+.019*v),y,v===.5?.109:.092],shade(gold,v===.5?1.12:.35)];
    });
  }

  // The sloping cove casts a shadow across the top of the damask.
  // Keep the flat of the wall behind it continuous through the deck.
  const cove=[
    [3.253,.019,.26],[3.267,.082,.67],[3.275,.101,.97],[3.301,.101,.52],
    [3.319,.082,.38],[3.37,.093,.71],[3.427,.141,1.12],[3.437,.159,.52],
    [3.451,.177,.89],[3.474,.177,1.09],[3.484,.124,.5],[3.502,.023,.21],
  ];
  s.grid(6,cove.length-1,TIMBER,(u,v)=>{
    const [y,z,q]=cove[Math.round(v*(cove.length-1))];
    return [[baySpan*(u-.5),y,z],shade(oak,q*(.86+.34*cos(5*(u-.5))))];
  });
  for(const [y,z] of [[3.289,.101],[3.428,.149]]){
    s.grid(6,3,BRASS,(u,v)=>[[baySpan*(u-.5),y+.018*v,z+(v===0||v===1?-.004:.011)],
      shade(gold,(v===0||v===1)?.32:1.13)]);
  }
}
