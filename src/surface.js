import * as T from 'three'
import { windowFor } from './plan.js'
import { ceilingHeight, lightPoints } from './shell.js'

// Все поверхности используют одну программу. Номера дают доступ к слоям материала в шейдере.
export const finish = {
  plain: 0,
  wood: 1,
  fabric: 2,
  slab: 3,
  plank: 4,
  metal: 5,
  glass: 6,
  light: 7,
  wall: 8,
  taupe: 9,
  stone: 10,
  outside: 11,
  brass: 12,
  thin: 13,
  mirror: 14,
  concrete: 15,
  sign: 16,
  mat: 17,
  rug: 18,
  sheer: 19,
  drape: 20,
  throw: 21,
  leaf: 22,
  fruit: 23,
}
function noise() {
  let seed = 111
  const array = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < array.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    array[i] = seed >>> 24
  }
  const t = new T.DataTexture(array, 256, 256, T.RGBAFormat)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}
const vertexShader = `
 attribute vec3 pigment;
 attribute vec2 lightUV;
 attribute vec3 props;
 varying vec3 pos,N,col,info,texPos,texNormal;
 varying vec2 lightingCoord;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   pos=p.xyz*.001;
   N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
   texPos=position*.001; texNormal=normal;
   lightingCoord=lightUV;
   col=pigment; info=props;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`
const fragmentShader = `
 varying vec3 pos,N,col,info,texPos,texNormal;
 varying vec2 lightingCoord;
 uniform sampler2D grain,bakedMap,skyMap;
 uniform vec3 lamps[40];
 uniform vec2 lampIndex[8];
 uniform vec4 windows[8];
 uniform float openness[8],paneHalfHeight[8];
 uniform float lights[24],day,plan;
 uniform vec4 accents[24];
 uniform vec2 accentIndex[8];
 uniform sampler2D walnutMap,walnutNRMap,oakMap,oakNRMap,marbleMap,marbleNRMap;
 uniform sampler2D woolMap,woolNRMap,floorMap,floorNRMap,plasterMap,plasterNRMap;
 uniform mat4 sunMatrix;
 uniform sampler2D shadows;
 // Плоскость текстуры движется вместе с дверцей. Производные задают её касательные.
 vec3 bump(vec3 normal,vec2 uv,vec2 delta,vec3 dx,vec3 dy){
   vec3 a=cross(dy,normal),b=cross(normal,dx);
   vec2 s=dFdx(uv),t=dFdy(uv);
   vec3 u=a*s.x+b*t.x, w=a*s.y+b*t.y;
   float strength=inversesqrt(max(max(dot(u,u),dot(w,w)),1.e-16));
   return normalize(normal+strength*(delta.x*u+delta.y*w));
 }
 float direct(vec3 p){
   vec3 q=(sunMatrix*vec4(p*1000.,1.)).xyz*.5+.5;
   float sum=0.;
   for(int j=0;j<9;j++){
     float a=float(j)*2.39996;
     vec2 offset=.00095*sqrt(float(j))*vec2(cos(a),sin(a));
     sum+=step(q.z-.00073,texture2D(shadows,q.xy+offset).r);
   }
   return sum/9.;
 }
 float n(vec2 p){return texture2D(grain,(p+.5)/256.).r-.5;}
 float grid(vec2 p,vec2 size,float joint){
    vec2 d=abs(fract(p/size+.5)-.5)*size;
    vec2 dd=smoothstep(vec2(0.),fwidth(p)+joint,d);
    return 1.-min(dd.x,dd.y);
 }
 float spot(vec3 p,vec3 norm){
    float r=length(p);
    return (.23+.77*max(dot(p/max(r,.001),norm),0.))/(.55+r*r*.56);
 }
 // Блик от реального проёма на глянцевом камне, дереве и металле.
 float windowHighlight(vec3 r,vec4 pane,float halfHeight,float scatter){
    if(r.z<.04 || pane.w==0.)return 0.;
    vec2 hit=pos.xy+r.xy*(pane.z-pos.z)/r.z;
    vec2 edge=abs(hit-vec2(pane.x,pane.y))-vec2(pane.w,halfHeight);
    float margin=scatter*(1.+abs(pane.z-pos.z));
    float rect=1.-smoothstep(-margin,margin,max(edge.x,edge.y));
    return rect*smoothstep(.04,.31,r.z);
 }
 vec3 outside(vec3 ray){
   vec2 st=vec2(.52+atan(ray.x,ray.z)*.315,.42+ray.y*1.14);
   vec3 landscape=texture2D(skyMap,clamp(st,vec2(.004),vec2(.996))).rgb;
   vec3 sky=mix(vec3(.94,.955,.98),vec3(.69,.793,.94),smoothstep(.42,1.3,st.y));
   float haze=smoothstep(.18,.86,st.y);
   vec3 photo=mix(landscape*1.19+vec3(.172,.159,.148),sky,haze);
   return mix(landscape*vec3(.20,.274,.36)+vec3(.045,.054,.096),photo,day);
 }
 void main(){
   int kind=int(info.x+.5),i=int(info.y+.5);
   vec3 norm=normalize(N),v=normalize(cameraPosition*.001-pos);
   vec3 axis=abs(norm);
   vec3 ta=abs(texNormal);
   vec2 p=ta.y>.7 ? texPos.xz:vec2(ta.x>.7?texPos.z:texPos.x,texPos.y);
   vec3 base=col;
   float on=lights[i];
   float spec=.016;
   float rough=n(p*650.);
   vec2 uv=p;
   float ao=1.;
   vec3 dx=dFdx(pos),dy=dFdy(pos);
   vec3 nr=vec3(.5,.5,.75);
   float relief=0.;
   if(kind==1||kind==4){
      if(kind==4){
        uv=p/4.42;
        base*=mix(1.,texture2D(floorMap,uv).r/.458,.78);
        nr=texture2D(floorNRMap,uv).rgb;
        relief=.84;
      }else if(base.r<.69){
        uv=p.yx/vec2(2.46,1.32);
        base*=mix(1.,texture2D(walnutMap,uv).r/.435,1.28);
        nr=texture2D(walnutNRMap,uv).rgb;
        relief=.48;
      }else{
        uv=p.yx/vec2(2.32,1.58);
        base*=mix(1.,texture2D(oakMap,uv).r/.81,1.29);
        nr=texture2D(oakNRMap,uv).rgb;
        relief=.63;
      }
      spec=kind==4?.128:.068;
   }else if(kind==2||kind==17||kind==18||kind==20||kind==21){
      uv=p/(kind==18?.79:.54);
      nr=texture2D(woolNRMap,uv).rgb;
      relief=kind==21?.56:.35;
      if(kind==21){
         base*=.98+.058*cos(p.y*636.)+.08*n(p*132.);
      }
      base*=mix(1.,texture2D(woolMap,uv).r/.462,.74);
      if(kind==17)base*=.9+.08*cos(p.x*650.);
      if(kind==18){
        float stain=n(p*2.7)+.7*n(p*8.)+.42*n(p*33.)+.36*n(p*80.);
        if(i==6)base*=.94+.08*stain;
        else{
          float bands=n(p*vec2(.6,2.1))+.58*stain;
          base=mix(base,vec3(.237,.18,.2),smoothstep(-.19,.47,bands));
          base=mix(base,vec3(.75,.49,.31),smoothstep(.18,.52,-bands+.75*stain));
        }
        base*=1.+.21*rough;
      }
   }else if(kind==8||kind==15){
      uv=p/1.53;
      nr=texture2D(plasterNRMap,uv).rgb;
      relief=kind==8?.18:.4;
      base*=mix(1.,texture2D(plasterMap,uv).r/.644,kind==8?.235:1.28);
      if(kind==15)base*=1.-.31*grid(p+vec2(.5,.0),vec2(.8,.6),.0015);
   }else if(kind==3||kind==9||kind==10||kind==13){
      uv=p/2.1;
      nr=texture2D(marbleNRMap,uv).rgb;
      relief=.083;
      base*=mix(1.,texture2D(marbleMap,uv).r/.548,kind==10?.48:.29);
      if(kind==10&&base.r<.29&&pos.y<.46){
         float vein=texture2D(marbleMap,p/1.2).r;
         base+=vec3(.51,.46,.39)*(1.-smoothstep(.20,.33,vein));
      }
      if(kind==3)base*=1.-.28*grid(p+vec2(.33,.5),vec2(.6,1.2),.0014);
      if(kind==9||kind==13){
        vec2 tile=vec2(.075,.6);
        base*=1.+.18*n(floor(p/tile))-.26*grid(p,tile,.0015);
      }
      spec=kind==10?.155:.072;
   }else if(kind==22){
      base*=.86+.58*n(p*14.)+.23*n(p*145.);
      spec=.084;
   }else if(kind==23){
      base*=.97+.16*n(p*510.)+.08*n(p*44.);
      spec=.09;
   }else if(kind==5||kind==12||kind==14){
     vec3 r=reflect(-v,norm);
     float band=smoothstep(-.16,.19,r.y)*.33+.13*sin(3.*r.x+1.6*r.z);
     base*=.67+band+.05*rough;
     spec=.37;
     if(kind==14){
       base=mix(vec3(.34,.32,.28),vec3(.92,.9,.82),.5+.4*r.y+.06*band);
       base+=.14*smoothstep(.15,.16,r.x)*step(r.x,.5);
     }
   }else if(kind==11){
      gl_FragColor=vec4(outside(-v),1.);return;
   }else{base*=1.+.034*rough;}
   if(relief>0.){
     norm=bump(norm,uv,(nr.rg-.5)*relief*2.,dx,dy);
     spec*=1.24-.59*nr.b;
   }
   vec3 visibility=lightingCoord.x>0.?texture2D(bakedMap,lightingCoord).rgb:vec3(.93,.93,.75);
   vec4 pane=windows[i];
   float skyDay=day*openness[i];
   vec3 toWindow=pane.xyz-pos;
   float skyDistance=length(toWindow);
   float facing=max(dot(norm,normalize(toWindow)),0.);
   float skyFactor=pane.w/(1.+skyDistance*.56);
   float sun=skyDay*(.044+min(.48,skyFactor)*(.40+visibility.b*(.62*facing+.09)));
   // Компенсация экспозиции при одновременном свете из окна и от светильников.
   float exposure=(i==7)?1.:1.-.134*on*skyDay-.05*on*skyDay*step(1.25,pane.w);

   vec3 r=reflect(-v,norm);
   float local=0.,highlight=0.;
   vec2 indexes=lampIndex[i];
   for(int j=int(indexes.x);j<int(indexes.y);j++){
     vec3 toLamp=lamps[j]-pos;
     float distance2=dot(toLamp,toLamp);
     vec3 l=normalize(toLamp);
     float beam=smoothstep(.28,.92,l.y);
     float ndl=max(0.,dot(norm,l));
     local+=(.07+ndl*beam*1.38)/(.51+distance2);
     highlight+=on*pow(max(dot(l,r),0.),mix(140.,18.,nr.b))/(.78+distance2*.24);
   }
   local=min(1.7,local);
   if(i==7)local=spot(vec3(2.49,2.61,.14)-pos,norm);
   if(i==7){
     sun=.045;
     local*=1.28;
     float x=abs(pos.x-2.49);
     float d=length(vec2(x-1.08,(pos.y-1.49)*.53));
     local+=.266/(.195+d*d*8.)*smoothstep(.2,.48,pos.z);
     float ray=abs(x-1.08)/(.04+abs(pos.y-1.49)*.44);
     local+=.60*(1.-smoothstep(.05,1.,ray))*smoothstep(.15,.47,pos.z)*smoothstep(.14,.28,abs(pos.y-1.49));
     ao*=.77+.23*smoothstep(.0,.13,abs(x-.56));
   }
   // Затенение от соседних поверхностей, отражённый свет пола и прохладный свет неба.
   ao*=.59+.41*visibility.r;
   float up=.035*norm.y+.025*norm.x-.018*norm.z;
   vec3 ambient=vec3(.118,.132,.178)+skyDay*vec3(.128,.133,.154);
   if(i==7)ambient=vec3(.25,.21,.18);
   vec3 lit=ambient+vec3(.88,.947,1.)*sun;
   lit+=on*(vec3(.259,.233,.223)+vec3(.438,.376,.321)*local*(.21+.79*visibility.g));
   if(i==7)lit+=vec3(.046,.036,.022)*local;
   // Кухню и гостиную объединяет открытый проход. Ближние лампы соседней
   // зоны дают рассеянный свет, пока дальняя часть помещения темнее.
   if(i==2||i==3){
      float influence=exp(-abs(pos.z-4.3)*.65);
      float neighbor=i==2?lights[3]:lights[2];
      lit+=(neighbor-on*.63)*influence*vec3(.18,.15,.123);
   }
   lit+=vec3(.074,.042,.018)*max(-norm.y,0.)*(on*.54+skyDay*.46);
   vec2 range=accentIndex[i];
   for(int j=int(range.x);j<int(range.y);j++){
     vec4 emitter=accents[j];
     vec3 delta=emitter.xyz-pos;
     float power=lights[int(emitter.w)];
     lit+=power*vec3(.451,.367,.284)*spot(delta,norm);
     highlight+=power*pow(max(dot(normalize(delta),r),0.),42.)/(1.+dot(delta,delta));
   }
   vec3 ray=normalize(vec3(.39,.66,1.));
   float sunDot=dot(norm,ray);
   if(sunDot>.01&&day>.01&&i!=7&&pos.z>2.&&plan<.5){
     float beam=direct(pos);
     lit+=vec3(.46,.395,.313)*day*beam*sunDot;
     spec*=1.+beam*.72;
   }
   lit*=1.+up*1.3;
   if(i==7)lit*=vec3(1.05,1.,.98);
   vec3 color=base*lit*ao*exposure;
   float fresnel=pow(1.-clamp(dot(norm,v),0.,1.),4.);
   float reflected=windowHighlight(r,pane,paneHalfHeight[i],.048+.134*nr.b);
   float rim=(.14+.66*fresnel)*skyDay;
   color+=spec*(vec3(1.,.823,.614)*highlight+vec3(.84,.9,1.)*rim*(.1+reflected*4.2));
   if(i==7&&(kind==5||kind==12)){
     float stripe=pow(abs(dot(r,normalize(vec3(.82,.11,.5)))),12.);
     color+=vec3(.22,.16,.09)*stripe+.041*abs(r.x);
   }
   if(kind==6)color+=skyDay*reflected*vec3(.22,.24,.28);
   if(kind==19){
     color=mix(base*lit,vec3(1.,.992,.978),.7*day)*(.92+.08*norm.x);
   }
   if(kind==20){
     color*=.81+.24*abs(norm.z)+.095*norm.x;
     color+=vec3(.16,.15,.14)*day*pow(1.-abs(norm.z),2.);
   }
   if(kind==21)color*=.93+.09*abs(norm.y);
   if(kind==22)color+=vec3(.055,.078,.018)*fresnel*skyDay;
   if(kind==7)color=mix(base*.23,base*1.4,lights[int(info.z+.5)]);
   if(kind==16)color=base*(.90+.18*norm.y+.14*cos(pos.y*22.+pos.x*4.)+.06*rough);
   if(kind==2)color+=base*.21*fresnel*lit;
   if(kind!=7&&kind!=16)color=max(vec3(0.),(color-.36)*1.062+.353);

   if(kind!=7&&kind!=16){vec3 peak=max(color-.76,vec3(0.)); color=min(vec3(.76),color)+peak/(1.+peak*4.);}
   if(plan>.5)color=mix(color,base*(.85+.17*norm.y),.56);
   float opacity=1.;
   if(kind==6)opacity=.235+.46*fresnel;
   if(kind==19)opacity=.37+.38*(1.-abs(norm.z))+.045*rough;
   gl_FragColor=vec4(color,opacity);
 }`
export function finishes() {
  const lamps = [],
    indexes = []
  for (const [i, row] of lightPoints.entries()) {
    const first = lamps.length
    for (const [x, z] of row)
      lamps.push(new T.Vector3(x * 0.001, (ceilingHeight(i, x) - 36) * 0.001, z * 0.001))
    indexes.push(new T.Vector2(first, lamps.length))
  }
  indexes.push(new T.Vector2(0, 0))
  while (lamps.length < 40) lamps.push(new T.Vector3())
  const paneHalfHeight = Array(8).fill(0)
  const windows = Array.from({ length: 8 }, (_, i) => {
    const g = windowFor(i)
    if (!g) return new T.Vector4(0, 1.5, 0, 0)
    const [x, z, w, y, h] = g
    paneHalfHeight[i] = h * 0.0005
    return new T.Vector4((x + w / 2) * 0.001, (y + h / 2) * 0.001, z * 0.001, w * 0.0005)
  })
  const uniforms = {
    lamps: { value: lamps },
    lampIndex: { value: indexes },
    windows: { value: windows },
    paneHalfHeight: { value: paneHalfHeight },
    openness: { value: Array(8).fill(1) },
    lights: { value: Array(24).fill(1) },
    accents: { value: Array.from({ length: 24 }, () => new T.Vector4()) },
    accentIndex: { value: Array.from({ length: 8 }, () => new T.Vector2()) },
    day: { value: 1 },
    plan: { value: 0 },
    grain: { value: noise() },
  }
  const make = (glass) =>
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      side: T.FrontSide,
      transparent: glass,
      depthWrite: !glass,
    })
  return { uniforms, opaque: make(false), glass: make(true) }
}
