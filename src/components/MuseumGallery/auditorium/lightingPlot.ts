// Local metres, linear RGB. Sample the fixtures by location rather than
// iterating over lamps, seats or speakers. All three keys share the same
// marks as the live performers, including a moderator in the stalls.
export const lightingPlot=`
  uniform float houseDim;
  uniform vec3 stageFocus, leftMark, rightMark, chairMark;

  float pool(vec2 p, vec3 mark, float key) {
    vec2 d=(p-mark.xy-vec2(0.,.29))*vec2(.74,.605);
    float r=dot(d,d);
    float beam=.67*(1.-smoothstep(.33,1.49,r))+.33*exp(-.49*r);
    return mark.z*(.53+.57*key)*beam;
  }

  // A trace of haze catches the three beams. Work in the plane sheared
  // along each beam, where its centreline is a point. One projection
  // finds the nearest approach on the visible eye ray, with no marching.
  float shaft(vec3 p, vec3 eye, float range, vec3 mark, vec2 slope, float key) {
    vec2 d=mark.xy-p.xz+slope*(p.y+3.45);
    vec2 ray=eye.xz-slope*eye.y;
    float t=clamp(dot(d,ray)/max(dot(ray,ray),.001),0.,range);
    float h=p.y+3.45+t*eye.y;
    vec2 r=(d-ray*t)/max(.16,1.13-.073*h);
    float fade=smoothstep(.0,.87,h)*(1.-smoothstep(5.6,10.74,h));
    return mark.z*(.32+.68*key)*fade*exp(-dot(r,r));
  }

  vec3 crossedKeys(vec3 p, vec3 eye, float range) {
    float a=shaft(p,eye,range,leftMark,vec2(.39,.51),stageFocus.x);
    float b=shaft(p,eye,range,rightMark,vec2(-.39,.51),stageFocus.y);
    float c=shaft(p,eye,range,chairMark,vec2(.19,.61),stageFocus.z);
    return vec3(.018,.013,.008)*(a+b)+vec3(.013,.014,.017)*c;
  }

  // Each bank edge has a shielded strip. Reconstruct only its nearest
  // row, allowing for the curved rake and both cross aisles in floor.ts.
  float footlights(float x,float z) {
    float strip=x<3.58?1.08:x<6.74?6.08:x<9.57?7.40:11.74;
    float v=z+9.692+36.-sqrt(1296.-strip*strip);
    float offset=v<8.43?0.:v<17.88?1.12:2.24;
    float row=clamp(floor((v-offset)/.926+.5),strip>10.?3.:0.,27.);
    float along=v-offset-.926*row;
    return exp(-sqr((x-strip)/.38)-sqr(along/.236));
  }

  vec3 roomLight(vec3 p, float f) {
    float x=abs(p.x);
    if(f<.5) {
      // Shielded step lights, reading lamps and the gilded way out stay
      // lit. The opal bulbs above the house glow amber as they dim.
      float high=smoothstep(6.,12.,p.y);
      float side=smoothstep(9.,12.,x)*(1.-smoothstep(14.5,19.,p.z));
      return mix(vec3(1.09,1.,.93),vec3(.75,.47,.23),houseDim*side)
        *mix(vec3(1.),vec3(.24,.17,.13),houseDim*high);
    }
    if(f>10.5)return mix(vec3(1.),vec3(.099,.084,.096),houseDim);
    if(f>7.5 && f<8.5)return mix(vec3(.65,.59,.56),vec3(.062,.072,.109),houseDim);

    float axis=exp(-sqr(x/7.));
    float trim=exp(-sqr((p.y-14.75)/1.3));
    float side=exp(-sqr((x-10.65)/2.34));
    float arch=exp(-sqr((p.z+17.23)/2.41)-sqr((p.y-7.86)/5.57));
    float wash=.308+.197*axis+.062*cos(.43*p.z)+.69*trim+.44*arch
      +.31*side*(.5+.48*cos(p.z*1.309));
    // Retain a warm path under the balconies and around the rear stair.
    float rear=smoothstep(15.,21.,p.z);
    vec3 colour=wash*mix(vec3(1.08,.955,.854),vec3(.142,.174,.289),houseDim);
    colour+=vec3(.24,.164,.086)*(side+1.14*arch+.82*trim+1.95*rear)*houseDim;

    // The two lights in each bay flank a cartouche. The soffit and
    // the sconce below it share the pier spacing, but follow different
    // slopes. Restrict the glow to the inside of the loges.
    if(x>9.) {
      float bay=abs(mod(p.z+2.4,4.8)-2.4);
      float rake=clamp((p.z+10.1)/28.55,0.,1.);
      float sconce=p.y+4.5*(1.-rake*(.5+.5*rake))-2.49;
      float shade=exp(-sqr((bay-.955)/.63)-sqr(sconce/1.18)-sqr((x-13.57)/1.23));
      float tier=p.y-2.22-.102*p.z;
      float down=exp(-sqr((bay-.764)/.826)-sqr((x-11.7)/1.21)-sqr(min(abs(tier),abs(tier-4.65))/1.73));
      colour+=vec3(1.,.71,.388)*(1.-houseDim*.61)*(.94*shade+1.31*down)*smoothstep(9.,10.,x);
    }
    if(f>9.5 && p.y<.08){
      float aisle=exp(-sqr(x/.93))+.64*exp(-sqr((x-6.74)/.69));
      colour+=vec3(1.,.68,.328)*(.25*aisle+1.19*footlights(x,p.z));
    }
    return colour;
  }

  vec3 stageLight(vec3 p) {
    float x=abs(p.x);
    float h=p.y+3.45;
    // Cool sidelight across the deck, a small pool under each brass
    // reading light and a mobile, soft-edged key for each walking mark.
    vec3 colour=vec3(.176,.209,.337);
    if(h<2.5 && p.z> -23.) {
      float a=pool(p.xz,leftMark,stageFocus.x), b=pool(p.xz,rightMark,stageFocus.y);
      float c=pool(p.xz,chairMark,stageFocus.z);
      float gain=max(a,max(b,c))+.13*(a+b+c);
      vec2 d=vec2(x-2.06,p.z+17.23);
      float lamp=exp(-dot(d,d)*1.42);
      float brass=lamp*(.26+.57*exp(-sqr((h-1.11)/.274)));
      float spill=smoothstep(-23.,-21.5,p.z)*(1.-smoothstep(1.55,2.5,h));
      colour+=spill*(vec3(1.16,.98,.774)*gain+vec3(.97,.651,.301)*brass);
    }
    float drape=exp(-sqr((x-7.46)/1.1)-sqr((p.z+18.49)/1.37));
    colour+=vec3(.56,.297,.196)*drape;
    if(p.z< -23.65) {
      // Groundrow at the foot of the rear velvet. Overlapping amber
      // fans widen up the folds on either side of a cooler centre.
      float strip=abs(x-3.17)-1.82;
      float fan=exp(-sqr(strip/(.39+.196*h)))/(1.+.16*h*h);
      float blue=exp(-sqr((p.x-1.33)/2.89)-sqr((h-3.21)/4.2));
      colour+=(1.-smoothstep(-24.67,-23.65,p.z))*(vec3(1.46,.52,.27)*fan+blue*vec3(.044,.375,1.16));
    }
    return colour;
  }
`;
