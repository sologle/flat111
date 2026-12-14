import * as T from 'three'

// Проекция из окна. Сквозь стекло и дальний фон свет проходит свободно.
// Обновляем карту только при изменениях геометрии, взгляд на неё не влияет.
export function sunlight(renderer, scene, uniforms) {
  const size = Math.min(renderer.capabilities.maxTextureSize, 1536)
  const target = new T.WebGLRenderTarget(size, size, { depthTexture: new T.DepthTexture(size, size) })
  const sun = new T.OrthographicCamera(-7500, 7500, 5000, -5000, 100, 26000)
  // Условный боковой дневной свет. Проекция и блики используют одно направление.
  sun.position.set(1520, 6820, 15700)
  sun.lookAt(5700, 1500, 5700)
  sun.updateMatrixWorld()
  uniforms.sunDirection = { value: sun.getWorldDirection(new T.Vector3()).negate() }
  uniforms.sunMatrix = {
    value: new T.Matrix4().multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse),
  }
  uniforms.shadows = { value: target.depthTexture }
  const depth = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `
      attribute vec3 props;
      void main(){
        gl_Position=(props.x==11. || props.x==6. || props.x==19.)?vec4(3.,3.,3.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  })
  let stale = true
  return (dirty, mode) => {
    stale ||= dirty
    if (!stale || mode === 'plan') return
    scene.overrideMaterial = depth
    renderer.setRenderTarget(target)
    renderer.render(scene, sun)
    renderer.setRenderTarget(null)
    scene.overrideMaterial = null
    stale = false
  }
}

// Контактные тени по соседним точкам в радиусе 36 см. Восстанавливаем
// координаты в метрах из глубины перспективной камеры. План рисуется отдельно.
export function contact(renderer) {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    // Цвет и глубина всегда попадают в текстуры одного кадра. Отдельное
    // копирование сглаженной глубины давало силуэты при поворотах на телефоне.
    samples: 0,
  })
  const uniforms = {
    colorMap: { value: target.texture },
    depthMap: { value: target.depthTexture },
    lens: { value: new T.Vector2() },
    clipping: { value: new T.Vector2() },
  }
  const shade = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 coord;
      void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D depthMap;
      uniform vec2 lens,clipping;
      vec3 at(vec2 st){
        float depth=texture2D(depthMap,st).r;
        float z=clipping.x/(1.-depth*(1.-clipping.x/clipping.y));
        return vec3((2.*st-1.)*lens,-1.)*z;
      }
      void main(){
        vec3 p=at(coord);
        vec3 n=normalize(cross(dFdx(p),dFdy(p)));
        float sum=0.;
        float start=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        vec2 dir=vec2(cos(start),sin(start));
        for(int i=0;i<20;i++){
          float r=(.5+float(i))/20.;
          dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
          vec2 offset=dir*(.007+.22*r*r)/(-2.*p.z*lens);
          vec3 d=at(coord+offset)-p;
          float len=length(d);
          sum+=max((dot(n,d)-.0018)/max(len,.001)-.058,0.)*(1.-smoothstep(.04,.24,len));
        }
        gl_FragColor=vec4(1.-min(.394,sum*.071),0.,0.,1.);
      }
    `,
  })
  // Сглаживаем только затенение, сохраняя чёткие края предметов и надписей.
  const mask = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, format: T.RedFormat })
  const compose = new T.ShaderMaterial({
    uniforms: { ao: { value: mask.texture }, colorMap: uniforms.colorMap },
    depthTest: false,
    depthWrite: false,
    vertexShader: shade.vertexShader,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D colorMap,ao;
      float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
      // Сглаживаем контрастные края по цвету вдоль границы, сохраняя фактуру.
      vec3 smoothEdge(vec2 st,vec2 pixel){
        vec3 center=texture2D(colorMap,st).rgb;
        float nw=luma(texture2D(colorMap,st+pixel*vec2(-.65,.65)).rgb);
        float ne=luma(texture2D(colorMap,st+pixel*.65).rgb);
        float sw=luma(texture2D(colorMap,st-pixel*.65).rgb);
        float se=luma(texture2D(colorMap,st+pixel*vec2(.65,-.65)).rgb);
        float low=min(min(nw,ne),min(sw,se)),high=max(max(nw,ne),max(sw,se));
        if(high-low<max(.046,high*.14))return center;
        vec2 dir=vec2((nw+ne)-(sw+se),(nw+sw)-(ne+se));
        dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.046),vec2(-4.),vec2(4.))*pixel;
        vec3 pair=.5*(textureLod(colorMap,st-dir*.17,0.).rgb+textureLod(colorMap,st+dir*.17,0.).rgb);
        vec3 outer=.5*pair+.25*(textureLod(colorMap,st-dir*.5,0.).rgb+textureLod(colorMap,st+dir*.5,0.).rgb);
        return mix(center,luma(outer)<low||luma(outer)>high?pair:outer,.8);
      }
      void main(){
        vec2 stepSize=vec2(1.25)/vec2(textureSize(ao,0));
        float value=texture2D(ao,coord).r*2.;
        for(int i=0;i<4;i++){
          vec2 offset=vec2(i<2?-1.:1.,i%2==0?-1.:1.);
          value+=texture2D(ao,coord+offset*stepSize).r;
          value+=texture2D(ao,coord+offset*stepSize*(i==0||i==3?vec2(1.,0.):vec2(0.,1.))).r;
        }
        vec3 color=smoothEdge(coord,stepSize/1.25)*value*.1;
        // Свет от ламп рассеивается вблизи ярких участков. Грубые уровни
        // текстуры дают мягкое свечение без ещё одного рендера геометрии.
        vec3 glow=textureLod(colorMap,coord,3.).rgb*.64+textureLod(colorMap,coord,4.6).rgb*.36;
        color+=max(vec3(0.),glow-.735)*.33;
        float brightness=dot(color,vec3(.2126,.7152,.0722));
        color=mix(vec3(brightness),color,.94);
        vec2 coordFromCenter=coord-.5;
        color*=1.02-.145*dot(coordFromCenter,coordFromCenter);
        gl_FragColor=vec4(color,1.);
      }
    `,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), shade)
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const size = new T.Vector2()
  return (scene, camera) => {
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    const tan = Math.tan((camera.fov * Math.PI) / 360)
    uniforms.lens.value.set(tan * camera.aspect, tan)
    uniforms.clipping.value.set(camera.near / 1000, camera.far / 1000)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    mask.setSize(size.x, size.y)
    quad.material = shade
    renderer.setRenderTarget(mask)
    renderer.render(quad, flat)
    quad.material = compose
    renderer.setRenderTarget(null)
    renderer.render(quad, flat)
  }
}
