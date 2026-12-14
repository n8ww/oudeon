// ممر الأروقة: مشهد حقيقي يُرسم كل إطار بخطوط حفر تتبع شكل الجسم وضوءه
import { WebGLRenderer, Scene, Mesh, PerspectiveCamera, MeshLambertMaterial, ShaderMaterial, DoubleSide, LatheGeometry, Vector2, Vector3, BufferGeometry, Float32BufferAttribute, BoxGeometry, Shape, ExtrudeGeometry, PlaneGeometry, DirectionalLight, HemisphereLight, WebGLRenderTarget, LinearFilter, PCFSoftShadowMap, Color, LinearSRGBColorSpace } from 'three';

const R = 2, HC = 4.2, D = 3.6, NB = 8, END = -NB * D;

function build(scene, list) {
  const add = (g, mode, x = 0, y = 0, z = 0, c = [0, 0], alb = .8) => {
    const m = new Mesh(g, new MeshLambertMaterial({ color: new Color(alb, alb, alb), side: DoubleSide }));
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; m.userData = { mode, c };
    scene.add(m); list.push(m); return m;
  };
  const geo = p => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
  const band = (r0, r1, z0, z1) => {
    const prof = [[r0, z0], [r0, z1], [r1, z1], [r1, z0], [r0, z0]], n = 72, p = [];
    const P = (q, t) => [Math.cos(t) * q[0], HC + Math.sin(t) * q[0], q[1]];
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) {
      const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, u = prof[j], v = prof[j + 1];
      p.push(...P(u, a), ...P(v, a), ...P(v, b), ...P(u, a), ...P(v, b), ...P(u, b));
    }
    return geo(p);
  };
  const b1 = band(R, R + .22, -.3, .3), b2 = band(R + .22, R + .4, -.38, .38), b3 = band(R + .4, R + .5, -.46, .46);
  const col = new LatheGeometry([[0, 0], [.42, 0], [.42, .22], [.4, .24], [.37, .3], [.4, .36], [.37, .42], [.31, .46], [.31, .5], [.275, .56], [.262, 2], [.25, 3.35], [.28, 3.38], [.28, 3.43], [.25, 3.46], [.26, 3.55], [.31, 3.75], [.4, 3.9], [.42, 3.92]].map(p => new Vector2(...p)), 40);
  const cap1 = new BoxGeometry(.98, .12, .98), cap2 = new BoxGeometry(1.06, .16, 1.06), base = new BoxGeometry(.98, .16, .98);
  for (let b = 0; b <= NB; b++) {
    const z = -b * D;
    add(b1, 3, 0, 0, z, [0, HC]); add(b2, 2, 0, 0, z, [0, HC]); add(b3, 3, 0, 0, z, [0, HC]);
    for (const s of [-1, 1]) {
      const x = s * (R + .3);
      add(col, 1, x, 0, z); add(cap1, 0, x, HC - .22, z); add(cap2, 0, x, HC - .08, z); add(base, 0, x, .08, z);
      if (b < NB) {
        const q = new Shape(), h = 7.2;
        q.moveTo(0, HC); q.lineTo(0, h); q.lineTo(-D, h); q.lineTo(-D, HC); q.lineTo(-D + .45, HC);
        q.absarc(-D / 2, HC, (D - .9) / 2, Math.PI, 0, true); q.lineTo(0, HC);
        const g = new ExtrudeGeometry(q, { depth: .5, bevelEnabled: false, curveSegments: 32 }); g.rotateY(-Math.PI / 2);
        add(g, 4, x + .25, 0, z);
      }
    }
  }
  { // القبو
    const n = 72, p = [], rr = R + .36;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, A = [Math.cos(a) * rr, HC + Math.sin(a) * rr], B = [Math.cos(b) * rr, HC + Math.sin(b) * rr];
      p.push(...A, .3, ...B, .3, ...B, END, ...A, .3, ...B, END, ...A, END);
    }
    add(geo(p), 5);
  }
  { // الواجهة
    const s = new Shape(); s.moveTo(-30, 0); s.lineTo(-30, 22); s.lineTo(30, 22); s.lineTo(30, 0); s.lineTo(R + .8, 0); s.lineTo(R + .8, HC); s.lineTo(R + .45, HC);
    s.absarc(0, HC, R + .45, 0, Math.PI, false); s.lineTo(-R - .8, HC); s.lineTo(-R - .8, 0); s.lineTo(-30, 0);
    add(new ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: 72 }), 0, 0, 0, -.28, [0, 0], .2);
  }
  const f = add(new PlaneGeometry(90, 110), 6, 0, 0, -38, [0, 0], .75); f.rotation.x = -Math.PI / 2; f.castShadow = false;
}

const vert = `varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
const frag = `varying vec3 w;uniform sampler2D tone;uniform vec2 res,c;uniform int mode;uniform float P,foot;uniform vec3 dark,sand;
void main(){
  vec3 a=abs(normalize(cross(dFdx(w),dFdy(w))));float s;
  if(mode==0)s=a.y>.8?w.z:w.y;else if(mode==1)s=w.y;else if(mode==2)s=a.z>.7?length(w.xy-c):w.z;
  else if(mode==3)s=atan(w.y-c.y,w.x-c.x)*2.;else if(mode==4)s=a.x>.7?w.y:w.x;else s=w.z;
  s=s*64.+.37;float f=length(vec2(dFdx(s),dFdy(s)));
  float l=log2(max(P*f,1e-5)),k=floor(l),fr=fract(l),e=exp2(k),u=s/e,px=max(f/e,1e-5),nr=floor(u+.5),per=1./px,dist=abs(u-nr)*per;
  vec2 uv=gl_FragCoord.xy/res;
  float t=texture2D(tone,uv).r;
  float deep=smoothstep(.4,-5.,w.z);                      // العتمة داخل الممر
  t*=mix(1.,mode==6?.95:mode==2||mode==3||mode==5?1.1:.74+.1*smoothstep(5.5,1.,w.y),deep);
  t=mix(t,1.,smoothstep(${(END - 1).toFixed(1)},${(END - 5).toFixed(1)},w.z)); // يذوب في الضوء
  vec2 q=uv-.5;t*=1.-.55*smoothstep(.35,.75,length(q))*(1.-smoothstep(-4.,-16.,w.z));
  t*=mix(1.,.07+.93*smoothstep(.12,.42,uv.y),foot);
  t=clamp(t,0.,1.);
  float odd=mod(nr,2.),hw=.5*per*t*(odd>.5?1.-fr:1.+fr*t);hw=min(hw,.5*per*(odd>.5?1.:1.9));
  float ink=clamp(hw-dist+.5,0.,1.)*smoothstep(0.,.6,hw);
  if(t>.985)ink=1.;
  gl_FragColor=vec4(mix(dark,sand,ink),1.);
}`;
const hex = h => new Vector3(...[1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255));
const mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);

export function corridor(canvas) {
  const r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.outputColorSpace = LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new Scene(), list = []; build(scene, list);
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 20, bottom: -16, near: 1, far: 80 });
  sun.target.position.set(0, 2, -14); scene.add(sun, sun.target, new HemisphereLight(0xffffff, 0xd2d2d2, 1.2));
  const rt = new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter, samples: 0 });
  const shared = { tone: { value: rt.texture }, res: { value: new Vector2() }, P: { value: 9 }, foot: { value: 1 }, dark: { value: hex('#170F0D') }, sand: { value: hex('#C7B39B') } };
  const lit = list.map(m => m.material);
  const ink = list.map(m => new ShaderMaterial({ side: DoubleSide, vertexShader: vert, fragmentShader: frag, uniforms: { ...shared, mode: { value: m.userData.mode }, c: { value: new Vector2(...m.userData.c) } } }));
  const cam = new PerspectiveCamera(36, 1, .05, 160), look = new Vector3(), mark = new Vector3();
  let w = 1, h = 1, dpr = 1, lastSun = 9;
  const size = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.75);
    r.setPixelRatio(dpr); r.setSize(w, h, false);
    const W = Math.round(w * dpr), H = Math.round(h * dpr); rt.setSize(W >> 1, H >> 1); shared.res.value.set(W, H);
    shared.P.value = (w < 700 ? 4.6 : 5.6) * dpr; cam.aspect = w / h; cam.fov = w / h < .8 ? 52 : w / h < 1.25 ? 44 : 36; cam.updateProjectionMatrix();
  };
  size();
  return {
    size,
    // p من ٠ إلى ١ على طول الممر، mx و my موقع المؤشر من -١ إلى ١
    draw(p, mx, my) {
      const e = sm(p), z = mix(9, END - 4, mix(p, e, .6)), calm = 1 - sm(Math.min(1, p * 1.15));
      cam.position.set(mx * .45 * calm, mix(2.35, 3, e) + my * -.12 * calm, z);
      look.set(0, 3, z - mix(19, 12, e)); cam.lookAt(look); cam.updateMatrixWorld();
      const sx = 9 + mx * 3.5;
      if (Math.abs(sx - lastSun) > .02 || !r.info.render.frame) { lastSun = sx; sun.position.set(sx, 11.5, -10.5); r.shadowMap.needsUpdate = true; }
      shared.foot.value = calm;
      list.forEach((m, i) => m.material = lit[i]); r.setClearColor(0xffffff, 1); r.setRenderTarget(rt); r.render(scene, cam);
      list.forEach((m, i) => m.material = ink[i]); const s = shared.sand.value; r.setClearColor(new Color(s.x, s.y, s.z), 1); r.setRenderTarget(null); r.render(scene, cam);
      // موضع الرمز في آخر الممر، ليُرسم فوق المشهد كمتجه حاد
      mark.set(0, 3, END - 16); const dist = z - mark.z; mark.project(cam);
      return { x: (mark.x + 1) / 2 * w, y: (1 - mark.y) / 2 * h, s: h / (2 * Math.tan(cam.fov * Math.PI / 360) * dist) };
    },
    dispose() { r.dispose(); rt.dispose(); }
  };
}
