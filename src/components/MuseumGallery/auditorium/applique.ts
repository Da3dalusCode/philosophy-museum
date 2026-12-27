import {type Work,type Point,BRASS,bronze,gilt,gold,lamp,PI,tau,sin,cos,shade} from './craft';

/** A shallow wall branch. The backplate beds into the silk at z = 0. */
export function applique(s:Work) {
  // Four lobes, a raised gilt edge and a dark recess behind the spindle.
  const plate=[[-.009,1,.35],[.012,1.05,.91],[.026,.94,2.62],[.029,.82,.37],[.054,.18,.64]];
  s.grid(16,4,BRASS,(u,v)=>{
    const a=tau*u,[z,r,q]=plate[v*4],w=r*(1+.087*cos(4*a));
    return [[.106*w*cos(a),-.165+.167*w*sin(a),z],shade(v===.5?gilt:bronze,q*(1+.24*sin(a)))];
  });

  // The drop and stem share a turning with the cup. Raise five points
  // around its lip and compress the depth to keep the aisle clear.
  s.inFrame((x,y,z)=>{
    const petal=Math.max(0,y-.126)*(1+cos(5*Math.atan2(z,x)));
    return [x*(1+6*petal),y+.77*petal,.069+.56*z];
  },()=>{
    s.turn(0,0,0,[[-.538,0,.52],[-.473,.042,.81],[-.431,.049,1.42],
      [-.381,.027,.69],[-.369,.052,1.92],[-.347,.051,.57],[-.34,.031,.43],
      [-.204,.077,1.27],[-.15,.064,1.81],[-.081,.026,.59],[.011,.036,.97],
      [.041,.058,1.81],[.067,.041,.87],[.109,.111,.92],[.126,.113,2.69],
      [.164,.081,2.58],[.159,.049,.71]],gold,BRASS,10);
  });
  for(const side of [-1,1]){
    const scroll=(t:number):Point=>{
      const a=7.86*t-2.35,r=.024+.164*(1-t)**1.85;
      return [side*(.149+r*cos(a)),-.013+r*sin(a)-.085*(1-t)**3,.061+.017*t];
    };
    s.sweep(scroll,.019,gilt,18,BRASS,4);
    s.ball(...scroll(1),.032,gilt,BRASS,5);
    s.leaf(side*.017,-.338,.074,PI/2-side*1.24,.263,.044,gilt,side*2.63);
  }

  // Five petals of opaline glass. Turn the scalloped lip back into the
  // shade so the rim catches light even when seen from the upper boxes.
  const glass=[
    [.136,.063,.49,0],[.216,.106,1.11,0],[.296,.118,1.53,0],
    [.392,.108,1.15,.009],[.48,.147,.69,.026],
    [.494,.14,1.38,.027],[.446,.095,1.04,.009],[.418,0,1.41,0],
  ];
  s.grid(20,7,0,(u,v)=>{
    const a=tau*u,p=sin(5*a),[y,width,q,lip]=glass[Math.round(v*7)];
    const r=width*(1+.069*p);
    return [[r*cos(a),y+lip*p,.069+.4*r*sin(a)],shade(v===0?0xf2a651:lamp,q*(.9+.151*p+.054*sin(a)))];
  });
}
