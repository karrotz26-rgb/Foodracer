// People: one body plan, several characters. Moving ones are instanced and walk in
// the vertex shader; seated ones and vendors are baked into the street detail.
{
  const { rnd, pick, col } = G;
  const SKIN = ['#8d5a3c', '#a86f4c', '#b98158', '#c9946b', '#74472e', '#dcae88'], HAIR = ['#17110f', '#241813', '#3a261b', '#17110f', '#8b8680'];
  const TOP = ['#c8243c', '#f4e3c1', '#1f7a7a', '#f7b52c', '#5b2a6e', '#ffffff', '#2f5f9e', '#e86a2c', '#e78fb0', '#33363d', '#7fae3a'], LOW = ['#2b3a55', '#33363d', '#5a4a3a', '#7d8794', '#1f2a3c', '#8a2f3c', '#c9b48e'];
  G.palette = () => ({ top: pick(TOP), skin: pick(SKIN), low: pick(LOW), hair: pick(HAIR) });

  // put(kind, x,y,z, w,h,d, colour, limb, rx, rz). Colours top/skin/low/hair vary per person.
  G.body = (put, t, seat) => {
    const dy = seat ? -.38 : 0, dress = t === 'woman' || t === 'senora', k = t === 'kid' || t === 'surfer';
    for (const s of [-1, 1]) {
      const leg = s < 0 ? 1 : 2, arm = s < 0 ? 3 : 4, x = s * .092, c = dress || k ? 'skin' : 'low';
      if (seat) { put('cap', x, .52, -.2, .16, .46, .16, dress ? 'low' : 'low', 0, Math.PI / 2); put('cap', x, .27, -.4, .12, .46, .12, c); put('orb', x, .05, -.46, .1, .1, .27, '#2b2320'); }
      else { put('cap', x, .66, 0, .165, .5, .175, dress ? 'skin' : 'low', leg); put('cap', x, .28, .01, .12, .48, .125, c, leg); put('orb', x, .055, -.045, .105, .11, .28, t === 'surfer' ? 'skin' : t === 'kid' ? '#f4f1ea' : '#2b2320', leg); put('box', x, .015, -.045, .1, .03, .27, '#d8d2c6', leg); }
      put('cap', s * .235, 1.25 + dy, 0, .125, .36, .13, t === 'surfer' ? 'skin' : 'top', arm, 0, s * .09); put('cap', s * .262, .98 + dy, -.03, .088, .33, .09, t === 'man' ? 'top' : 'skin', arm, .15); put('orb', s * .264, .82 + dy, -.06, .085, .12, .09, 'skin', arm);
    }
    put('orb', 0, .92 + dy, 0, .35, .27, .235, 'low'); put('trunk', 0, 1.17 + dy, 0, .41, .5, .235, t === 'surfer' ? 'skin' : 'top'); put('cap', 0, 1.385 + dy, 0, .13, .43, .17, t === 'surfer' ? 'skin' : 'top', 0, 0, Math.PI / 2);
    put('cyl', 0, 1.47 + dy, 0, .1, .13, .1, 'skin'); put('orb', 0, 1.605 + dy, 0, .195, .255, .215, 'skin'); put('orb', 0, 1.59 + dy, -.108, .034, .05, .045, 'skin');
    for (const s of [-1, 1]) { put('orb', s * .1, 1.6 + dy, .005, .03, .06, .045, 'skin'); put('orb', s * .042, 1.625 + dy, -.093, .036, .024, .02, '#f6f1e8'); put('orb', s * .042, 1.625 + dy, -.101, .018, .02, .014, '#1a1210'); put('box', s * .043, 1.652 + dy, -.1, .046, .009, .015, 'hair'); }
    put('box', 0, 1.545 + dy, -.097, .05, .01, .014, '#8a3b34'); put('orb', 0, 1.655 + dy, .028, .218, .2, .222, 'hair');
    if (t === 'man') { put('box', 0, 1.42 + dy, -.075, .14, .035, .05, '#f0ebe0'); put('box', 0, 1.18 + dy, -.114, .018, .42, .012, '#f0ebe0'); put('box', 0, .95 + dy, 0, .345, .045, .24, '#3a261b'); put('box', 0, .95 + dy, -.122, .05, .04, .012, '#d9b54a'); }
    if (dress) { put('skirt', 0, (t === 'senora' ? .62 : .73) + dy, seat ? -.1 : 0, t === 'senora' ? .56 : .46, t === 'senora' ? .66 : .44, .42, 'low'); }
    if (t === 'woman') { put('cap', 0, 1.5 + dy, .085, .21, .42, .11, 'hair'); put('box', .3, .98 + dy, .02, .08, .22, .24, '#9c5a34'); put('box', .02, 1.2 + dy, -.121, .025, .5, .012, '#9c5a34', 0, 0, .75); }
    if (t === 'senora') { put('cyl', 0, 1.735 + dy, 0, .44, .025, .44, '#e8d5a4'); put('cyl', 0, 1.79 + dy, 0, .22, .13, .22, '#e8d5a4'); put('cyl', 0, 1.755 + dy, 0, .228, .035, .228, '#a8231f'); put('orb', 0, 1.33 + dy, .03, .5, .24, .32, '#a8231f'); for (let i = -2; i <= 2; i++) put('box', i * .08, 1.25 + dy, -.13, .04, .14, .015, i % 2 ? '#f7b52c' : '#1f7a7a'); for (const s of [-1, 1]) put('cap', s * .085, 1.4 + dy, -.06, .045, .36, .045, 'hair'); put('box', 0, .74 + dy, seat ? -.3 : -.2, .28, .4, .015, '#f4ecd8'); }
    if (t === 'kid') { put('box', 0, 1.2 + dy, .18, .3, .38, .16, '#d3201c'); put('box', 0, 1.12 + dy, .27, .22, .17, .05, '#f7b52c'); for (const s of [-1, 1]) put('box', s * .12, 1.24 + dy, -.115, .035, .36, .015, '#d3201c'); put('dome', 0, 1.67 + dy, 0, .24, .22, .25, '#1f5f9e'); put('box', 0, 1.68 + dy, -.15, .17, .018, .13, '#1f5f9e'); }
    if (t === 'surfer') { put('orb', .38, 1.0, 0, .075, .5, 2.05, '#fbf4e2', 4); put('box', .418, 1.0, 0, .012, .06, 1.8, '#e0336c', 4); put('box', 0, .83, 0, .34, .1, .24, 'low'); }
    if (t === 'cook') { put('box', 0, .98 + dy, -.125, .32, .72, .02, '#f7f2e6'); put('box', 0, 1.0 + dy, -.137, .2, .12, .012, '#e3dac6'); put('orb', 0, 1.71 + dy, .01, .235, .16, .235, '#a8231f'); put('box', -.27, .64, -.06, .24, .28, .17, '#c9965a', 3); put('box', -.27, .66, -.15, .13, .09, .012, '#a8231f', 3); }
  };

  // baked, standing or sitting
  G.placePerson = (B, x, y, z, h, t, seat = false, scale = 1) => {
    const p = G.palette(), s = Math.sin(h), c = Math.cos(h);
    G.body((k, ox, oy, oz, w, hh, d, q, limb, rx = 0, rz = 0) => B.add(k, x + (ox * c - oz * s) * scale, y + oy * scale, z + (ox * s + oz * c) * scale, w * scale, hh * scale, d * scale, p[q] || q, -h, rx, rz), t, seat);
  };

  const SLOT = { top: 1, skin: 2, low: 3, hair: 4 };
  const geo = t => { const b = new G.Builder(null, 0); G.body((k, x, y, z, w, h, d, q, limb = 0, rx = 0, rz = 0) => { b.slot = SLOT[q] || 0; b.limb = limb; b.add(k, x, y, z, w, h, d, SLOT[q] ? '#ffffff' : q, 0, rx, rz); }, t); return b.single(); };
  const walker = (hip, arm) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.customProgramCacheKey = () => 'walk' + hip; m.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 iTop,iSkin,iLow,iHair,iAnim;\n' + s.vertexShader.replace('#include <color_vertex>', 'vColor=color*(uv.x<.5?vec3(1.):uv.x<1.5?iTop:uv.x<2.5?iSkin:uv.x<3.5?iLow:iHair);').replace('#include <begin_vertex>', `vec3 transformed=position; float Z=iAnim.z,TK=Z>1.&&Z<=2.?Z-1.:0.,DV=Z>2.?Z-2.:0.; // 0-1 wave, 1-2 tucked, 2-3 diving
if(uv.y>.5&&uv.y<2.5&&transformed.y<.47&&TK>0.){float a=-2.1*TK,c=cos(a),n=sin(a),y=transformed.y-.47,z=transformed.z;transformed.y=.47+c*y-n*z;transformed.z=n*y+c*z;}
if(uv.y>.5){float L=uv.y,py=L<2.5?${hip.toFixed(2)}:${arm.toFixed(2)},sd=(L<1.5||L>3.5)?1.:-1.,a=sin(iAnim.x)*iAnim.y*sd*(L<2.5?1.:.8);if(L>3.5&&Z>.5&&Z<=1.)a=2.75+sin(iAnim.x*1.5)*.3;a=mix(a,L<2.5?-.12*sd:2.85,DV);a=mix(a,L<2.5?1.95:1.25,TK);float c=cos(a),n=sin(a),y=transformed.y-py,z=transformed.z;transformed.y=py+c*y-n*z;transformed.z=n*y+c*z;}
if(TK>0.&&(uv.y<.5||uv.y>2.5)&&transformed.y>${hip.toFixed(2)}){float a=-1.15*TK,c=cos(a),n=sin(a),y=transformed.y-${hip.toFixed(2)},z=transformed.z;transformed.y=${hip.toFixed(2)}+c*y-n*z;transformed.z=n*y+c*z;}`); }; return m; };

  const TYPES = ['man', 'woman', 'senora', 'kid', 'surfer', 'cook'], CAP = 48, pools = {}, D = new THREE.Object3D();
  G.crowd = {
    init(scene) {
      const mat = walker(.88, 1.4), dogMat = walker(.34, .34);
      const dog = (() => { const b = new G.Builder(null, 0), a = (l, ...r) => { b.limb = l; b.add(...r); }, c = '#51454a', e = '#3f3539'; a(0, 'cap', 0, .45, .03, .2, .66, .23, c, 0, Math.PI / 2); a(0, 'cap', 0, .6, -.3, .12, .3, .13, c, 0, -.7); a(0, 'orb', 0, .72, -.4, .16, .16, .2, c); a(0, 'orb', 0, .69, -.52, .085, .085, .17, e); a(0, 'orb', 0, .705, -.605, .035, .03, .03, '#15100f'); for (const s of [-1, 1]) { a(0, 'pyr', s * .06, .83, -.37, .07, .16, .04, e); a(0, 'orb', s * .05, .75, -.485, .025, .025, .02, '#f0d9a0'); a(s < 0 ? 1 : 2, 'cap', s * .07, .19, -.24, .055, .4, .06, e); a(s < 0 ? 2 : 1, 'cap', s * .07, .19, .27, .06, .4, .075, e); } for (let i = -2; i <= 2; i++) a(0, 'pyr', i * .025, .83, -.42 + Math.abs(i) * .02, .03, .11, .03, '#d8a060'); a(0, 'cap', 0, .6, .42, .035, .36, .035, e, 0, .6); a(0, 'ring', 0, .63, -.32, .17, .3, .17, '#d3201c', 0, -.7); return b.single(); })();
      for (const t of [...TYPES, 'dog']) { const g = t === 'dog' ? dog : geo(t), m = new THREE.InstancedMesh(g, t === 'dog' ? dogMat : mat, CAP); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.count = 0; for (const a of ['iTop', 'iSkin', 'iLow', 'iHair', 'iAnim']) { const q = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3).fill(1), 3); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, q); } scene.add(m); pools[t] = m; }
    },
    begin() { for (const t in pools) pools[t].count = 0; },
    add(t, x, y, z, h, lean, look, phase, amp, wave = 0, scale = 1) { const m = pools[t], i = m.count; if (i >= CAP) return; m.count++; D.position.set(x, y, z); D.rotation.set(lean, -h, 0, 'YXZ'); D.scale.setScalar(scale); D.updateMatrix(); m.setMatrixAt(i, D.matrix); const a = m.geometry.attributes; for (const [k, c] of [['iTop', look.top], ['iSkin', look.skin], ['iLow', look.low], ['iHair', look.hair]]) { const q = col(c); a[k].setXYZ(i, q.r, q.g, q.b); } a.iAnim.setXYZ(i, phase, amp, wave); },
    // same, but placed by the middle of the body and turned head over heels by spin
    tumble(t, x, y, z, h, spin, look, pose, scale) { const T = pose > 1 && pose <= 2 ? pose - 1 : 0, py = .9 * scale, pz = -.2 * T * scale, c = Math.cos(spin), s = Math.sin(spin), dy = c * py - s * pz, dz = s * py + c * pz; this.add(t, x + Math.sin(h) * dz, y - dy, z - Math.cos(h) * dz, h, spin, look, 0, 0, pose, scale); },
    end() { for (const t in pools) { const m = pools[t]; m.visible = m.count > 0; if (!m.count) continue; m.instanceMatrix.needsUpdate = true; for (const k of ['iTop', 'iSkin', 'iLow', 'iHair', 'iAnim']) m.geometry.attributes[k].needsUpdate = true; } }
  };
}
