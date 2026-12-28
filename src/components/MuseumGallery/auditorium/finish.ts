import {DoubleSide, MeshBasicMaterial} from 'three';
import {HouseLighting} from './houseLighting';
import {lightingPlot} from './lightingPlot';

// Each patch carries the colour of the incident light at its vertices. The
// shader adds small-scale finish and view-dependent reflections, entirely
// in local metres. No image atlas, realtime light slots or screen-space pass.
export function houseFinish(lift={value:0}, lights=new HouseLighting()){
  const material=new MeshBasicMaterial({vertexColors:true,side:DoubleSide,toneMapped:false});
  material.customProgramCacheKey=()=> 'auditorium-finishes-13';
  material.onBeforeCompile=shader=>{
    shader.uniforms.curtainLift=lift;
    shader.uniforms.houseDim=lights.houseDim;
    shader.uniforms.stageFocus=lights.focus;
    shader.uniforms.leftMark=lights.left;
    shader.uniforms.rightMark=lights.right;
    shader.uniforms.chairMark=lights.chair;
    const io='varying vec3 vRoomPoint; varying vec3 vDetail; varying vec3 vToEye; varying float vFinish;\n';
    shader.vertexShader=io+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vDetail=position;
      vRoomPoint=position;
      #ifdef USE_INSTANCING
        vRoomPoint=(instanceMatrix*vec4(position,1.)).xyz;
      #endif
      vToEye=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz)-vRoomPoint;
      vFinish=uv.x;
    `);
    shader.fragmentShader=io+`
      uniform float curtainLift;
      float grain(vec2 p) {
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z)-.5;
      }
      float pigment(vec2 p) {
        vec2 i=floor(p), f=smoothstep(vec2(0.),vec2(1.),fract(p));
        return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),
                   mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
      }
      float sqr(float x) { return x*x; }
      ${lightingPlot}
      // Invert dome() in cupola.ts. Paint follows the twelve ribs and
      // two hoops of fresco(), but the plaster texture crosses the seams.
      vec3 mural(vec2 p) {
        vec2 e=(vRoomPoint.xz-vec2(0.,1.4))/vec2(9.49,13.43784);
        float latitude=.63661977*atan((vRoomPoint.y-16.15)/5.37,max(.00001,length(e)));
        float sector=1.90985932*atan(e.y,e.x<0. ? min(-.00001,e.x) : max(.00001,e.x));
        float rib=abs(2.*fract(sector)-1.);
        vec2 q=e*vec2(2.58,3.14)*(1.18-.37*latitude);
        float a=pigment(q*.73);
        float b=pigment(q*1.69+vec2(a,-a));
        float c=pigment(q*4.73+vec2(b,-a));
        float dry=pigment(vec2(q.x+.46*q.y,q.y-.51*q.x)*vec2(13.,29.)+c);
        float plaster=pigment(p*6.92+dry);
        float tooth=.25*b+.61*c+.67*dry+.83*plaster;
        float x=clamp(rib+.026*tooth,0.,1.);
        float t=latitude+.004*tooth;

        vec3 umber=vec3(.088,.037,.021);
        vec3 bole=vec3(.26,.076,.041);
        vec3 ochre=vec3(.41,.234,.101);
        vec3 lime=mix(vec3(.48,.336,.191),vec3(.98,.824,.559),.49+.73*b+.29*dry);
        vec3 blue=mix(vec3(.044,.121,.209),vec3(.24,.428,.523),.49+.67*a+.33*c);
        float wash=smoothstep(-.12,.31,.64*a+.61*b+.36*c+.165*dry);
        vec3 paint=mix(blue,lime,.028+.753*wash);

        if(t<.276) {
          // A fluted palmette springs from each rib. The scalloped
          // frieze follows the bronze swag above it.
          float swag=.281-.145*cos(1.5707963*x);
          float dx=2.38*(1.-x),dy=8.54*(t-.072);
          float flute=cos(24.*dx*inversesqrt(.012+dx*dx+dy*dy));
          float arch=t-swag;
          float leaf=.23+.691*smoothstep(-.74,.95,flute)+.22*dry;
          vec3 fan=mix(ochre,lime,leaf);
          float tip=.092+(.104+.031*flute)*sqr(x);
          fan=mix(bole,fan,smoothstep(.034,.072,t)*(.46+.51*smoothstep(-.01,.016,t-tip)));
          fan=mix(fan,lime,.7*(1.-smoothstep(.002,.009,abs(t-tip))));
          float u=sqr(2.37*x),v=sqr(8.7*(t-.228));
          float r=sqrt(u+v);
          vec3 rose=mix(bole,umber,.56-.36*c);
          // Double the angle successively for the sixteen painted rays.
          float four=2.*sqr((u-v)/max(.001,u+v))-1.;
          float petal=sqr(sqr(2.*four*four-1.));
          rose=mix(rose,ochre,.78*(1.-smoothstep(.25,.33,r-.242*petal)));
          rose=mix(rose,lime,.61*(1.-smoothstep(.017,.062,abs(r-.225))));
          rose=mix(rose,ochre,.56*(1.-smoothstep(.002,.015,abs(arch-.024))));
          fan=mix(fan,rose,smoothstep(-.014,.008,arch));
          fan=mix(fan,lime,.83*(1.-smoothstep(.002,.018,abs(arch+.013))));
          fan=mix(fan,umber,.55*(1.-smoothstep(.004,.019,abs(arch))));
          float pearls=sqr(89.*(t-.046))+sqr(2.9*abs(fract(8.*x)-.5));
          fan=mix(fan,lime,.65*(1.-smoothstep(.16,1.,pearls)));
          paint=mix(paint,fan,.817);
        } else if(t>.691) {
          // Overlapping, fluted leaves radiating out from the boss.
          float r=(1.-t)*3.28;
          float shell=.414+.388*x+.027*cos(19.*x);
          float tip=.385+.446*(1.-x*x)-.094*abs(sin(9.*x));
          float vein=abs(x-.066*(1.-r));
          vec3 sun=mix(blue,umber,.246+.23*b);
          sun=mix(sun,bole,1.-smoothstep(shell-.014,shell+.006,r));
          sun=mix(sun,ochre,.815*(1.-smoothstep(.008,.041,abs(r-shell))));
          vec3 ray=mix(ochre,lime,.28+.35*cos(16.*vein)+.29*(r-.4)+.31*dry);
          ray=mix(ray,umber,.623*smoothstep(.24,.57,x));
          sun=mix(sun,ray,1.-smoothstep(tip-.027,tip+.011,r));
          sun=mix(sun,lime,.776*(1.-smoothstep(.007,.031,abs(r-tip))));
          sun=mix(sun,umber,1.-smoothstep(.151,.367,r));
          float edge=min(abs(r-.903),abs(r-.327));
          sun=mix(sun,lime,.74*(1.-smoothstep(.007,.034,edge)));
          float beads=abs(r-.883)+.029*(1.-cos(12.56637*x));
          sun=mix(sun,lime,.81*(1.-smoothstep(.012,.034,beads)));
          paint=mix(paint,sun,.897);
        } else {
          // Twelve lunar phases echo the eclipsed moon on one lectern.
          float mx=(2.*fract(sector)-1.)*3.071+.056*tooth,my=(t-.512)*21.3;
          float disc=mx*mx+my*my;
          float phaseAngle=.52359878*(floor(sector)+.5);
          float terminator=cos(phaseAngle)*sqrt(max(0.,1.-disc))+sin(phaseAngle)*mx;
          vec3 white=mix(lime,vec3(.934,.824,.576),.59);
          vec3 moon=mix(mix(umber,blue,.72),white,smoothstep(-.093,.081,terminator+.114*tooth));
          moon=mix(moon,umber,.4*smoothstep(.55,1.,disc-.28*dry));
          float twice=(mx*mx-my*my)/max(.001,disc);
          float four=2.*twice*twice-1.;
          float eight=2.*four*four-1.;
          float rays=sqr(eight)*(.828+.175*eight);
          paint=mix(paint,ochre,.71*(1.-smoothstep(1.453,1.822,disc-1.95*sqr(rays))));
          paint=mix(paint,lime,.93*(1.-smoothstep(.045,.231,abs(disc-1.32))));
          paint=mix(paint,moon,.886*(1.-smoothstep(.931,1.037,disc)));
          // Twin laurel sprays, alternating leaves.
          float ux=x*1.406,uy=(t-.485)*5.73;
          float radius=sqrt(ux*ux+uy*uy);
          float arc=atan(uy,ux+.003);
          float side=(radius-1.)*3.84;
          float gap=abs(side);
          float phase=fract(3.19*arc-.727*gap+.43*step(0.,side))-.5;
          float turn=.32*(1.-sqr(2.*gap-1.));
          float blade=1.-smoothstep(-.049,.073,abs(phase)-turn);
          float midrib=1.-smoothstep(.021,.148,gap);
          vec3 trim=mix(umber,lime,.6+.23*dry-.451*smoothstep(.92,.994,x));
          paint=mix(paint,trim,.9*smoothstep(1.12,1.29,radius));
          paint=mix(paint,ochre,.89*(1.-smoothstep(.009,.043,abs(radius-1.272))));
          paint=mix(paint,umber,.54*(1.-smoothstep(.65,1.256,gap)));
          vec3 leaf=mix(ochre,lime,.13+.817*smoothstep(-.067,.115,phase)+.21*dry);
          float tips=(1.-smoothstep(.963,1.33,arc))*smoothstep(.289,.312,t);
          paint=mix(paint,leaf,tips*max(midrib,blade)*.967);
        }
        float frame=min(abs(t-.276),abs(t-.691));
        paint=mix(paint,ochre,1.-smoothstep(.006,.017,frame));
        float shadow=1.-smoothstep(0.,.036,frame)
          +.71*smoothstep(.871,.988,rib)*(1.-smoothstep(.653,.711,t));
        return paint*(1.+.218*tooth-.26*shadow);
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 D=vDetail,P=vRoomPoint;
      vec3 E=normalize(vToEye);
      vec3 dx=dFdx(P),dy=dFdy(P);
      vec3 N=normalize(cross(dx,dy));
      vec3 reflected=reflect(-E,N);
      float dist=length(vToEye);
      float pitch=max(length(dx),length(dy));
      float sheen=pow(max(0.,1.-abs(dot(N,E))),3.);
      vec2 plane=abs(N.y)>.65 ? D.xz : vec2(D.x+D.z,D.y);
      float closeUp=1.-smoothstep(.003,.035,pitch);
      float fibre=grain(floor(plane*351.))*closeUp;
      float hotspot=pow(max(0.,dot(reflected,normalize(vec3(-P.x,13.-P.y,1.7-P.z)))),16.);
      float wall=pow(abs(reflected.x),12.);
      vec3 light=vec3(1.,.72,.42);
      float f=vFinish;
      float wing=abs(P.x);
      float key=pow(max(0.,dot(reflected,normalize(vec3(2.65,7.,-9.)-P))),31.);
      if(f>.5 && f<1.5) {
        vec2 p=plane*vec2(1.2,3.5);
        float patina=pigment(p);
        float band=sin(plane.x*7.+plane.y*5.+patina*4.+pigment(p*3.)*.82);
        outgoingLight*=1.+.23*patina+.04*band+.17*fibre;
        outgoingLight+=light*(.06*hotspot+.032*sheen);
      } else if((f>1.5 && f<2.5)||(f>5.5 && f<6.5)) {
        vec2 p=plane;
        if(f>5.5) {
          p=P.zx;
          vec2 board=vec2(p.x*7.5,0.);
          board.y=(p.y+grain(vec2(floor(board.x),8.))*4.)*.47;
          vec2 distanceToEdge=(.5-abs(fract(board)-.5))*vec2(.1333,2.128);
          float w=max(.00046,pitch*.62);
          float seam=min(distanceToEdge.x,distanceToEdge.y);
          float gap=(1.-smoothstep(.0013-w,.0013+w,seam))*min(1.,.003/w);
          float bevel=1.-smoothstep(.0015,.004+w,seam);
          float pin=length(distanceToEdge-vec2(.024,.021));
          outgoingLight*=1.+.24*grain(floor(board))-.67*gap
            +.135*bevel*closeUp-.28*(1.-smoothstep(.002,.004+w,pin))*closeUp;
          p.x+=floor(board.x)*22.;
        }
        float vein=p.x+pigment(p*vec2(5.,1.))*.018;
        float lines=pigment(vec2(vein*44.,p.y*.85));
        outgoingLight*=1.+.36*lines+.29*pigment(vec2(vein*215.,p.y*2.5))*closeUp+.21*fibre;
        outgoingLight+=light*(.038*hotspot+.03*sheen);
      } else if(f>2.5 && f<3.5) {
        // A warm bole under rubbed leaf. A dark brown oxide collects
        // in the matte areas, leaving a few sharp gilded arrises.
        float age=pigment(plane*5.)+.41*pigment(plane*32.)+.36*fibre;
        float polished=smoothstep(-.36,.26,age+.27*sheen);
        float ridge=clamp(.156+.84*reflected.y+.23*sheen,.01,1.);
        float carving=smoothstep(-.27,.25,N.y+.13*N.x+.17*age);
        float env=pow(.5+.499*cos(13.*reflected.y+.63*sin(reflected.x*15.)),5.);
        float glint=pow(max(0.,1.-abs(reflected.y-.47)*2.35),13.);
        float lustre=(.19+.51*polished+.42*sheen);
        vec3 gold=mix(outgoingLight,vec3(1.,.51,.135)*outgoingLight.r,.37);
        vec3 patina=vec3(.102,.069,.042);
        outgoingLight=gold*mix(patina,vec3(.47,.385,.293),ridge)*(.74+.5*age)*(.64+.66*carving)
          +vec3(1.,.611,.256)*lustre*(.005+.047*env+.38*glint+.34*hotspot*hotspot+.281*key+.023*wall);
      } else if(f>7.5 && f<8.5) {
        outgoingLight*=mural(vec2(P.x,P.z+P.y*.63));
      } else if(f>10.5) {
        // Small faceted glass drops pick up different rows of the lamps.
        float axis=reflected.x*reflected.z;
        float fire=pow(.5+.499*cos(21.*axis+11.*reflected.y),4.);
        vec3 spectral=mix(vec3(.42,.31,.26),vec3(.45,.53,.65),.5+.5*sin(37.*axis));
        outgoingLight=outgoingLight*(.37+.59*sheen)+spectral*fire*2.19
          +vec3(1.,.84,.62)*(.137+.62*pow(wall,.5)+.76*hotspot);
      } else if(f>4.5 && f<5.5) {
        outgoingLight*=1.+.23*fibre+.14*pigment(plane*118.);
        outgoingLight+=light*(.13*hotspot+.065*sheen);
      } else if(f>3.5) {
        outgoingLight*=1.+.26*fibre;
        if(f>6.5 && f<7.5) {
          vec2 st=vec2(plane.x+plane.y,plane.y-plane.x)*15.;
          float lace=smoothstep(.40,.92,cos(st.x)*cos(st.y));
          outgoingLight*=.90+.29*lace;
        }
        if(f>8.5 && f<9.5) {
          // The pile absorbs the stage light. Model the variations in
          // the dye in cloth space, without a moving specular lobe.
          vec2 nap=P.xy*vec2(2.58,4.36);
          float dye=pigment(nap)+.42*pigment(nap*4.)+.18*pigment(nap*11.);
          outgoingLight*=1.+.21*dye+.105*pigment(nap*21.)*closeUp;
        } else if(f>9.5) {
          outgoingLight*=1.+.13*pigment(P.xz*vec2(44.,29.))*closeUp+.105*pigment(P.xz*4.);
        } else {
          outgoingLight*=1.+.111*sheen;
          // On upholstery a soft nap catches the high light from the dome.
          if(f<4.5)outgoingLight+=vec3(.016,.004,.003)*sheen;
        }
      }
      if(f>.5 && f<10.5) {
        if(f>8.5 && f<9.5) {
          float fade=.25+.24*pigment(plane*.57)+.19*pigment(plane*5.);
          outgoingLight=mix(outgoingLight,vec3(.42,.116,.064)*outgoingLight.r,clamp(fade,0.,.48));
        }
        // Richer shadows at the edges of the house, with a warmer pool
        // at the reading desks and a painted plaster dome high overhead.
        float grey=dot(outgoingLight,vec3(.25,.66,.09));
        outgoingLight=mix(outgoingLight,vec3(grey),f<3.5?.033:.12);
        if(f>6.5 && f<7.5 && P.z < -16. && P.y>5.) {
          float underArch=1.-.69*smoothstep(7.6,11.5,P.y);
          outgoingLight*=underArch;
        }
        vec3 wash=roomLight(P,f);
        if(P.z< -11.5 && wing<9.66 && P.y<6.){
          float deck=(1.-smoothstep(-15.2,-11.5,P.z))*(1.-smoothstep(7.82,9.66,wing));
          float open=smoothstep(.023,.61,curtainLift)*(1.-smoothstep(2.,6.,P.y));
          wash=mix(wash,stageLight(P),deck*open);
        }
        outgoingLight*=wash;
        if(f>2.5 && f<3.5)outgoingLight*=1.02+.08*cos(P.x*1.12+P.y*.3);
        // A single eclipse patterned on the opposing lectern seals.
        // The gobo falls on the pleats of the upstage cloth only.
        if(f>8.5 && f<9.5 && P.z < -24.72) {
          // Keep the eclipse above the moderator from either seated view.
          vec2 seal=(P.xy-vec2(1.62,-.32))*2.66;
          float r=length(seal);
          float penumbra=exp(-.17*r*r);
          float foldLight=.14+3.05*sqrt(max(.0,outgoingLight.r));
          outgoingLight=mix(outgoingLight,foldLight*vec3(.004,.026,.038),.77*penumbra);
          if(r<1.42) {
            float w=clamp(pitch*.89,.004,.09);
            float a=atan(seal.y,seal.x);
            float ring=1.-smoothstep(.0,.011+w,abs(r-.73));
            float orbit=1.-smoothstep(.0,.008+w,abs(r-1.157));
            float rays=pow(.5+.5*cos(a*72.),8.);
            float spoke=pow(.5+.5*cos(a*12.),8.);
            float crown=smoothstep(.758,.785,r)*(1.-smoothstep(1.02,1.03+w,r-.105*spoke))*rays;
            float star=smoothstep(1.02,1.12,r)*(1.-smoothstep(1.16,1.41,r))*pow(spoke,6.);
            float disc=1.-smoothstep(.603-w,.61+w,r);
            float shadow=smoothstep(.56-w,.58+w,length(seal-vec2(.232,.091)));
            float halo=.025*exp(-sqr((r-.64)/.17))+.026*disc;
            float pattern=(.32*ring+.19*orbit+.36*crown+.4*star)*min(1.,.016/w);
            outgoingLight+=vec3(.92,.52,.164)*foldLight*(halo+pattern+.37*disc*shadow);
          }
        }
        outgoingLight+=vec3(.0011,.0007,.0017);
      } else outgoingLight*=roomLight(P,f);
      if(f>5.5 && f<6.5){
        // Soft-edged shadows on the maple. Work in the desk's actual
        // local axes so the base touches the dark core on all sides.
        vec2 p=vec2(wing-2.06,P.z+17.23);
        vec2 q=mat2(.952334,-.305059,.305059,.952334)*p;
        vec2 edge=abs(q)-vec2(.412,.272);
        float gap=length(max(edge,vec2(0.)));
        float contact=exp(-gap*24.);
        float pool=exp(-sqr((q.x+.04)/.59)-sqr((q.y+.21)/.54));
        vec2 behind=abs(q+vec2(.047,.127))-vec2(.411,.266);
        float blur=exp(-sqr(length(max(behind,vec2(0.)))/.124));
        // The cloth gathers towards the wings. Its contact shadow lifts
        // first, leaving a soft pool behind the hanging tails.
        float lift=smoothstep(0.,1.,curtainLift);
        float gather=max(0.,7.16*lift-wing);
        float edgeV=P.z+16.46-.075+.043*cos(P.x*9.4+.97*sin(P.x*2.9));
        float track=exp(-sqr(gather/.66)-sqr(max(0.,wing-8.6)/.43));
        float hem=exp(-sqr(edgeV/.16))*(1.-smoothstep(.0,.21,curtainLift));
        float veil=exp(-sqr((edgeV+.12)/.49))*(1.-.72*lift);
        float drapeShadow=1.-track*(.59*veil+.56*hem);
        float bleed=exp(-sqr((wing-8.22)/1.55)-sqr((P.z+18.61)/.75));
        float post=exp(-sqr((wing-9.02)/.503)-sqr((P.z+17.13)/.532));
        outgoingLight*=max(.024,drapeShadow*(1.-.93*contact)*(1.-.56*blur)*(1.-.48*pool)*(1.-.93*bleed)*(1.-.97*post));
      }
      // Very slight scattering through the high volume, preserving black
      // in the nearby mouldings and fine contact details at the desk.
      if(P.z< -14. && wing<10. && P.y<12.){
        float fly=(1.-smoothstep(-18.,-14.,P.z))*(1.-smoothstep(7.5,10.,wing));
        outgoingLight+=fly*smoothstep(.16,.72,curtainLift)*crossedKeys(P,E,dist);
      }
      outgoingLight=mix(outgoingLight,vec3(.152,.116,.109),.018*smoothstep(8.,48.,dist));
      #include <opaque_fragment>
    `);
  };
  return material;
}
