// Printed-comic look, applied to the finished picture: ink lines, halftone dots, flattened
// tones and slightly misaligned colour plates. Anything drawn in the game picks it up.
{
  G.makeComic = R => {
    const gl = R.getContext(); if (!R.capabilities.isWebGL2 || !(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'))) return null;
    const SPLIT = .02; // the cockpit takes the first slice of the depth range, the world the rest
    let rt; const size = new THREE.Vector2(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene();
    const mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tD: { value: null }, res: { value: size }, px: { value: 1 }, nf: { value: new THREE.Vector4() }, night: { value: G.level.night ? 1 : 0 }, t: { value: 0 }, rush: { value: 0 }, art: { value: 0 }, hit: { value: 0 } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D tC;uniform highp sampler2D tD;uniform vec2 res;uniform vec4 nf;uniform float px,night,t,rush,hit,art;
      const float SP=${SPLIT.toFixed(3)};
      // one over distance: flat surfaces change evenly in it, so only real edges stand out
      float inv(vec2 p){float d=texture2D(tD,p).x;vec2 n;if(d<SP){d/=SP;n=nf.zw;}else{d=(d-SP)/(1.-SP);n=nf.xy;}return ((n.x-n.y)*d+n.y)/(n.x*n.y);}
      vec3 look(vec2 p){return linearToOutputTexel(vec4(toneMapping(max(texture2D(tC,p).rgb,0.)),1.)).rgb;}
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float dots(vec2 f,float s,float a,float r){float c=cos(a),n=sin(a);vec2 q=mat2(c,n,-n,c)*f/s;q=fract(q)-.5;return smoothstep(r+.14,r-.14,length(q));}
      void main(){
        vec2 o=px/res,f=gl_FragCoord.xy;float c=inv(v),dist=1./max(c,1e-5);bool cock=texture2D(tD,v).x<SP;
        if(cock&&art>.5){gl_FragColor=vec4(linearToOutputTexel(vec4(max(texture2D(tC,v).rgb,0.),1.)).rgb,1.);return;}
        float lap=abs(inv(v+vec2(o.x,0.))+inv(v-vec2(o.x,0.))+inv(v+vec2(0.,o.y))+inv(v-vec2(0.,o.y))-4.*c)*dist;
        float ink=smoothstep(.035,.12,lap-(cock?0.:min(dist*.0035,.3)))*(cock?.8:smoothstep(260.,70.,dist));
        // colour plates printed a little out of line, more so far away and at the edges
        vec2 m=v-.5;float off=cock?.35:.7+1.9*smoothstep(25.,140.,dist)+3.*dot(m,m)+hit*7.;vec2 sh=o*off*vec2(1.,.45);
        vec3 k=look(v),col=vec3(look(v+sh).r,k.g,look(v-sh).b);
        float l=dot(col,vec3(.3,.59,.11));vec3 g=vec3(l);col=max(mix(g,col,1.28),0.);
        // flatten the tones into steps
        float st=l*6.,l2=(floor(st)+smoothstep(.3,.7,fract(st)))/6.;col*=mix(1.,(l2+.03)/(l+.03),cock?.18:.6);
        // dots in the shade, open dots in the light
        float hi=mix(.6,.3,night),s=mix(6.6,5.6,night)*px,r=sqrt(clamp((hi-l)/hi,0.,1.))*.62;
        if(!cock){float d=dots(f,s,.42,r);col=mix(col,col*mix(vec3(.5,.36,.78),vec3(.62,.5,.85),night),d*.72);
          float w=smoothstep(.62,.95,l)*.36;col=mix(col,min(col*1.1+.05,1.),dots(f+s*.5,s*1.25,1.1,w)*.55);
          if(night<.5){float ha=smoothstep(.2,.08,l);float ln=smoothstep(.62,.8,abs(fract((f.x+f.y)/(5.*px))-.5)*2.);col=mix(col,col+vec3(.05,.03,.1),ln*ha);}}
        else{float d=dots(f,s*.72,.42,r*.8);col=mix(col,col*vec3(.66,.5,.74),d*.3*smoothstep(.5,.2,l));vec3 q=min(col*1.07,1.);col=mix(q,q*q*(3.-2.*q),.8);}
        col=mix(col,col*.09+vec3(.03,.012,.05),ink);
        // speed lines from the edges in turbo
        if(rush>.01){float a=atan(m.y*res.y,m.x*res.x),q=floor(a*46.),e=length(m*vec2(1.25,1.));float on=step(.66,hash(vec2(q,floor(t*14.))));float w=smoothstep(.5,.2,abs(fract(a*46.)-.5));col=mix(col,vec3(1.,.97,.9),on*w*smoothstep(.4+.14*hash(vec2(q,3.)),.74,e)*rush*(cock?0.:.85));}
        col*=cock?1.:.965+.05*hash(floor(f/px)); // paper
        gl_FragColor=vec4(col,1.);
      }` });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; scene.add(quad);
    return {
      resize(samples) { R.getDrawingBufferSize(size); rt?.depthTexture.dispose(); rt?.dispose(); const d = new THREE.DepthTexture(size.x, size.y, THREE.UnsignedIntType); rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples, depthTexture: d }); mat.uniforms.tC.value = rt.texture; mat.uniforms.tD.value = d; mat.uniforms.px.value = Math.max(1, Math.min(size.x, size.y) / 620); },
      draw(world, wc, cockpit, cc, o) {
        const u = mat.uniforms; u.nf.value.set(wc.near, wc.far, cc.near, cc.far); u.t.value = o.t; u.rush.value = o.rush; u.hit.value = o.hit; u.art.value = o.art ? 1 : 0;
        R.setRenderTarget(rt); gl.depthRange(0, 1); R.clear(); gl.depthRange(SPLIT, 1); R.render(world, wc); gl.depthRange(0, SPLIT); R.render(cockpit, cc); gl.depthRange(0, 1); R.setRenderTarget(null); R.render(scene, cam);
      }
    };
  };
}
