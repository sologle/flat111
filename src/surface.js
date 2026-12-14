import * as T from 'three'
import { solids, walls, diners, pieces } from './plan.js'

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
function floorShadow() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')
  g.fillStyle = 'white'
  g.fillRect(0, 0, 1024, 1024)
  g.scale(1024 / 13000, 1024 / 13000)
  g.translate(500, 3000)
  for (const [a, b, x, z] of [
    ...walls,
    ...solids,
    [1910, 540, 3030, 830],
    [0, 8750, 3110, 8900],
    [4460, 8630, 6440, 8800],
    [8710, 6950, 10460, 7100],
  ]) {
    const lifted =
      [
        pieces.table,
        pieces.coffee,
        pieces.chair,
        pieces.desk,
        pieces.deskSeat,
        pieces.swing,
        pieces.seat,
        pieces.console,
      ].some((r) => r[0] === a && r[1] === b) || diners.some(([x, z]) => x - 235 === a && z - 226 === b)
    for (const [blur, amount] of lifted
      ? [[31, 0.16]]
      : [
          [22, 0.29],
          [5, 0.32],
        ]) {
      g.shadowColor = 'rgba(0,0,0,' + amount + ')'
      g.shadowBlur = blur
      g.shadowOffsetX = 0
      g.shadowOffsetY = -blur * 0.35
      g.fillStyle = lifted ? 'rgba(0,0,0,.026)' : '#bcbcbc'
      g.fillRect(a, b, x - a, z - b)
    }
  }
  const tex = new T.CanvasTexture(c)
  tex.flipY = false
  return tex
}

const vertexShader = `
 attribute vec3 pigment;
 attribute vec3 props;
 varying vec3 pos,N,col,info,texPos,texNormal;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   pos=p.xyz*.001;
   N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
   texPos=position*.001; texNormal=normal;
   col=pigment; info=props;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`
const fragmentShader = `
 varying vec3 pos,N,col,info,texPos,texNormal;
 uniform sampler2D grain,occlusion;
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
 float city(vec2 p){
   float b=floor(p.x);
   float h=.8+n(vec2(b,15.))*.9;
   return step(p.y,h)*(.7+n(vec2(b,2.))*.4-.32*step(.5,fract(p.x*7.))*step(.42,fract(p.y*18.)));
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
   }else if(kind==2||kind==17||kind==18){
      uv=p/(kind==18?.79:.54);
      nr=texture2D(woolNRMap,uv).rgb;
      relief=.32;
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
      base*=mix(1.,texture2D(marbleMap,uv).r/.548,kind==10?.40:.22);
      if(kind==3)base*=1.-.28*grid(p+vec2(.33,.5),vec2(.6,1.2),.0014);
      if(kind==9||kind==13){
        vec2 tile=vec2(.075,.6);
        base*=1.+.18*n(floor(p/tile))-.26*grid(p,tile,.0015);
      }
      spec=kind==10?.155:.072;
   }else if(kind==5||kind==12||kind==14){
     vec3 r=reflect(-v,norm);
     float band=sin(r.x*9.+r.z*5.+sin(r.y*4.));
     base*=.87+.28*band+.07*rough;
     spec=.46;
     if(kind==14){
       base=mix(vec3(.34,.32,.28),vec3(.92,.9,.82),.5+.4*r.y+.06*band);
       base+=.14*smoothstep(.15,.16,r.x)*step(r.x,.5);
     }
   }else if(kind==11){
      vec2 b=vec2((pos.x+v.x*-.6)*2.1,pos.y*.44-v.y*.6);
      float town=city(b)*.23+city(b*vec2(1.7,1.3)+vec2(4.,.1))*.14;
      vec3 sky=mix(vec3(1.,.98,.92),vec3(.58,.78,.92),smoothstep(.75,3.8,pos.y));
      gl_FragColor=vec4(mix(vec3(.10,.15,.23)+.1*town,sky-town,day),1.);return;
   }else{base*=1.+.034*rough;}
   if(relief>0.){
     norm=bump(norm,uv,(nr.rg-.5)*relief*2.,dx,dy);
     spec*=1.24-.59*nr.b;
   }
   vec3 lightPos[8];
   lightPos[0]=vec3(3.55,2.62,1.52);lightPos[1]=vec3(1.12,2.83,2.4);
   lightPos[2]=vec3(5.3,2.6,3.27);lightPos[3]=vec3(5.43,2.21,5.25);
   lightPos[4]=vec3(1.57,2.82,5.94);lightPos[5]=vec3(8.35,2.82,1.06);
   lightPos[6]=vec3(9.84,2.8,4.23);lightPos[7]=vec3(2.49,2.61,.14);
   float windowZ=i==6?6.86:8.55;
   float sun=day*(.052+.26*smoothstep(2.,windowZ,pos.z))*(.75+.27*max(norm.y-norm.z,0.));
   float local=spot(lightPos[i]-pos,norm);
   if(i==6)local+=.61*spot(vec3(10.98,1.6,5.94)-pos,norm);
   if(i==3)local+=.66*spot(vec3(6.6,2.7,7.23)-pos,norm);
   if(i==4)local+=.7*spot(vec3(2.,2.48,7.96)-pos,norm);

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
   if(pos.y<.021&&axis.y>.6)ao*=texture2D(occlusion,(pos.xz+vec2(.5,3.))/13.).r;
   else if(axis.y<.8)ao*=.7+.3*smoothstep(-.02,.37,pos.y);
   if(kind==8)ao*=1.-.15*smoothstep(2.42,2.94,pos.y);
   float up=.035*norm.y+.055*norm.x-.038*norm.z;
   vec3 ambient=vec3(.14,.16,.205)+day*vec3(.167,.172,.187);
   if(i==7)ambient=vec3(.25,.21,.18);
   vec3 lit=ambient+vec3(.86,.95,1.)*sun+on*(vec3(.295,.277,.261)+vec3(.55,.45,.36)*local);
   vec2 range=accentIndex[i];
   for(int j=int(range.x);j<int(range.y);j++){
     vec4 emitter=accents[j];
     lit+=lights[int(emitter.w)]*vec3(.42,.32,.218)*spot(emitter.xyz-pos,norm);
   }
   vec3 ray=normalize(vec3(.39,.66,1.));
   float sunDot=dot(norm,ray);
   if(sunDot>.01&&day>.01&&i!=7&&pos.z>2.&&plan<.5){
     float beam=direct(pos);
     lit+=vec3(.39,.34,.31)*day*beam*sunDot;
     spec*=1.+beam*.72;
   }
   lit*=1.+up*1.3;
   if(i==7)lit*=vec3(1.05,1.,.98);
   vec3 color=base*lit*ao;
   float fresnel=pow(1.-clamp(dot(norm,v),0.,1.),4.);
   vec3 h=normalize(v+normalize(lightPos[i]-pos));
   color+=spec*(vec3(1.,.88,.69)*pow(max(0.,dot(norm,h)),25.)*on+vec3(.76,.87,1.)*(.06+fresnel)*day);
   if(kind==7)color=mix(base*.23,base*1.4,lights[int(info.z+.5)]);
   if(kind==16)color=base*(.90+.18*norm.y+.14*cos(pos.y*22.+pos.x*4.)+.06*rough);
   if(kind==2)color+=base*.15*fresnel*lit;
   if(kind!=7&&kind!=16){vec3 peak=max(color-.76,vec3(0.)); color=min(vec3(.76),color)+peak/(1.+peak*4.);}
   if(plan>.5)color=mix(color,base*(.85+.17*norm.y),.56);
   gl_FragColor=vec4(color,kind==6?.28:1.);
 }`
export function finishes() {
  const uniforms = {
    lights: { value: Array(24).fill(1) },
    accents: { value: Array.from({ length: 24 }, () => new T.Vector4()) },
    accentIndex: { value: Array.from({ length: 8 }, () => new T.Vector2()) },
    day: { value: 1 },
    plan: { value: 0 },
    grain: { value: noise() },
    occlusion: { value: floorShadow() },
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
