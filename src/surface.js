import * as T from 'three'
import {solids,walls} from './plan.js'

// Все поверхности используют одну программу. Номера дают доступ к слоям материала в шейдере.
export const finish={plain:0,wood:1,fabric:2,slab:3,plank:4,metal:5,glass:6,light:7,wall:8,taupe:9,stone:10,outside:11,brass:12,thin:13,mirror:14,concrete:15,sign:16,mat:17}
function noise(){
 let seed=111
 const array=new Uint8Array(256*256*4)
 for(let i=0;i<array.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;array[i]=seed>>>24}
 const t=new T.DataTexture(array,256,256,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
function floorShadow(){
 const c=document.createElement('canvas')
 c.width=c.height=1024
 const g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,1024,1024)
 g.scale(1024/13000,1024/13000)
 g.translate(500,3000)
 for(const [a,b,x,z] of [...walls,...solids,[1910,540,3030,830],[0,8750,3110,8900],[4460,8630,6440,8800],[8710,6950,10460,7100]]){
   for(const [blur,amount] of [[22,.29],[5,.32]]){
    g.shadowColor='rgba(0,0,0,'+amount+')'
    g.shadowBlur=blur;g.shadowOffsetX=0;g.shadowOffsetY=-blur*.35
    g.fillStyle='#878787';g.fillRect(a,b,x-a,z-b)
   }
 }
 const tex=new T.CanvasTexture(c)
 tex.flipY=false
 return tex
}

const vertexShader=`
 attribute vec3 pigment;
 attribute vec3 props;
 varying vec3 pos,N,col,info;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   pos=p.xyz*.001;
   N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
   col=pigment; info=props;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`
const fragmentShader=`
 varying vec3 pos,N,col,info;
 uniform sampler2D grain,occlusion;
 uniform float lights[8],day,plan;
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
   vec2 p=axis.y>.7 ? pos.xz:vec2(axis.x>.7?pos.z:pos.x,pos.y);
   vec3 base=col;
   float on=lights[i];
   float spec=.016;
   float rough=n(p*650.);
   vec2 uv=p;
   float ao=1.;
   if(kind==1||kind==4){
      if(kind==4){
        uv=mat2(.707,.707,-.707,.707)*p;
        float strip=floor(uv.x/.16)+floor((uv.y-uv.x)/.32);
        vec2 block=vec2(uv.x,uv.y);
        float k=mod(floor((uv.x-uv.y)/.16),12.);
        if(k<6.){block=uv;block.y-=floor(uv.x/.16)*.16;}
        else{block=uv.yx;block.y-=floor(uv.y/.16)*.16+.16;}
        vec2 tag=floor(block/vec2(.16,.96));
        base*=1.+.14*n(tag)-.19*grid(block,vec2(.16,.96),.0008);
        uv=block+tag*.45;
      }
      float warp=uv.x+.012*n(uv*vec2(12.,2.))+.002*sin(uv.y*8.+uv.x*33.);
      float fibre=n(vec2(warp*550.,uv.y*7.));
      base*=1.+.21*fibre+.12*n(vec2(warp*78.,uv.y*3.))+.10*n(vec2(warp*1420.,uv.y*13.))+.056*rough;
      spec=.075;
   }else if(kind==2||kind==17){
      base*=1.+.19*rough+.11*n(p*155.)+.04*sin(p.x*735.)*sin(p.y*760.);
      if(kind==17)base*=.9+.08*cos(p.x*650.);
   }else if(kind==3||kind==9||kind==10||kind==13||kind==15){
      float a=n(p*5.)+.52*n(p*16.)+.2*n(p*46.)+.09*n(p*190.);
      base*=1.+.085*a+.06*rough;
      if(kind==10)base*=1.+.28*a+.17*n(p*105.)+.08*n(p*310.);
      if(kind==3||kind==10)base*=1.-.25*grid(p+vec2(.33,.5),vec2(.6,1.2),.0014);
      if(kind==15)base*=1.-.46*grid(p+vec2(.5,.0),vec2(.8,.6),.0025);
      if(kind==9||kind==13){
        vec2 tile=vec2(.075,.6);
        base*=1.+.18*n(floor(p/tile))-.26*grid(p,tile,.0015);
      }
      spec=kind==15?.025:.095;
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
   vec3 lightPos[8];
   lightPos[0]=vec3(3.55,2.62,1.52);lightPos[1]=vec3(1.12,2.83,2.4);
   lightPos[2]=vec3(5.3,2.6,3.27);lightPos[3]=vec3(5.43,2.21,5.25);
   lightPos[4]=vec3(1.57,2.82,5.94);lightPos[5]=vec3(8.35,2.82,1.06);
   lightPos[6]=vec3(9.84,2.8,4.23);lightPos[7]=vec3(2.49,2.61,.14);
   float windowZ=i==6?6.86:8.55;
   float sun=day*(.07+.57*smoothstep(2.,windowZ,pos.z))*(.75+.27*max(norm.y-norm.z,0.));
   float local=spot(lightPos[i]-pos,norm);
   if(i==6)local+=.61*spot(vec3(10.98,1.6,5.94)-pos,norm);
   if(i==3)local+=.66*spot(vec3(6.6,2.7,7.23)-pos,norm);
   if(i==4)local+=.7*spot(vec3(2.,2.48,7.96)-pos,norm);
   if(i==2)local+=.72*spot(vec3(5.5,1.5,2.56)-pos,norm);
   if(i==0)local+=.9*spot(vec3(3.83,1.94,1.04)-pos,norm);
   if(i==7){
     sun=.045;
     local*=1.28;
     float x=abs(pos.x-2.49);
     float d=length(vec2(x-1.08,(pos.y-1.49)*.53));
     local+=.34/(.11+d*d*5.)*smoothstep(.2,.48,pos.z);
     float ray=abs(x-1.08)/(.04+abs(pos.y-1.49)*.44);
     local+=.95*(1.-smoothstep(.05,1.,ray))*smoothstep(.15,.47,pos.z)*smoothstep(.14,.28,abs(pos.y-1.49));
     ao*=.77+.23*smoothstep(.0,.13,abs(x-.56));
   }
   if(pos.y<.021&&axis.y>.6)ao*=texture2D(occlusion,(pos.xz+vec2(.5,3.))/13.).r;
   else if(axis.y<.8)ao*=.7+.3*smoothstep(-.02,.37,pos.y);
   if(kind==8)ao*=1.-.15*smoothstep(2.42,2.94,pos.y);
   float up=.035*norm.y+.055*norm.x-.038*norm.z;
   vec3 ambient=vec3(.16,.185,.23)+day*vec3(.26,.26,.25);
   if(i==7)ambient=vec3(.25,.21,.18);
   vec3 lit=ambient+vec3(.86,.95,1.)*sun+on*(vec3(.46,.395,.33)+vec3(.62,.49,.33)*local);
   lit*=1.+up*1.7;
   vec3 color=base*lit*ao;
   float fresnel=pow(1.-clamp(dot(norm,v),0.,1.),4.);
   vec3 h=normalize(v+normalize(lightPos[i]-pos));
   color+=spec*(vec3(1.,.88,.69)*pow(max(0.,dot(norm,h)),25.)*on+vec3(.76,.87,1.)*(.06+fresnel)*day);
   if(kind==7)color=mix(base*.52,base*1.4,on);
   if(kind==16)color=base*(.88+.2*norm.y);
   if(plan>.5)color=mix(color,base*(.85+.17*norm.y),.56);
   gl_FragColor=vec4(color,kind==6?.28:1.);
 }`
export function finishes(){
 const uniforms={lights:{value:Array(8).fill(1)},day:{value:1},plan:{value:0},grain:{value:noise()},occlusion:{value:floorShadow()}}
 const make=glass=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide,transparent:glass,depthWrite:!glass})
 return {uniforms,opaque:make(false),glass:make(true)}
}
