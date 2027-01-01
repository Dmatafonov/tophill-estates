// Модель виллы. Система координат плана: x вправо, y вверх по плану, z высота; ноль высоты = настил террасы. Метры.
function buildVilla(THREE, site, tex) {
  THREE.ColorManagement.legacyMode = false;
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2;
  const veg = new THREE.Group(), night = new THREE.Group(); veg.name = 'plants'; night.name = 'lights';
  root.add(veg, night);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---- материалы ----
  const canvasTex = (w, h, draw, rx, ry) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / rx, 1 / ry);
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  };
  const siding = canvasTex(64, 128, (g, w, h) => {
    g.fillStyle = '#f3f1ec'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(70,72,80,.42)'; g.fillRect(0, i * 32, w, 2); g.fillStyle = 'rgba(120,120,125,.10)'; g.fillRect(0, i * 32 + 2, w, 5); }
  }, 2, .8);
  const seams = canvasTex(128, 32, (g, w, h) => {
    g.fillStyle = '#dfe2e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9bec0'; g.fillRect(0, 0, w, 2); g.fillStyle = '#eef0f0'; g.fillRect(0, 2, w, 2);
  }, 4, .5);
  const planks = canvasTex(256, 128, (g, w, h) => {
    for (let i = 0; i < 8; i++) { const k = 88 + (i * 37 % 26); g.fillStyle = `rgb(${k + 32},${k - 18},${k - 48})`; g.fillRect(0, i * 16, w, 16); g.fillStyle = '#3a2219'; g.fillRect(0, i * 16, w, 2); }
  }, 3, 1.12);
  const ribs = canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#c3213a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e2475c'; g.fillRect(0, 0, 8, h); g.fillStyle = '#8f1528'; g.fillRect(8, 0, 4, h); }, .33, .33);
  const pv = canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#141b33'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b3557'; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * w / 6, 0); g.lineTo(i * w / 6, h); g.stroke(); }
    for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(0, i * h / 12); g.lineTo(w, i * h / 12); g.stroke(); }
    g.strokeStyle = '#c4c9d2'; g.lineWidth = 5; g.strokeRect(0, 0, w, h);
  }, 1, 1);
  const curtain = canvasTex(64, 16, (g, w, h) => { for (let i = 0; i < w; i++) { const k = 116 + 26 * Math.sin(i * .8) + 10 * Math.sin(i * .37); g.fillStyle = `rgb(${k * .95 | 0},${k * 1.28 | 0},${k * 1.16 | 0})`; g.fillRect(i, 0, 1, h); } }, 1.6, 1);
  const S = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .85, metalness: 0 }, o));
  const M = {
    siding: S({ map: siding }), white: S({ color: 0xf1efea }), roof: S({ map: seams, roughness: .55 }), dark: S({ color: 0x454a53, roughness: .6 }),
    deck: S({ map: planks, roughness: .7 }), timber: S({ color: 0x9a5126 }), rope: S({ color: 0xc9b288 }), stone: S({ color: 0xd9c49c, flatShading: true }),
    red: S({ map: ribs, roughness: .5 }), maroon: S({ color: 0x7e3035 }), pv: S({ map: pv, roughness: .25, metalness: .3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: curtain, roughness: .25, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, emissive: 0xffb45a, emissiveMap: curtain, emissiveIntensity: 0 }),
    pane: new THREE.MeshStandardMaterial({ color: 0xbfe0dc, transparent: true, opacity: .22, roughness: .05, side: THREE.DoubleSide }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x18b4dc, roughness: .05, clearcoat: 1, emissive: 0x0a7fb0, emissiveIntensity: .25 }),
    soil: S({ color: 0x6b553c }), concrete: S({ color: 0xb4ada0 }), pebble: S({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#b9bfc4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { const k = 215 + rnd() * 40 | 0; g.fillStyle = `rgb(${k},${k},${k})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 3, 2 + rnd() * 2, rnd() * 3, 0, 7); g.fill(); } }, 1.4, 1.4) }), grey: S({ color: 0x5b6068 }), beige: S({ color: 0xd8cfba }),
    tarp: S({ color: 0x1d7fd6 }), carDark: S({ color: 0x1a1e26, roughness: .3, metalness: .4 }), carSilver: S({ color: 0xa9a49a, roughness: .3, metalness: .5 }),
    trunk: S({ color: 0x7a624a }), palm: S({ color: 0x6d8a48, side: THREE.DoubleSide }), pine: S({ color: 0x6f8c3f, side: THREE.DoubleSide }), cypress: S({ color: 0x3c5b30, flatShading: true }),
    bush: S({ color: 0x5f7040, side: THREE.DoubleSide }), hedge: S({ color: 0x55793b, side: THREE.DoubleSide }), olive: S({ color: 0x8d9b72, side: THREE.DoubleSide }), lavender: S({ color: 0x8a6fc0, side: THREE.DoubleSide }), flower: S({ color: 0xa31f45, side: THREE.DoubleSide }), wild: S({ color: 0x5c6d38, side: THREE.DoubleSide }),
  };
  M.stone.side = THREE.DoubleSide; M.iron = S({ color: 0x17191c, roughness: .38, metalness: .55, side: THREE.DoubleSide });

  // ---- сборщик: вся геометрия одного материала сливается в одну сетку ----
  let bag = {}, XF = null; const oldBag = bag, newBag = {}, goneBag = {}, gone = new THREE.Group(), inG4 = (x, y) => x > 15.9 && x < 28 && y < -27.6 && y > -42; // XF: сдвиг и поворот для новых домов
  const add = (mat, geo, m4, uvWorld = true) => {
    if (m4) geo.applyMatrix4(m4);
    if (geo.index) geo = geo.toNonIndexed();
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const p = geo.attributes.position.array, n = geo.attributes.normal.array; let uv = geo.attributes.uv && geo.attributes.uv.array;
    if (uvWorld || !uv) {
      uv = new Float32Array(p.length / 3 * 2);
      for (let i = 0, j = 0; i < p.length; i += 3, j += 2) {
        const ax = Math.abs(n[i]), ay = Math.abs(n[i + 1]), az = Math.abs(n[i + 2]);
        if (az > .6) { uv[j] = p[i]; uv[j + 1] = p[i + 1]; } else if (ax > ay) { uv[j] = p[i + 1]; uv[j + 1] = p[i + 2]; } else { uv[j] = p[i]; uv[j + 1] = p[i + 2]; }
      }
    }
    if (XF) { const V3 = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(XF); for (let i = 0; i < p.length; i += 3) { V3.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(XF); p[i] = V3.x; p[i + 1] = V3.y; p[i + 2] = V3.z; V3.set(n[i], n[i + 1], n[i + 2]).applyMatrix3(nm).normalize(); n[i] = V3.x; n[i + 1] = V3.y; n[i + 2] = V3.z; } }
    const b = bag[mat] || (bag[mat] = { p: [], n: [], u: [] }); b.p.push(p); b.n.push(n); b.u.push(uv);
  };
  const mat4 = (x, y, z, rz = 0) => new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y, z);
  const box = (mat, x0, x1, y0, y1, z0, z1) => add(mat, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat4((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const beam = (mat, a, b, w, h) => { // брус между двумя точками [x,y,z]
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); if (L < 1e-3) return;
    const g = new THREE.BoxGeometry(L, w, h), x = d.normalize(), up = Math.abs(x.z) > .99 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
    const y = up.clone().cross(x).normalize(), z = x.clone().cross(y), m = new THREE.Matrix4().makeBasis(x, y, z).setPosition(A.add(B).multiplyScalar(.5)); add(mat, g, m);
  };
  const post = (mat, x, y, z0, z1, s = .12) => box(mat, x - s / 2, x + s / 2, y - s / 2, y + s / 2, z0, z1);
  const shape = (pts, holes = []) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p.x ?? p[0], p.y ?? p[1])))); return s; };
  const slab = (mat, pts, z0, z1, holes) => add(mat, new THREE.ExtrudeGeometry(shape(pts, holes), { depth: z1 - z0, bevelEnabled: false }), mat4(0, 0, z0));

  // ---- рельеф ----
  const hAt = (g, x, y) => { const i = Math.min(g.nx - 2, Math.max(0, (x - g.x0) / g.s)), j = Math.min(g.ny - 2, Math.max(0, (y - g.y0) / g.s)), a = i | 0, b = j | 0, u = i - a, v = j - b, z = (p, q) => g.z[q * g.nx + p] / 100; return (z(a, b) * (1 - u) + z(a + 1, b) * u) * (1 - v) + (z(a, b + 1) * (1 - u) + z(a + 1, b + 1) * u) * v; };
  const I = site.inner, inI = (x, y) => x > I.x0 + 1 && x < I.x0 + (I.nx - 1) * I.s - 1 && y > I.y0 + 1 && y < I.y0 + (I.ny - 1) * I.s - 1;
  const inPl = (x, y) => x < -1.1 && x > -5 && y > 3 && y < 12;
  const H = (x, y) => inI(x, y) ? hAt(I, x, y) : hAt(site.outer, x, y);
  for (const [g, map, name] of [[site.inner, tex.inner, 'ground-near'], [site.outer, tex.outer, 'ground-far']]) {
    const geo = new THREE.PlaneGeometry((g.nx - 1) * g.s, (g.ny - 1) * g.s, g.nx - 1, g.ny - 1), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const i = k % g.nx, j = g.ny - 1 - (k / g.nx | 0); p.setXYZ(k, g.x0 + i * g.s, g.y0 + j * g.s, g.z[j * g.nx + i] / 100); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 1, color: 0xc9c4bd })); m.receiveShadow = true; m.name = name; root.add(m);
  }

  // ---- стены вдоль ломаной ----
  const wallLine = (mat, pts, w, top, bot) => { for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 1.5)), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    for (let k = 0; k < n; k++) { const f = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], A = f(k / n), B = f((k + 1) / n), nx = -uy * w / 2, ny = ux * w / 2;
      const zt = [top(...A), top(...B)], zb = [bot(...A), bot(...B)], e = k == n - 1 ? w / 2 : 0, v = [[A[0] + nx, A[1] + ny, zb[0]], [B[0] + ux * e + nx, B[1] + uy * e + ny, zb[1]], [B[0] + ux * e - nx, B[1] + uy * e - ny, zb[1]], [A[0] - nx, A[1] - ny, zb[0]], [A[0] + nx, A[1] + ny, zt[0]], [B[0] + ux * e + nx, B[1] + uy * e + ny, zt[1]], [B[0] + ux * e - nx, B[1] + uy * e - ny, zt[1]], [A[0] - nx, A[1] - ny, zt[0]]];
      const q = [[4, 7, 6, 5], [0, 4, 5, 1], [2, 6, 7, 3], [1, 5, 6, 2], [3, 7, 4, 0]], pos = []; for (const [a, b, c, d] of q) for (const t of [a, b, c, a, c, d]) pos.push(...v[t]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); add(mat, g); } } };
  const stones = (pts, w, top, bot, step = 1.35) => { for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L / step), a = Math.atan2(y1 - y0, x1 - x0);
    for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, zb = bot(x, y), zt = top(x, y) + (rnd() - .5) * .16, g = new THREE.BoxGeometry(L / n * 1.03, w, zt - zb, 2, 1, 2), p = g.attributes.position;
      for (let q = 0; q < p.count; q++) { const s = Math.sin(q * 12.9 + k * 78.2 + i * 37), hh = Math.abs(p.getX(q)) * 13 + p.getZ(q) * 7 + p.getY(q) * 3; const j = Math.sin(hh * 5 + k * 3.1 + i) * .07; p.setXYZ(q, p.getX(q) * .985, p.getY(q) + j, p.getZ(q) + j * .5); }
      g.computeVertexNormals(); add('stone', g, mat4(x, y, (zt + zb) / 2, a + (rnd() - .5) * .05)); } } };

  // Стена дома с проёмами. holes: {a,b,z0,z1,kind:'win'|'open'|'door'}; top(x,y) может быть наклонным.
  const houseWall = (mat, A, B, z0, top, holes = [], th = .22) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]);
    const s = shape([[0, z0], [L, z0], [L, top(...B)], [0, top(...A)]], holes.map(h => [[h.a, h.z0], [h.b, h.z0], [h.b, h.z1], [h.a, h.z1]]));
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(Math.cos(a), Math.sin(a), 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(a), -Math.cos(a), 0)).setPosition(A[0] - Math.sin(a) * th / 2, A[1] + Math.cos(a) * th / 2, 0);
    add(mat, new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }), m);
    const P = (t, z, o = 0) => [A[0] + Math.cos(a) * t + Math.sin(a) * o, A[1] + Math.sin(a) * t - Math.cos(a) * o, z];
    for (const h of holes) { if (h.kind == 'open') continue; const f = .09;
      const q = new THREE.PlaneGeometry(h.b - h.a, h.z1 - h.z0), mm = new THREE.Matrix4().makeBasis(new THREE.Vector3(Math.cos(a), Math.sin(a), 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(a), -Math.cos(a), 0)).setPosition(...P((h.a + h.b) / 2, (h.z0 + h.z1) / 2, .01));
      add(h.kind == 'door' ? 'grey' : 'glass', q, mm);
      beam('dark', P(h.a, h.z0 + f / 2), P(h.b, h.z0 + f / 2), .28, f); beam('dark', P(h.a, h.z1 - f / 2), P(h.b, h.z1 - f / 2), .28, f);
      const n = h.n || Math.max(1, Math.round((h.b - h.a) / 1.6)); for (let i = 0; i <= n; i++) { const t = h.a + f / 2 + (h.b - h.a - f) * i / n; beam('dark', P(t, h.z0), P(t, h.z1), .28, f); } } };
  // Односкатная плита кровли с тёмной фаской
  const roofSlab = (pts, zt, th, mat = 'roof') => {
    const v2 = pts.map(p => new THREE.Vector2(p[0], p[1])); if (THREE.ShapeUtils.isClockWise(v2)) v2.reverse(); const tri = THREE.ShapeUtils.triangulateShape(v2, []);
    const mk = (m, arr) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); add(m, g); }, up = [], dn = [], sd = [];
    for (const [a, b, c] of tri) { for (const i of [a, b, c]) up.push(v2[i].x, v2[i].y, zt(v2[i].x, v2[i].y)); for (const i of [a, c, b]) dn.push(v2[i].x, v2[i].y, zt(v2[i].x, v2[i].y) - th); }
    v2.forEach((p, i) => { const q = v2[(i + 1) % v2.length], a = zt(p.x, p.y), b = zt(q.x, q.y); sd.push(p.x, p.y, a - th, q.x, q.y, b - th, q.x, q.y, b, p.x, p.y, a - th, q.x, q.y, b, p.x, p.y, a); });
    mk(mat, up); mk('dark', dn); mk('dark', sd);
  };

  // ================= ГЛАВНЫЙ ДОМ =================
  const zt = x => 2.85 + .056 * x, under = (x, y) => zt(x) - .26;
  roofSlab([[0, 0], [11.55, 0], [11.55, 9.2], [16.24, 9.2], [16.24, 24.9], [11.63, 25.2], [11.63, 28.7], [0, 28.7]], zt, .28);
  // фасад к въезду (y сверху вниз: 28.1 → 0.5)
  const F = 28.1, w = (y1, y0, z0, z1, kind = 'win', n) => ({ a: F - y1, b: F - y0, z0, z1, kind, n });
  houseWall('siding', [.5, F], [.5, .5], 0, under, [w(25.2, 23.5, .85, 2.1), w(22.1, 19.6, .05, 2.2), w(18.9, 16.5, .02, 2.45, 'open'), w(15.4, 12.2, .4, 2.2), w(8.9, 5.8, .4, 2.2), w(2.8, .7, 1.55, 2.02, 'win', 1)]);
  houseWall('siding', [2.1, 19.1], [2.1, 16.3], 0, under, [{ a: .7, b: 2.1, z0: .02, z1: 2.25, kind: 'door', n: 1 }]); // ниша входа
  houseWall('siding', [.5, 18.95], [2.1, 18.95], 0, under); houseWall('siding', [.5, 16.45], [2.1, 16.45], 0, under);
  houseWall('siding', [.5, .5], [8.7, .5], 0, under);
  // стена к бассейну
  houseWall('siding', [8.7, .5], [8.7, 13.2], 0, under, [{ a: 1.9, b: 2.8, z0: .02, z1: 2.2, kind: 'win', n: 1 }, { a: 4.3, b: 6.7, z0: .02, z1: 2.25, kind: 'win' }, { a: 8, b: 10.4, z0: .02, z1: 2.25, kind: 'win' }]);
  // стеклянная гостиная
  houseWall('siding', [8.7, 13.2], [15.6, 13.2], 0, under, [{ a: 2.2, b: 6.6, z0: .02, z1: 2.3, kind: 'win' }]);
  houseWall('white', [15.6, 13.2], [15.6, 24.5], 0, under, [{ a: .15, b: 11.15, z0: .04, z1: 2.28, kind: 'win', n: 4 }, { a: .15, b: 11.15, z0: 2.72, z1: 3.36, kind: 'win', n: 4 }]);
  houseWall('white', [15.6, 24.5], [12.2, 24.5], 0, under, [{ a: .15, b: 3.25, z0: .04, z1: 2.28, kind: 'win', n: 1 }, { a: .15, b: 3.25, z0: 2.72, z1: 3.2, kind: 'win', n: 1 }]);
  houseWall('siding', [12.2, 24.5], [8.9, 24.5], 0, under);
  houseWall('siding', [8.9, 24.5], [8.9, F], 0, under, [{ a: .6, b: 2.9, z0: .02, z1: 2.25, kind: 'win' }]);
  houseWall('siding', [8.9, F], [.5, F], 0, under, [{ a: 7, b: 7.75, z0: .3, z1: 2.25, kind: 'win', n: 1 }]);
  // белая балка и стойки навеса над террасой
  for (const [a, b] of [[[11.2, .45], [11.2, 9.55]], [[11.2, 9.55], [15.75, 9.55]], [[15.75, 9.55], [15.75, 13.2]], [[8.8, .45], [11.2, .45]], [[8.9, F], [11.3, F]], [[11.3, F], [11.3, 24.6]]]) beam('siding', [...a, 2.5], [...b, 2.5], .16, .42);
  for (const [x, y] of [[11.2, .5], [11.2, 5], [11.2, 9.55], [13.5, 9.55], [15.75, 9.55], [15.75, 13], [11.3, F]]) post('dark', x, y, 0, zt(x) - .27, .19);
  post('dark', 15.62, 24.52, 0, zt(15.6) - .27, .36); post('dark', 15.62, 13.2, 0, zt(15.6) - .27, .3);
  // водосточные трубы
  for (const [x, y] of [[.3, .55], [.3, 15.9], [.3, 19.4], [.3, 28]]) post('dark', x, y, -.2, 2.6, .09);
  // солнечные панели на крыше: 6 рядов
  for (let r = 0; r < 6; r++) { const y = 13.1 + r * 1.78; for (let i = 0; i < 12; i++) { const x = 2.05 + i * 1.03, z = zt(x) + .16, g = new THREE.BoxGeometry(1, 1.12, .04), q = new THREE.Matrix4().makeRotationX(.2).setPosition(x + .5, y, z + .1); add('pv', g, q, false); } beam('white', [2, y + .5, zt(2) + .06], [14.4, y + .5, zt(14.4) + .06], .15, .12); }
  box('dark', 6, 7.1, 25, 25.8, zt(6), zt(6) + .22); for (let i = 0; i < 9; i++) box('grey', 8.6, 8.8, 1 + i * 1.3, 1.25 + i * 1.3, zt(8.7), zt(8.7) + .1);

  // ---- цоколь, гараж ----
  const Z = (x, y) => H(x, y) - .4;
  wallLine('beige', [[-1, .35], [7.2, .35]], .25, () => -.3, () => -3.8); box('concrete', 1, 6.4, .12, .24, -3.4, -.75);
  wallLine('white', [[7.2, .35], [10.7, -5.2], [12.7, -7.7]], .25, () => -.28, () => -4);
  box('timber', 7.75, 8.8, -1.75, -1.65, -3.35, -1.1);
  slab('white', [[-.95, .4], [8.8, .4], [11, -4], [16.4, -2.4], [17.05, 0], [17.05, 13.2], [15.6, 13.2], [15.6, 24.5], [12, 24.5], [12, 28.2], [-.95, 28.2]], -1.3, -.28, [[[12.35, 1.8], [15.1, 1.8], [15.1, 9.1], [12.35, 9.1]]]);

  // ================= ТЕРРАСА И БАССЕЙН =================
  const pool = [[12.4, 1.85], [15.05, 1.85], [15.05, 9], [12.4, 9]];
  slab('deck', [[-1.1, -.95], [6, -.95], [9.6, -4.7], [12.2, -7.7], [13.6, -5.9], [15.4, -4.5], [16.5, -2.5], [17.2, 0], [17.2, 13.2], [8.7, 13.2], [.5, 13.2], [.5, .5], [0, .5], [0, 28.4], [-1.1, 28.4]], -.28, 0, [pool]);
  box('deck', 8.9, 12.2, 24.5, 28.6, -.28, 0); box('dark', -1.1, 8.6, -1, -.93, -.42, 0);
  { const r = .45, [x0, x1, y0, y1] = [12.45, 15, 1.9, 8.95], s = new THREE.Shape(); s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
    add('white', new THREE.ExtrudeGeometry(shape(pool, [s.getPoints(6)]), { depth: .3, bevelEnabled: false }), mat4(0, 0, -.27)); add('water', new THREE.ShapeGeometry(s, 6), mat4(0, 0, -.1)); }
  box('dark', 12.7, 14.5, -2.4, -.7, 0, .62); box('grey', 12.62, 14.58, -2.48, -.62, .62, .74); // джакузи под крышкой
  // обеденный стол под навесом
  box('timber', 11.5, 13.9, 10.7, 11.8, .7, .78); for (const [x, y] of [[11.7, 10.9], [13.7, 10.9], [11.7, 11.6], [13.7, 11.6]]) post('timber', x, y, 0, .7, .1);
  for (let i = 0; i < 3; i++) for (const y of [10.2, 12.2]) box('beige', 11.75 + i * .75, 12.2 + i * .75, y - .2, y + .2, 0, .45);
  // деревянные перила
  const rail = (pts) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.7)); for (let k = 0; k <= n; k++) post('timber', a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, -.05, 1.02, .13); for (const z of [.35, .65, .95]) beam('timber', [...a, z], [...b, z], .05, .13); } };
  rail([[-1.05, .3], [-1.05, -.88], [6, -.88], [7.7, -2.65]]); rail([[9, -4], [9.6, -4.65], [12.1, -7.55]]); rail([[13.8, -5.8], [15.4, -4.5]]);
  // стеклянное ограждение
  const glassRail = (pts, lo = -.8) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.5)); for (let k = 0; k <= n; k++) post('dark', a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, lo, 1, .13); const g = new THREE.PlaneGeometry(L, .75), q = Math.atan2(b[1] - a[1], b[0] - a[0]); add('pane', g, new THREE.Matrix4().makeBasis(new THREE.Vector3(Math.cos(q), Math.sin(q), 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(q), -Math.cos(q), 0)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .5)); } };
  glassRail([[15.4, -4.5], [16.5, -2.5], [17.2, 0], [17.2, 11.6]]); glassRail([[12.1, 24.9], [12.1, 28.5], [10.5, 28.5]]);
  box('white', 17.15, 17.23, 11.7, 13.1, .1, .16); box('white', 17.15, 17.23, 11.7, 13.1, .84, .9); for (const y of [11.7, 12.2, 13.05]) box('white', 17.15, 17.23, y, y + .07, .1, .9);
  // белая галька вдоль остекления
  slab('white', [[15.6, 13.2], [17, 13.2], [17, 25.8], [12.2, 25.8], [12.2, 24.5], [15.6, 24.5]], -1.2, -.2); slab('pebble', [[15.7, 13.3], [16.85, 13.3], [16.85, 25.65], [12.3, 25.65], [12.3, 24.6], [15.7, 24.6]], -.2, -.12);
  // ступени входа
  for (let i = 0; i < 4; i++) box('deck', -1.5 - i * .38, -1.05, 16.2, 19.3, -1.5, -.02 - i * .24);
  slab('soil', [[-1.05, .3], [-5.05, 5], [-5.3, 6.8], [-2.7, 15.5], [-1, 15.5]], -3.3, -.62);
  // парковочная клумба и белая ограда
  const drv = (x, y) => H(x, y);
  wallLine('white', [[-1.05, .05], [-3, 2.4], [-5.05, 4.9], [-5.4, 6], [-5.3, 7.3], [-2.75, 15.6]], .26, (x, y) => -.42 + Math.max(0, y - 8) * .02, (x, y) => -3.6);
  wallLine('white', [[-14.4, 6.6], [-9.6, 14.2], [-7.6, 17.6]], .26, (x, y) => H(x + 1, y - .6) + 1.15, () => -3); wallLine('white', [[-4.6, 23], [-2.2, 28.6], [-.2, 32.4]], .26, () => .1, () => -2.2);
  for (let i = 0; i < 9; i++) beam('grey', [-7.5, 17.8, -.75 + i * .17], [-4.7, 22.8, -.75 + i * .17], .05, .13); post('white', -7.55, 17.7, -1.6, .9, .4); post('white', -4.65, 22.95, -1.6, .9, .4);
  wallLine('white', [[-.2, 32.4], [4.2, 34], [14, 34.4], [30.7, 33.6]], .28, x => -.3 - .012 * x, () => -3); stones([[12.5, 32.2], [21, 32], [29.5, 30.6]], .7, () => -.1, () => -1.5);

  // ================= ГОСТЕВОЙ ДОМИК (раздевалка у террасы) =================
  // Прямоугольный домик по четырём углам кровли; open — доля фасада, занятая открытой верандой
  const cabin = (c, zr, zf, o = {}) => { const [W, N, E, Sx] = c, mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], k = o.k || .06, P = (u, v) => mx(mx(W, N, u), mx(Sx, E, u), v);
    const nx = (E[0] - W[0]), ny = (E[1] - W[1]), l2 = nx * nx + ny * ny, top = (x, y) => zr[0] + (zr[1] - zr[0]) * ((x - W[0]) * nx + (y - W[1]) * ny) / l2; roofSlab([W, N, E, Sx], top, .2, o.roof);
    const u1 = o.open ? 1 - o.open : 1 - k, q = [P(k, k), P(k, 1 - k), P(u1, 1 - k), P(u1, k)], u = (x, y) => top(x, y) - .18; for (let i = 0; i < 4; i++) { const A = q[i], B = q[(i + 1) % 4], L = Math.hypot(B[0] - A[0], B[1] - A[1]); houseWall('siding', A, B, zf, u, ((o.holes || {})[i] || []).map(h => Object.assign({}, h, { a: h.a * L, b: h.b * L, z0: zf + h.z0, z1: zf + h.z1 }))); }
    if (o.open) { slab('deck', [P(u1, .03), P(.98, .03), P(.98, .97), P(u1, .97)], zf - .25, zf); for (const v of [.06, .94]) { const p = P(.95, v); post('dark', p[0], p[1], zf - .8, u(...p), .16); } }
    if (o.base) slab(o.base, [P(k, k), P(1 - k, k), P(1 - k, 1 - k), P(k, 1 - k)], o.zb, zf); return P; };
  const win = (a, b, z0, z1, kind = 'win', n) => ({ a, b, z0, z1, kind, n });
  cabin([[12.2, -8.05], [16.65, -4.05], [20.5, -8.35], [16, -12.35]], [2.02, 2.05], -.35, { open: .36, base: 'white', zb: -4, holes: { 2: [win(.15, .75, .05, 2, 'win')] } });
  // верхний сад: белый и красный домики, навесы
  cabin([[-14.2, -24.3], [-12.7, -20.35], [-6.5, -22.7], [-8, -26.7]], [1.95, 1.7], -.72, { k: .07, holes: { 2: [win(.35, .62, .05, 2, 'door', 2)] } });
  cabin([[-21.6, -21.4], [-19.4, -16.5], [-15.3, -18], [-17.3, -23.2]], [1.45, 1.85], -.8, { roof: 'red', holes: { 2: [win(.12, .42, .7, 1.7), win(.55, .75, .05, 1.95, 'door', 1)] } });
  roofSlab([[-14.3, -24.6], [-15.2, -27.1], [-9.8, -28.6], [-9, -26.4]], () => 1.25, .14, 'maroon'); for (const [x, y] of [[-15, -26.9], [-10, -28.3], [-12.4, -27.6]]) post('white', x, y, -.9, 1.15, .2);
  cabin([[-23, -11.4], [-22.2, -9.4], [-20.1, -10], [-20.9, -12]], [1.45, 1.1], -.85, { roof: 'maroon', holes: { 2: [win(.12, .88, .05, 1.8, 'door', 1)] } });
  cabin([[30.1, -28.6], [30.1, -26.4], [32.3, -26.4], [32.3, -28.6]], [.85, .6], -1.6, { roof: 'maroon', holes: { 3: [win(.12, .88, .05, 1.8, 'door', 1)] } });
  slab('concrete', [...Array(8)].map((_, i) => [21 + 2.6 * Math.cos((i + .5) * Math.PI / 4), -17.6 + 2.6 * Math.sin((i + .5) * Math.PI / 4)]), -2, -1.2);
  { const g = new THREE.IcosahedronGeometry(1, 1); g.scale(2.7, 1.7, 1.5); add('stone', g, mat4(-5.8, -29, -.4, -.35)); }

  // ================= НАВЕС ИЗ ПАНЕЛЕЙ =================
  { const edge = y => y > 8 ? 30.95 : 30.95 + (8 - y) * .062, tilt = .36; wallLine('concrete', [[edge(33), 33.2], [edge(8), 8], [edge(-15.2), -15.2]], .3, () => .08, () => -5);
    for (let y = -14.6, i = 0; y < 32.6; y += 1.13, i++) for (let r = 0; r < 2; r++) { if (!r && y < -7.6) continue; if (Math.abs(y - 1.5) < .3) continue; const x = edge(y) + .3 + r * 2.2 + 1.08, g = new THREE.BoxGeometry(1.11, 2.28, .04), m = new THREE.Matrix4().makeRotationY(tilt * .95).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)).setPosition(x, y + .55, .1 - (x - edge(y)) * tilt); add('pv', g, m, false); }
    for (let y = -14; y < 33; y += 5.2) { const x = edge(y); beam('grey', [x, y, 0], [x + 4.6, y, -1.72], .1, .16); beam('grey', [x + 4.1, y, -1.6], [x + .1, y, -3.4], .1, .1); } }

  // ================= КАМЕННЫЕ СТЕНЫ, ВОРОТА, МОСТ =================
  stones(site.twall, .75, (x, y) => -.45, () => -2.4); stones([[-13.4, 5.6], [-10, 2.1], [-5, -2.9], [-1, -7.4], [2.5, -12.2], [4.8, -14.5], [9.1, -19.2], [10, -21.5]], .4, (x, y) => H(x - .8, y - .5) + .1, () => -3.9, 1.1);
  stones([[9.8, -30.5], [9.6, -39]], .8, () => -.75, () => -2.8); stones([[15.6, -13], [15.7, -26]], .6, () => -1, () => -3.8); stones([[15.8, -26], [15.7, -39.2]], .9, () => -.75, () => -2.9);
  for (let i = 0; i < 9; i++) beam('grey', [10, -38.4, -1.75 + i * .17], [15.3, -38.4, -1.75 + i * .17], .05, .13);
  { const A = [8.35, -3.3], B = [-6, -15.1], n = 52, zA = -.05, zB = -.4, sag = .5; let prev; const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, a = Math.atan2(uy, ux);
    for (let i = 0; i <= n; i++) { const t = i / n, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, z = zA + (zB - zA) * t - sag * 4 * t * (1 - t) * .8; add('timber', new THREE.BoxGeometry(.2, 1, .05), mat4(x, y, z, a));
      const s = [-1, 1].map(k => [[x - uy * .55 * k, y + ux * .55 * k, z], [x - uy * .6 * k, y + ux * .6 * k, z + .55], [x - uy * .62 * k, y + ux * .62 * k, z + 1]]); if (prev) for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) beam('rope', prev[k][j], s[k][j], .035, .035); if (i % 2 == 0) for (let k = 0; k < 2; k++) beam('rope', s[k][0], s[k][2], .025, .025); prev = s; }
    for (const [p, z] of [[A, zA], [B, zB]]) for (const k of [-1, 1]) post('timber', p[0] - uy * .65 * k, p[1] + ux * .65 * k, z - .8, z + 1.35, .18); }

  // ---- машины для масштаба, столбы, лодка под тентом ----
  const car = (mat, x, y, a, l, wd, h) => { const m = mat4(x, y, H(x, y), a), ex = (pts, d) => { const g = new THREE.ExtrudeGeometry(shape(pts.map(([u, t]) => [(u - .5) * l, t * h])), { depth: d, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, d / 2, 0); return g; }, put = (mm, g) => add(mm, g, m.clone());
    put(mat, ex([[0, .2], [1, .2], [1, .52], [.96, .58], [.72, .66], [.06, .68], [0, .6]], wd)); put('dark', ex([[.07, .67], [.14, .95], [.5, .97], [.72, .65]], wd * .86)); put(mat, ex([[.13, .94], [.17, 1], [.48, 1], [.53, .94]], wd * .82));
    for (const X of [-.31, .31]) for (const Y of [-.45, .45]) { const g = new THREE.CylinderGeometry(h * .22, h * .22, .2, 16); add('dark', g, m.clone().multiply(mat4(X * l, Y * wd, h * .22))); } };
  car('carDark', 11.6, -11, -.68, 4.05, 1.62, 1.35); car('carSilver', -8.3, 6.9, 1.88, 4.5, 1.8, 1.6);
  for (const [x, y] of [[-15.8, 7.4], [-7.5, 38.3 - 3], [33.6, 35.3]]) { const g = new THREE.CylinderGeometry(.11, .16, 8.5, 8); g.rotateX(Math.PI / 2); add('trunk', g, mat4(x, y, H(x, y) + 4)); }
  bag = goneBag; box('tarp', 21.8, 23.2, -36.2, -32, -1.7, -.9); bag = oldBag;

  // ================= РАСТЕНИЯ =================
  const merge = parts => { let n = 0; const G = parts.map(g => { g = g.index ? g.toNonIndexed() : g; if (!g.userData.keep) g.computeVertexNormals(); n += g.attributes.position.count; return g; }), p = new Float32Array(n * 3), q = new Float32Array(n * 3); let o = 0; for (const g of G) { p.set(g.attributes.position.array, o); q.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; } const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.BufferAttribute(q, 3)); return r; };
  // крона: тёмное ядро и листья на поверхности, нормали наружу
  const blob = (x, y, z, r, sq = 1, leaves = 110) => { const v = [], n = [], s = r * .34; const core = new THREE.IcosahedronGeometry(r * .8, 1).attributes.position; for (let i = 0; i < core.count; i++) { const a = core.getX(i), b = core.getY(i), c = core.getZ(i), L = Math.hypot(a, b, c); v.push(a + x, b + y, c * sq + z); n.push(a / L * .8, b / L * .8, c / L * .5 - .3); }
    for (let i = 0; i < leaves; i++) { const c = 1 - 2 * (i + .5) / leaves, a = i * 2.39996, q = Math.sqrt(1 - c * c), d = [Math.cos(a) * q, Math.sin(a) * q, c], k = r * (.82 + rnd() * .3), t = rnd() * 6.28, C = [d[0] * k, d[1] * k, d[2] * k]; const u = new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).cross(new THREE.Vector3(...d)).normalize(), w = new THREE.Vector3(...d).cross(u).multiplyScalar(.7).add(new THREE.Vector3(...d).multiplyScalar(.6 * (rnd() - .2)));
      for (const [e, f] of [[-.5, -.8], [.5, -.8], [0, 1]]) { v.push(C[0] + (u.x * e + w.x * f) * s + x, C[1] + (u.y * e + w.y * f) * s + y, (C[2] + (u.z * e + w.z * f) * s) * sq + z); n.push(...d); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.userData.keep = 1; return g; };
  const cyl = (r0, r1, h, x = 0, y = 0) => { const g = new THREE.CylinderGeometry(r1, r0, h, 7, 1); g.rotateX(Math.PI / 2); g.translate(x, y, h / 2); return g; };
  const fronds = () => { const v = []; for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + ring * .2, L = 2.5 - ring * .3, lift = [.25, .95, 1.7][ring], w = .3, pt = (t, s) => { const r = L * t * (ring == 2 ? .72 : 1), z = lift * t * 1.5 - 1.9 * t * t, ww = w * Math.sin(Math.min(1, t + .12) * 3.0) * s; return [Math.cos(a) * r - Math.sin(a) * ww, Math.sin(a) * r + Math.cos(a) * ww, 4 + z - Math.abs(s) * .1]; }; for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4; for (const s of [-1, 1]) { const A = pt(t0, 0), B = pt(t1, 0), C = pt(t1, s), D = pt(t0, s); v.push(...A, ...B, ...C, ...A, ...C, ...D); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
  const inst = (geo, mat, list, shadow = true, to = veg) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, M[mat], list.length), q = new THREE.Matrix4(), e = new THREE.Euler(), c = new THREE.Color(); list.forEach(([x, y, s = 1, sz = s, z], i) => { e.set(0, 0, rnd() * 6.28); q.compose(new THREE.Vector3(x, y, (z === undefined ? (inPl(x, y) ? -.62 : H(x, y)) : z) - .05), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(s, s, sz)); m.setMatrixAt(i, q); const k = .82 + rnd() * .36; m.setColorAt(i, c.setRGB(k, k, k)); }); m.castShadow = shadow; m.receiveShadow = true; to.add(m); };
  const palms = [[20.6, 10.8, 1], [26.6, 11.2, 1.05], [27.6, 6.6, 1.1], [28, .6, 1.1], [20.8, -4.6, .95], [28.4, -6.8, 1], [30, -11.5, .85], [24.6, -8.3, .9], [25.6, 3.4, 1.12]];
  inst(cyl(.3, .2, 4), 'trunk', palms); inst(fronds(), 'palm', palms);
  const between = (a, b, n, j = .4) => [...Array(n)].map((_, i) => { const t = (i + .5) / n; return [a[0] + (b[0] - a[0]) * t + (rnd() - .5) * j, a[1] + (b[1] - a[1]) * t + (rnd() - .5) * j]; }), line = (pts, step, j) => pts.slice(1).flatMap((p, i) => between(pts[i], p, Math.max(1, Math.round(Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) / step)), j));
  // живые изгороди по границе
  const hed = [...line([[-17.6, 2], [-21.8, -5], [-24.2, -12], [-24.2, -18.8], [-21.4, -23.4], [-15.7, -26.8]], .75), ...line([[-3.5, -31.7], [2, -34.7], [8.6, -37.8]], .75), ...line([[16.8, -37.4], [33.5, -36.4]], .9), ...line([[33.6, -36], [32.2, -19], [31, -15.5]], .9)].map(p => [...p, .75 + rnd() * .3, .95 + rnd() * .5]);
  inst(merge([blob(0, 0, .75, .8, 1.25)]), 'hedge', hed.filter(p => !inG4(p[0], p[1]))); inst(merge([blob(0, 0, .75, .8, 1.25)]), 'hedge', hed.filter(p => inG4(p[0], p[1])), true, gone);
  inst(merge([blob(0, 0, .5, .5, 1.3)]), 'hedge', line([[-15.2, 7.2], [-10.4, 14.9], [-8.4, 18]], .55, .1).map(p => [...p, .9, 1.2]));
  inst(merge([blob(0, 0, .45, .5, 1.2)]), 'hedge', line([[-15.5, 28], [-22.8, 11.5], [-28.6, -1.5], [-31, -7.5]], .8, .2).map(p => [...p, .9, 1]));
  // сосны и оливы
  const pines = [[-19, -3], [-22, -8], [-14.6, -8], [-23.6, -14.5], [-10.6, -11], [-7, -19.3], [-3, -21], [1, -24.5], [4.2, -28.5], [-1.5, -28.5], [6.5, -33.5], [2.6, -32.5], [-23, -20.5], [-12, -18.8], [-15.8, 2.5], [-11.5, -1.6], [-7.5, -5.5], [-4.2, -9.8], [-1.4, -12.6], [2.8, -17.5], [6.3, -21], [8, -26], [23.8, 2], [27.3, 16], [28.5, 21], [24.8, 25.3], [27.6, 28], [19.8, 31], [29.3, 12.6], [17.2, -14.4], [18, -21.5], [23.5, -22], [26.2, -14.6], [-3.2, 8.4], [-26.5, -31], [-19.5, -34.5], [-13, -37.3], [-6.5, -40.2], [1.5, -43.3], [7.5, -45.6]].filter(p => Math.hypot(p[0] - site.plan.cul[0], p[1] - site.plan.cul[1]) > site.plan.cul[2] + 1.6 && !site.plan.bays.some(b => Math.hypot(p[0] - b.mid[0], p[1] - b.mid[1]) < 5.5 || Math.hypot(p[0] - (b.pad[0][0] + b.pad[2][0]) / 2, p[1] - (b.pad[0][1] + b.pad[2][1]) / 2) < 5)).map(p => [...p, .85 + rnd() * .4]);
  inst(cyl(.09, .05, 1.7), 'trunk', pines); inst(merge([blob(0, 0, 2.1, .85, .95), blob(.55, .2, 1.65, .55, .9), blob(-.45, -.35, 1.75, .6, .9), blob(.1, -.5, 2.6, .45)]), 'pine', pines);
  const cyp = [[-17, -7.6], [-12.4, -7.2], [-15.4, -11.6], [-9.2, -13.6], [-19.6, -13], [-11, -15], [-4.5, -18], [-1.8, -20.6], [1.9, -27.2], [-5.6, -22.8], [-3, -26], [-13.6, -1.6], [-9.4, -6], [-6, -9.4], [.3, -15.8], [4.6, -20.8], [23, 13.6], [26, 19], [28.8, 17.6], [24.2, 28], [29, 25], [25.6, -1.2], [29.6, 4.2], [17.4, -17], [24.4, -12.4], [18.9, -23.4], [-2.4, 3.2], [27.6, -16.4]].map(p => [...p, .8 + rnd() * .35, .9 + rnd() * .6]);
  { const g = new THREE.ConeGeometry(.33, 2.7, 8, 3); g.rotateX(Math.PI / 2); g.translate(0, 0, 1.4); inst(merge([g]), 'cypress', cyp); }
  const scatter = (n, x0, x1, y0, y1, ok) => { const r = []; let g = 0; while (r.length < n && g++ < 4000) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0); if (ok(x, y)) r.push([x, y, .6 + rnd() * .8]); } return r; };
  const side = (x, y) => { const t = site.twall; for (let i = 0; i + 1 < t.length; i++) { const [a, b] = [t[i], t[i + 1]]; if (y <= a[1] && y >= b[1]) return x - (a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return 99; };
  const bush = merge([blob(0, 0, .35, .5, .9), blob(.35, .2, .28, .36, .9), blob(-.3, .25, .3, .38, .9)]);
  inst(bush, 'bush', [...scatter(46, -23, 5, -30, 0, (x, y) => { const s = side(x, y); return s < -1.5 && s > -14 && x > -22 + Math.max(0, -20 - y) * 1.6 && !(x > -23 && x < -6 && y < -15.4 && y > -28); }), ...scatter(26, -14, 9, -29, 4, (x, y) => { const s = side(x, y); return s > 1 && s < 3.4; }), ...scatter(60, 24.5, 30, -14, 29, (x, y) => x > 25.6), ...scatter(12, 16.8, 20, -16, -11, () => 1), ...scatter(10, -4.6, -1.8, 4.5, 11, (x, y) => x > -4.4), ...scatter(16, 3, 26, 29.8, 33, (x, y) => y > 30.8)]);
  inst(merge([blob(0, 0, .16, .4, .5), blob(.4, 0, .15, .33, .5)]), 'flower', [...line(site.twall.slice(1), 1.5, .2).map(([x, y]) => [x - .75, y - .35, .7 + rnd() * .4]), [21, 24.5, 1.3], [26, 24, .9], [28, 9, .8], [-3.6, 6.2, .9], [-2.6, 5, .9]]);
  // огород на въезде
  const veg4 = [...Array(28)].map((_, i) => [18.2 + (i % 7) * 2.1 + rnd(), -35 + (i / 7 | 0) * 3.3 + rnd(), .7 + rnd() * .5]).filter(([x, y]) => !(x > 21 && x < 24 && y < -31.5) && !(x > 29 && y > -29.5 && y < -25.5)); inst(merge([cyl(.05, .04, .8), blob(0, 0, 1.15, .6, .9)]), 'pine', veg4.filter(p => !inG4(p[0], p[1]))); inst(merge([cyl(.05, .04, .8), blob(0, 0, 1.15, .6, .9)]), 'pine', veg4.filter(p => inG4(p[0], p[1])), true, gone);
  inst(merge([blob(0, 0, .5, .8, .8), blob(.6, .3, .35, .5, .8), blob(-.5, .45, .4, .55, .75), blob(.1, -.6, .35, .5, .8)]), 'wild', site.shrubs.map(([x, y, r]) => [x, y, r * .85, r * .75]), true);

  // ================= АЛЛЕЯ: дорога вниз по склону, кипарисы и оливы слева по пути к дому =================
  { const Q = site.plan.avenue, side = (t, o) => { const i = Math.min(Q.length - 2, Math.floor(t)), f = t - i, a = Q[i], b = Q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; if (nx < 0) { nx = -nx; ny = -ny; } return [a[0] + (b[0] - a[0]) * f + nx * o, a[1] + (b[1] - a[1]) * f + ny * o]; };
    const cum = [0]; for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const at = s => { let i = 0; while (i < Q.length - 2 && cum[i + 1] < s) i++; return i + (s - cum[i]) / (cum[i + 1] - cum[i]); }, C = [], O = [];
    const gs = cum[Q.reduce((k, p, i) => p[1] < 89 ? i : k, 0)]; for (let s = 6; s < gs - 1.4; s += 2.1) C.push([...side(at(s), 7.2), 1.75 + rnd() * .3, 2.35 + rnd() * .5]); for (let s = 7.5; s < gs - 1.6; s += 5.4) O.push([...side(at(s), 4.5), 1.5 + rnd() * .35]);
    const g = new THREE.ConeGeometry(.33, 2.7, 9, 3); g.rotateX(Math.PI / 2); g.translate(0, 0, 1.4); inst(merge([g]), 'cypress', C);
    inst(cyl(.14, .08, 1.3), 'trunk', O); inst(merge([blob(0, 0, 1.9, 1, .8, 80), blob(.6, .3, 1.6, .6, .8, 50)]), 'olive', O); }
  // кованые ажурные ворота внизу аллеи: две створки с аркой, завитками и пиками
  { const Q = site.plan.avenue, gi = Q.reduce((k, p, i) => p[1] < 89 ? i : k, 0), g0 = Q[gi], ga = Math.atan2(Q[gi + 1][1] - Q[gi - 1][1], Q[gi + 1][0] - Q[gi - 1][0]) - Math.PI / 2, x0 = -2.75, x1 = 2.75, y = 0, z0 = .04; XF = new THREE.Matrix4().makeRotationZ(ga).setPosition(g0[0], g0[1], H(g0[0], g0[1])) ; const W = x1 - x0, mid = (x0 + x1) / 2, top = x => z0 + 1.62 + .5 * Math.sin(Math.PI * (x - x0) / W), bar = (a, b, w = .035) => beam('iron', a, b, w, w);
    const ringG = (x, z, r, a0 = 0, arc = 6.283, t = .017) => { const g = new THREE.TorusGeometry(r, t, 5, 20, arc); g.rotateZ(a0); g.rotateX(Math.PI / 2); g.translate(x, y, z); add('iron', g); };
    for (const x of [x0 + .04, mid - .04, mid + .04, x1 - .04]) bar([x, y, z0], [x, y, top(x) + .06], .075);
    for (const [a, b] of [[x0 + .04, mid - .04], [mid + .04, x1 - .04]]) { for (const z of [.1, .55, 1.28]) bar([a, y, z0 + z], [b, y, z0 + z], .05);
      const n = 14; for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; bar([p, y, top(p)], [q, y, top(q)], .055); }
      const m = 15; for (let i = 1; i < m; i++) { const x = a + (b - a) * i / m; bar([x, y, z0 + .1], [x, y, top(x) + .1], .026); const g = new THREE.ConeGeometry(.035, .15, 6); g.rotateX(Math.PI / 2); add('iron', g, mat4(x, y, top(x) + .17)); }
      const k = 6; for (let i = 0; i < k; i++) { const x = a + (b - a) * (i + .5) / k, d = i % 2 ? 1 : -1; ringG(x, z0 + .325, .19); ringG(x, z0 + .325, .1); // нижний пояс колец
        ringG(x - .085 * d, z0 + 1.42, .085, d > 0 ? 0 : 1.6, 4.7); ringG(x + .085 * d, z0 + 1.42, .055, d > 0 ? 3.1 : 0, 4.7); }
      const c = (a + b) / 2; for (const s of [-1, 1]) { ringG(c + s * .27, z0 + 1.02, .2, s > 0 ? -1.6 : 0, 4.71, .022); ringG(c + s * .27, z0 + .81, .13, s > 0 ? 1.6 : 3.1, 4.71, .022); ringG(c + s * .62, z0 + .91, .13, s > 0 ? 3.1 : -1.6, 4.71, .02); } ringG(c, z0 + .92, .11, 0, 6.283, .022); }
    for (const x of [x0 - .28, x1 + .28]) { box('beige', x - .26, x + .26, y - .26, y + .26, z0 - .6, z0 + 1.95); box('white', x - .33, x + .33, y - .33, y + .33, z0 + 1.95, z0 + 2.05); const g = new THREE.SphereGeometry(.15, 12, 8); add('white', g, mat4(x, y, z0 + 2.2)); } 
    // низкие каменные крылья ограды и парапет вдоль склона
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const c = s * (x1 + 1.1 + i * 1.05), h = H(g0[0] + Math.cos(ga) * c, g0[1] + Math.sin(ga) * c) - H(g0[0], g0[1]); box('stone', c - .5, c + .5, -.3, .3, h - 1.2, h + .95 - i * .1); } XF = null;
    for (let i = 1; i + 1 < Q.length - 14; i++) { if (i == gi || i == gi - 1) continue; const n = q => { const a = Q[Math.max(0, q - 1)], b = Q[q + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, s = nx < 0 ? 1 : -1; const X = Q[q][0] + nx * s * 3.1, Y = Q[q][1] + ny * s * 3.1; return [X, Y, H(X, Y)]; }, A = n(i), B = n(i + 1); post('dark', A[0], A[1], A[2] - .3, A[2] + .75, .07); for (const h of [.4, .72]) beam('dark', [A[0], A[1], A[2] + h], [B[0], B[1], B[2] + h], .05, .05); } }

  // ================= НОВЫЕ ДОМА (участки 284 и 285), размеры в метрах =================
  const fresh = new THREE.Group(), spots = []; fresh.name = 'new-houses'; root.add(fresh); bag = newBag;
  const Km = site.scale, place = (o, a, z) => new THREE.Matrix4().makeRotationZ(a).scale(new THREE.Vector3(1 / Km, 1 / Km, 1 / Km)).setPosition(o[0], o[1], z), at = (h, x, y) => { const c = Math.cos(h.a) / Km, s = Math.sin(h.a) / Km; return [h.o[0] + x * c - y * s, h.o[1] + x * s + y * c]; };
  // Реальные проекты Lumi Polar, контуры и окна сняты с опубликованных планов; x на юг, y на восток, метры
  const poolAt = (x0, x1, y0, y1) => { const o = .45, R = (a) => [[x0 - a, y0 - a], [x1 + a, y0 - a], [x1 + a, y1 + a], [x0 - a, y1 + a]]; slab('white', R(o), -4, -1.5); slab('white', R(o), -1.5, -.12, [R(0)]); add('water', new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat4((x0 + x1) / 2, (y0 + y1) / 2, -.24)); };
  const pvs = (x0, y0, nx, ny, zf) => { for (let r = 0; r < nx; r++) for (let i = 0; i < ny; i++) { const x = x0 + r * 2.1; add('pv', new THREE.BoxGeometry(1.13, 1.9, .04), new THREE.Matrix4().makeRotationY(-.13).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)).setPosition(x, y0 + i * 1.17, zf(x) + .28), false); } };
  const table = (x, y) => { box('timber', x, x + .9, y, y + 2.2, .7, .76); for (const a of [.08, .82]) for (const b of [.15, 2.05]) post('timber', x + a, y + b, 0, .7, .08); for (const a of [-.35, 1.25]) for (const b of [.6, 1.6]) box('beige', x + a - .2, x + a + .2, y + b - .2, y + b + .2, 0, .45); };
  const lounger = (x, y) => { box('timber', x, x + 1.9, y, y + .65, .2, .28); box('beige', x + .05, x + 1.85, y + .05, y + .6, .28, .38); };
  const walls = (C, top, W) => C.forEach((p, i) => houseWall('siding', p, C[(i + 1) % C.length], 0, top, W[i] || []));
  const FL = 3.15, up2 = l => l.map(q => Object.assign({}, q, { z0: q.z0 + FL, z1: q.z1 + FL })), sq = (g, W = 10.4) => [[0, 0], [g, 0], [g, W], [0, W]];
  const FH = .5;
  // бассейн в саду: деревянная терраса, белый борт, лежаки с одной стороны, зонты
  const poolGarden = (h) => { const { deck: d, pool: p, L } = h.pool; XF = place(h.o, h.a, h.z + .3 / Km); poolAt(...p);
    const o = .45, rc = (a, b, c, e) => [[a, c], [b, c], [b, e], [a, e]]; slab('deck', rc(...d), -.55, -.14, [rc(p[0] - o + .02, p[1] + o - .02, p[2] - o + .02, p[3] + o - .02)]);
    XF = place(h.o, h.a, h.z + .16 / Km); const ns = L == 'n', c = ns ? d[0] + 1.25 : L == 'w' ? d[2] + 1.25 : d[3] - 1.25, a0 = ns ? d[2] : p[0];
    const bx = (m, u0, u1, v0, v1, z0, z1) => ns ? box(m, c + v0, c + v1, u0, u1, z0, z1) : box(m, u0, u1, c + v0, c + v1, z0, z1), hd = L == 'e' ? 1 : -1;
    for (const t of ns ? [.3, 1.4, 2.95, 4.05] : [.35, 1.85, 4.5, 6]) { const u = a0 + t; bx('timber', u, u + .65, -.95, .95, .2, .28); bx('beige', u + .04, u + .61, -.9, .9, .28, .38); bx('beige', u + .04, u + .61, hd > 0 ? .35 : -.92, hd > 0 ? .92 : -.35, .38, .5); for (const v of [-.8, .75]) bx('timber', u + .05, u + .6, v, v + .06, 0, .2); }
    for (const t of ns ? [1.17, 3.82] : [1.42, 5.57]) { const u = a0 + t, X = ns ? c + .3 * hd : u, Y = ns ? u : c + .3 * hd; post('timber', X, Y, 0, 2.35, .07); const g = new THREE.ConeGeometry(1.35, .5, 8); g.rotateX(Math.PI / 2); add('beige', g, mat4(X, Y, 2.4)); box('timber', X - .22, X + .22, Y + .0, Y + .4, .32, .36); } };
  // вход по центру: дверь, скамьи-шкафы для обуви, ступени во всю середину веранды
  const entry5 = (g, e, b2) => { box('timber', g, g + .07, 4.65, 5.75, .03, 2.45); box('dark', g + .07, g + .12, 5.56, 5.62, .75, 1.55);
    for (const [a, b] of [[2.98, 4.02], b2]) { box('white', g + .02, g + .42, a, b, .02, .44); box('timber', g, g + .45, a - .03, b + .03, .44, .5); const n = Math.round((b - a) / .52); for (let i = 1; i < n; i++) box('dark', g + .42, g + .425, a + (b - a) * i / n - .008, a + (b - a) * i / n + .008, .05, .42); }
    for (let i = 0; i < 2; i++) box('white', e - .3, e + .35 * (i + 1), 3.6, 6.8, -FH - .3, -.17 * (i + 1) + .01); for (const [a, b] of [[.1, 3.5], [6.9, 10.3]]) glassRail([[e - .05, a], [e - .05, b]]); };
  // пандус к стирке: площадка с двумя ступенями и спуск 6 м; y0..y1 поперёк, x0 край площадки, xs начало спуска, xe низ
  const ramp6 = (y0, y1, x0, xs, xe, yo) => { const L = 1.2, v = [[x0, 0], [xs, 0], [xe, -FH], [xe, -FH - .4], [x0, -FH - .4]], g = new THREE.ExtrudeGeometry(shape(v), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(Math.PI / 2); add('concrete', g, mat4(0, y1, 0));
    for (let i = 0; i < 2; i++) box('concrete', x0 - .35 * (i + 1), x0 + .1, y0, y1, -FH - .3, -.17 * (i + 1));
    const P = [[x0, 0], [xs, 0], [(xs + xe) / 2, -FH / 2], [xe, -FH]]; P.forEach(([x, z]) => post('dark', x, yo, z - .05, z + .92, .05)); for (let i = 0; i < 3; i++) for (const d of [.5, .92]) beam('dark', [P[i][0], yo, P[i][1] + d], [P[i + 1][0], yo, P[i + 1][1] + d], .05, .05); };
  // открытая веранда вдоль боковой стены: ступени у стирки, ровный настил до xs, ступени в сад; перила
  const rail3 = (P) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.5)); for (let k = 0; k <= n; k++) { const t = k / n, z = a[2] + (b[2] - a[2]) * t; post('dark', a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z - .1, z + .95, .05); } for (const d of [.25, .48, .71, .95]) beam('dark', [a[0], a[1], a[2] + d], [b[0], b[1], b[2] + d], d > .9 ? .06 : .03, d > .9 ? .06 : .03); } };
  const sideDeck = (y0, y1, x0, xs, xe, yo, yi, xi, gap) => { slab('deck', [[x0, y0], [xs, y0], [xs, y1], [x0, y1]], -.22, 0); for (let x = x0 + .3; x < xs; x += 1.9) box('concrete', x, x + .25, y0 + .1, y1 - .1, -FH - .3, -.22);
    if (gap) { rail3([[x0 + .05, yo, 0], [gap[0], yo, 0]]); rail3([[gap[1], yo, 0], [xs - .05, yo, 0], [xs - .05, yi, 0]]); for (let i = 0; i < 2; i++) box('concrete', gap[0], gap[1], y1 - .05, y1 + .35 * (i + 1), -FH - .3, -.17 * (i + 1) - .01); } else rail3([[x0 + .05, yo, 0], [xs - .05, yo, 0], [xs - .05, yi, 0]]); };
  // выдвижная мягкая пергола-козырёк на консолях от стены: a, b концы вдоль стены, d вынос наружу
  const softPergola = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 1.5), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, zi = 2.93, zo = 2.62, P = (t, k, z = 0) => [a[0] + ux * t + d[0] * k, a[1] + uy * t + d[1] * k, zi + (zo - zi) * k + z];
    beam('dark', P(0, .03), P(L, .03), .12, .16); beam('dark', P(0, 1), P(L, 1), .09, .13);
    for (let i = 0; i <= n; i++) beam('dark', P(L * i / n, 0), P(L * i / n, 1), .06, .11);
    for (let i = 0; i < n; i++) { const t = L * (i + .5) / n; beam('beige', P(t, .03, .06), P(t, 1, .06), L / n - .07, .015); }
    for (let k = .2; k < .95; k += .19) beam('white', P(.05, k, .075), P(L - .05, k, .075), .035, .03); };
  // задняя веранда на всю ширину дома: настил 2,2 м, перила, широкие ступени к барбекю, мягкая пергола на стойках
  const backDeck = (five) => { const D = five ? 3 : 2.2, W = 11.9, a = 7.2, b = 10; slab('deck', [[-D, 0], [0, 0], [0, W], [-D, W]], -.22, 0); for (let y = .2; y < W; y += 1.9) for (const x of [-D + .1, -.4]) box('concrete', x, x + .28, y, y + .25, -FH - .3, -.22);
    if (five) { for (let i = 0; i < 2; i++) box('concrete', -D + .05, -.1, -.35 * (i + 1), .05, -FH - .3, -.17 * (i + 1) - .01); rail3([[-D + .05, .05, 0], [-D + .05, W - .05, 0], [-.1, W - .05, 0]]); }
    else { for (let i = 0; i < 2; i++) box('concrete', -D - .35 * (i + 1), -D + .05, a, b, -FH - .3, -.17 * (i + 1) - .01);
      rail3([[-.05, .05, 0], [-D + .05, .05, 0], [-D + .05, a, 0]]); rail3([[-D + .05, b, 0], [-D + .05, W - .05, 0], [-.1, W - .05, 0]]); }
    if (five) for (const y of [.14, 3.5, 6.95, 10.26]) post('dark', -D + .14, y, -3, FL - .1, .2);
    else { softPergola([0, 0], [0, 10.4], [-D + .08, 0]); for (const y of [.12, 3.5, 6.95, 10.28]) post('dark', -D + .1, y, 0, 2.62, .11); }
    box('beige', -1.5, -.75, 4.1, 5.5, .12, .42); box('beige', -.95, -.75, 4.1, 5.5, .42, .8); };
  // зона барбекю на земле: каменная стенка с грилем и мойкой, стол со скамьями под открытым небом
  const bbq = (h) => { XF = place(h.o, h.a, h.z + .04 / Km); if (h.id == 'Дом 5') { for (let i = 0; i < 2; i++) box('concrete', 1.2, 5.6, -.35 * (i + 1), 0, -.3, .46 - .17 * (i + 1)); XF.multiply(new THREE.Matrix4().makeTranslation(12.1, 1.5, 0)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)); } box('concrete', -5.1, -2.9, 6.4, 11.6, -.4, .02); box('stone', -5.05, -4.4, 6.6, 10, 0, .86); box('dark', -5.1, -4.35, 6.55, 10.05, .86, .92); box('stone', -5.2, -5.02, 6.4, 11.6, 0, 1.35);
    box('iron', -4.95, -4.5, 7, 8, .92, 1.06); box('grey', -4.97, -4.5, 7, 8, 1.06, 1.22); box('white', -4.9, -4.5, 8.9, 9.5, .9, .93); box('timber', -4.38, -4.35, 8.3, 9.9, .1, .8);
    box('timber', -4.55, -3.75, 10.35, 11.35, .7, .76); for (const x of [-4.45, -3.85]) for (const y of [10.45, 11.25]) post('timber', x, y, 0, .7, .07); for (const x of [-4.8, -3.5]) box('beige', x - .2, x + .2, 10.6, 11.1, 0, .45); };
  // техническая комната: пристройка у лестницы вровень с боковой верандой, блок теплового насоса на её крыше за решёткой
  const annex = (mat) => { const x0 = 0, x1 = 2.86, y0 = 10.4, y1 = 11.9, H = 2.5; box('white', x0, x1, y0, y1 - .02, -FH - .4, 0); box(mat, x0, x1, y0, y1, 0, H); box('dark', x0 - .08, x1 + .08, y0, y1 + .08, H, H + .12);
    box('grey', x1 - .03, x1 + .03, 10.7, 11.6, .02, 2.1); for (let z = .35; z < 1.95; z += .16) box('dark', x1 + .02, x1 + .045, 10.78, 11.52, z, z + .03);
    box('white', .85, 1.9, 10.7, 11.1, H + .18, H + 1); { const g = new THREE.CircleGeometry(.34, 24); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI); add('dark', g, mat4(1.37, 11.11, H + .6)); }
    for (let z = H + .2; z < H + 1.15; z += .16) { beam('timber', [.5, 11.75, z], [2.3, 11.75, z], .03, .08); beam('timber', [.5, 10.5, z], [.5, 11.75, z], .03, .08); beam('timber', [2.3, 10.5, z], [2.3, 11.75, z], .03, .08); } for (const x of [.5, 2.3]) post('dark', x, 11.75, H, H + 1.15, .06); };
  // подполье: решётки продухов в цоколе и люк с севера
  const crawl = (g, hy) => { for (const x of [1, 3.4, 5.8, 8.2]) for (const [a, b] of [[-.03, .02], [10.38, 10.43]]) box('dark', x, x + .5, a, b, -.36, -.16); box('dark', 2.1, 3, -.03, .02, -.47, -.08); };
  // технический домик 2×3 м за домом и наружный блок теплового насоса на плите; dir: дверь на восток (1) или запад (-1)
  const techRoom = (h, y0, dir, uy, mat, ux = -3) => { XF = place(h.o, h.a, h.z); const x0 = -3.5, x1 = -1.5, y1 = y0 + 3, d = dir > 0 ? y1 : y0; box('concrete', x0 - .1, x1 + .1, y0 - .1, y1 + .1, -.4, .1); box(mat, x0, x1, y0, y1, .1, 2.5); box('dark', x0 - .15, x1 + .15, y0 - .15, y1 + .15, 2.5, 2.62);
    box('grey', x0 + .5, x0 + 1.5, d - .03, d + .03, .12, 2.2); for (let z = .5; z < 2; z += .16) box('dark', x0 + .6, x0 + 1.4, d - .045, d + .045, z, z + .03);
    box('concrete', ux, ux + .8, uy, uy + 1.1, -.3, .12); box('white', ux + .2, ux + .6, uy + .05, uy + 1.05, .2, 1.1); for (const x of [ux + .19, ux + .61]) { const g = new THREE.CircleGeometry(.36, 24); g.rotateX(Math.PI / 2); add('dark', g, mat4(x, uy + .55, .66, x < ux + .4 ? -Math.PI / 2 : Math.PI / 2)); } };
  // сад на крыше: настил, стеклянное ограждение, выход с лестницы, зона отдыха под перголой, панели сверху перголы
  const roofBeds = [], RZ = 6.46, roofGarden = (h, e, wall) => { XF = place(h.o, h.a, h.z + (FH + RZ) / Km); const px0 = 3.7, px1 = e - .5, py0 = .6, py1 = 9.8, pz = 2.37;
    slab('deck', [[.1, .1], [e - .1, .1], [e - .1, 10.3], [.1, 10.3]], -.03, .02); glassRail([[.05, .05], [e, .05], [e, 10.35], [.05, 10.35], [.05, .05]], -.3);
    box(wall, .18, 2.52, 5.5, 10.22, 0, 2.35); box('dark', .03, 2.67, 5.35, 10.37, 2.35, 2.47); box('dark', 2.5, 2.54, 5.64, 6.7, .02, 2.18); box('glass', 2.51, 2.56, 5.72, 6.62, .03, 2.1); box('dark', .16, .2, 7.24, 9.96, .7, 2.15); box('glass', .14, .19, 7.3, 9.9, .75, 2.1); // будка лестницы
    for (const x of [px0, (px0 + px1) / 2, px1]) { for (const y of [py0, py1]) post('dark', x, y, 0, pz, .14); beam('dark', [x, py0 - .15, pz + .08], [x, py1 + .15, pz + .08], .12, .18); }
    for (const y of [py0, py1]) beam('dark', [px0 - .3, y, pz + .08], [px1 + .3, y, pz + .08], .12, .18);
    for (let y = py0 + .3; y < py1 - .1; y += .45) beam('timber', [px0 - .35, y, pz + .23], [px1 + .35, y, pz + .23], .07, .12);
    pvs((px0 + px1) / 2 - 2.1, 1.7, 3, 7, () => pz + .16);
    // диван углом, столик, обеденный стол, шезлонги
    box('beige', px1 - 3.4, px1 - .5, 8.6, 9.45, .12, .45); box('beige', px1 - 3.4, px1 - .5, 9.25, 9.45, .45, .85); box('beige', px1 - 1.35, px1 - .5, 6.5, 8.6, .12, .45); box('beige', px1 - .7, px1 - .5, 6.5, 8.6, .45, .85); box('timber', px1 - 3, px1 - 1.9, 7, 7.9, .28, .36);
    table(px0 + 1.4, 2.3); lounger(px1 - 2.6, 1.3); lounger(px1 - 2.6, 2.7);
    // кадки с зеленью
    for (const [x0, x1, y0, y1] of [[.35, .95, .5, 5.2], [1.3, 3, .35, .95], [px0 + .4, px1 - .4, 9.75, 10.2], [px0 + .4, px1 - .4, .2, .5]]) { box('white', x0, x1, y0, y1, 0, .48); const n = Math.max(1, Math.round(Math.max(x1 - x0, y1 - y0) / .62)); for (let i = 0; i < n; i++) { const t = (i + .5) / n; roofBeds.push([...at(h, x1 - x0 > y1 - y0 ? x0 + (x1 - x0) * t : (x0 + x1) / 2, x1 - x0 > y1 - y0 ? (y0 + y1) / 2 : y0 + (y1 - y0) * t), .8 + rnd() * .35, .8 + rnd() * .5, h.z + (FH + RZ + .5) / Km]); } } };
  // сад на крыше Villa 5: пергола с панелями со стороны дороги, открытая площадка к виду
  const roof5 = (h) => { XF = place(h.o, h.a, h.z + (FH + RZ) / Km); const x0 = -3.2, x1 = 9.6, px0 = -.2, px1 = 6.1, py0 = .6, py1 = 9.7, pz = 2.37;
    slab('deck', [[x0, -.15], [x1, -.15], [x1, 10.55], [x0, 10.55]], -.03, .02); glassRail([[x0, -.2], [x1, -.2], [x1, 10.6], [x0, 10.6], [x0, -.2]], -.3);
    box('white', 6.855, 9.195, .18, 4.9, 0, 2.35); box('dark', 6.705, 9.345, .03, 5.05, 2.35, 2.47); box('dark', 7.12, 8.18, 4.88, 4.92, .02, 2.18); box('glass', 7.2, 8.1, 4.89, 4.94, .03, 2.1); box('dark', 9.175, 9.215, .84, 3.36, .7, 2.15); box('glass', 9.185, 9.235, .9, 3.3, .75, 2.1);
    for (const x of [px0, (px0 + px1) / 2, px1]) { for (const y of [py0, py1]) post('dark', x, y, 0, pz, .14); beam('dark', [x, py0 - .15, pz + .08], [x, py1 + .15, pz + .08], .12, .18); } for (const y of [py0, py1]) beam('dark', [px0 - .3, y, pz + .08], [px1 + .3, y, pz + .08], .12, .18);
    for (let y = py0 + .25; y < py1; y += .45) beam('timber', [px0 - .35, y, pz + .23], [px1 + .35, y, pz + .23], .07, .12); pvs(.9, 1.6, 3, 7, () => pz + .16); table(2.4, 6);
    box('beige', -2.7, -1.85, 5.2, 8.6, .12, .45); box('beige', -1.98, -1.78, 5.2, 8.6, .45, .85); for (const y of [1, 2.3, 3.6]) lounger(-2.8, y);
    for (const [a0, a1, b0, b1] of [[-1.5, 6, .02, .42], [-1.3, 9.2, 9.95, 10.35]]) { box('white', a0, a1, b0, b1, 0, .48); const n = Math.max(1, Math.round((a1 - a0) / .62)); for (let i = 0; i < n; i++) roofBeds.push([...at(h, a0 + (a1 - a0) * (i + .5) / n, (b0 + b1) / 2), .8 + rnd() * .35, .8 + rnd() * .5, h.z + (FH + RZ + .5) / Km]); } };
  const LUMI = {
    // тип A: оба этажа 9.375×10.4 = 97.5 м², крытые веранда и балкон по 2.3×10.4 = 23.9 м² в белой раме
    cant(h) { const wood = /[24]/.test(h.id), fr = wood ? 'dark' : 'white', five = h.id == 'Дом 5', g = 9.375, e = g + 2.3, G = sq(g), u = () => 6.12, fl = () => FL - .05;
      slab('white', G, -6, 0); slab('deck', [[g, 0], [e, 0], [e, 10.4], [g, 10.4]], -.25, 0); crawl(g, 5.2);
      G.forEach((p, i) => houseWall(wood ? 'siding' : 'white', p, G[(i + 1) % 4], 0, fl, (five ? [[win(.35, 3.9, .02, 2.75, 'win', 3), win(4.75, 5.6, .02, 2.2, 'door', 1)], [win(4.1, 6.3, .02, 2.5, 'win', 1), win(7.4, 10.05, .02, 2.75, 'win', 2)], [win(.355, 3.605, .02, 2.75, 'win', 3), win(4.18, 4.78, 1.5, 2.3), win(5.375, 9.025, .02, 2.75, 'win', 3)], [win(.35, 3.63, .02, 2.75, 'win', 3), win(3.9, 10.05, .02, 2.75, 'win', 5)]] : [[win(.35, 4.15, .02, 2.75, 'win', 3), win(4.37, 9.02, .02, 2.75, 'win', 4)], [win(.35, 2.9, .02, 2.75, 'win', 2), win(4.1, 6.3, .02, 2.5, 'win', 1), win(7.4, 10.05, .02, 2.75, 'win', 2)], [win(.355, 3.125, .02, 2.75, 'win', 2), win(5.35, 6.26, .02, 2.2, 'door', 1)], [win(3.8, 4.7, .02, 2.3, 'win', 1), win(5.4, 6, 1.5, 2.3), win(6.77, 10.05, .02, 2.75, 'win', 3)]])[i]));
      if (five) { const x0 = -3, x1 = 9.375, U = [[x0, 0], [x1, 0], [x1, 10.4], [x0, 10.4]]; slab('dark', [[x0, 0], [e, 0], [e, 10.4], [x0, 10.4]], FL - .14, FL); slab('deck', [[x1, 3.9], [x1 + 1.5, 3.9], [x1 + 1.5, 8.5], [x1, 8.5]], FL, FL + .03); for (const [a, b] of [[.15, 3.65], [8.75, 10.25]]) box('concrete', x1 + .2, e - .1, a, b, FL, FL + .05);
        U.forEach((p, i) => houseWall(i % 2 ? 'deck' : 'siding', p, U[(i + 1) % 4], FL, u, up2([[win(.35, 4.65, .05, 2.75, 'win', 3), win(5.6, 6.4, 1.5, 2.3), win(8.6, 9.3, 1.5, 2.3), win(10.6, 11.4, .55, 1.35)], [win(1, 2.8, .15, 1.35), win(4, 6, .05, 2.5, 'win', 2), win(6.5, 8.3, .05, 2.5, 'win', 2), win(8.7, 9.9, .9, 2.4)], [win(.355, 3.825, .05, 2.75, 'win', 3), win(4.045, 7.505, .05, 2.75, 'win', 3), win(7.725, 12.025, .05, 2.75, 'win', 3)], [win(.35, 4.98, .05, 2.75, 'win', 4), win(5.2, 10.05, .05, 2.75, 'win', 4)]][i])));
        const rl = (p, q) => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]), L = Math.hypot(q[0] - p[0], q[1] - p[1]); beam('dark', [...p, FL + 1.05], [...q, FL + 1.05], .05, .06); add('pane', new THREE.PlaneGeometry(L, .95), new THREE.Matrix4().makeBasis(new THREE.Vector3(Math.cos(a), Math.sin(a), 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(a), -Math.cos(a), 0)).setPosition((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, FL + .54)); };
        rl([x0 - .14, 10.05], [x0 - .14, 5.42]); rl([x0 - .14, 5.2], [x0 - .14, .35]); rl([-2.65, -.14], [1.65, -.14]); for (const [a, b] of [[1.65, -2.65], [5.33, 1.87], [9.02, 5.55]]) rl([a, 10.54], [b, 10.54]);
        slab('white', [[x0 - .25, -.25], [x1 + .25, -.25], [x1 + .25, 10.65], [x0 - .25, 10.65]], 6.1, 6.42); box('white', g, e, 0, .25, -.03, FL - .14); post('dark', e - .13, 10.27, -.03, FL - .1, .16); for (const y of [3.4, 7]) post('dark', e - .15, y, 0, FL - .1, .16); }
      else {
      slab('dark', [[0, 0], [e, 0], [e, 10.4], [0, 10.4]], FL - .14, FL); slab('deck', [[g, .2], [e - .05, .2], [e - .05, 10.2], [g, 10.2]], FL, FL + .03);
      G.forEach((p, i) => houseWall(i == 1 || wood ? 'deck' : 'siding', p, G[(i + 1) % 4], FL, u, up2([[win(.9, 1.7, 1.2, 2.3), win(6.2, 7.8, .9, 2.4)], [win(.35, 3.85, .05, 2.75, 'win', 3), win(4.07, 6.95, .05, 2.75, 'win', 2), win(7.17, 10.05, .05, 2.75, 'win', 2)], [win(1.38, 2.98, .9, 2.4), win(5.68, 6.38, 1.4, 2.3)], [win(1.2, 2.8, .15, 1.35), win(3.9, 4.6, .9, 2.3), win(5.3, 6, 1.5, 2.3), win(8.65, 9.4, 1.4, 2.3)]][i])));
      for (const [y, z] of [[0, -.03], [10.15, FL - .14]]) box(fr, g, e, y, y + .25, z, 6.12); post('dark', e - .13, 10.27, -.03, FL - .1, .16); for (const y of [3.4, 7]) post('dark', e - .15, y, 0, 6.12, .16);
      slab(fr, [[-.25, -.25], [e + .2, -.25], [e + .2, 10.65], [-.25, 10.65]], 6.1, 6.42); }
      entry5(g, e, [6.38, 7.3]); sideDeck(10.4, 11.9, five ? 0 : 2.9, e, 0, 11.85, 10.45, 0, five && [6, 8.6]); backDeck(five); if (five) { const K0 = XF; XF = K0.clone().multiply(new THREE.Matrix4().makeTranslation(8.85, 10.4, 0)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI)); annex('siding'); XF = K0; } else annex('siding'); softPergola([five ? .05 : 2.95, 10.4], [e, 10.4], [0, 1.55]);
      table(g + .8, .8); poolGarden(h); bbq(h);
      XF = place(h.o, h.a, h.z + (FH + FL) / Km); if (five) { glassRail([[9.42, 3.92], [10.85, 3.92], [10.85, 8.48], [9.42, 8.48]], -.14); roof5(h); } else { glassRail([[e - .06, .3], [e - .06, 10.1]], -.14); roofGarden(h, e, wood ? 'deck' : 'white'); } return [(five ? 226 : 195) + ' m² + roof garden', [6, 5]]; },
    // тип B: низ 9.9×10.4 = 103 м², верх 8.85×10.4 = 92 м²; крытые веранда 2.4 м (25 м²) и балкон 2.2 м (22.9 м²)
    slope(h) { const g = 9.9, k = 8.85, e = g + 2.4, r = k + 2.2, G = sq(g), U = sq(k), fl = () => FL - .05, top = () => 6.12;
      slab('white', G, -6, 0); slab('deck', [[g, 0], [e, 0], [e, 10.4], [g, 10.4]], -.25, 0); crawl(g, 5.2);
      G.forEach((p, i) => houseWall('siding', p, G[(i + 1) % 4], 0, fl, [[win(.5, 1.4, .02, 2.2, 'door', 1), win(1.8, 2.6, 1.4, 2.3), win(3.6, 4.2, 1.5, 2.3), win(4.87, 9.55, .02, 2.75, 'win', 4)], [win(.35, 2.9, .02, 2.75, 'win', 2), win(4.1, 6.2, .02, 2.5, 'win', 1), win(6.95, 10.05, .02, 2.75, 'win', 3)], [win(.35, 4.35, .02, 2.75, 'win', 3), win(6.2, 6.8, 1.5, 2.3)], [win(1.2, 2.8, .9, 2.3), win(5.2, 7, 1.1, 2.3)]][i]));
      slab('dark', [[-.1, -.1], [e, -.1], [e, 10.5], [-.1, 10.5]], FL - .14, FL); slab('deck', [[k, 0], [e - .05, 0], [e - .05, 10.4], [k, 10.4]], FL, FL + .04);
      U.forEach((p, i) => houseWall('deck', p, U[(i + 1) % 4], FL, top, up2([[win(.8, 1.8, 1.4, 2.3), win(6.2, 7.6, .9, 2.4)], [win(.35, 5.05, .05, 2.75, 'win', 4), win(5.27, 10.05, .05, 2.75, 'win', 4)], [win(1.25, 2.65, .9, 2.4), win(5.05, 5.85, 1.4, 2.3)], [win(1.2, 2.8, .9, 2.3), win(4, 5.8, .9, 2.3), win(8.4, 9.4, 1.4, 2.3)]][i])));
      slab('dark', [[-.15, -.15], [r + .1, -.15], [r + .1, 10.55], [-.15, 10.55]], 6.1, 6.42);
      for (const y of [.15, 3.4, 7, 10.25]) { post('dark', e - .15, y, 0, FL - .1, .16); post('dark', r - .12, y, FL, 6.12, .12); }
      entry5(g, e, [6.26, 6.88]); sideDeck(-1.5, 0, .3, e, 0, -1.45, -.05, 0); softPergola([.3, 0], [e, 0], [0, -1.55]);
      table(g + .9, .8);  techRoom(h, .3, -1, 3.9, 'siding');
      XF = place(h.o, h.a, h.z + (FH + FL) / Km); glassRail([[k + .05, .05], [e - .06, .05], [e - .06, 10.35], [k + .05, 10.35]], -.14); roofGarden(h, r, 'deck'); return ['195 m² + roof garden', [6, 5]]; }
  };
  for (const h of site.plan.houses) { XF = place(h.o, h.a, h.z + FH / Km); const [n, p] = LUMI[h.m](h); XF = null; spots.push({ t: h.id.replace('Дом', 'Villa'), s: n, p: [...at(h, ...p), h.z + 11] }); }
  inst(merge([blob(0, 0, .16, .36, .85, 40)]), 'bush', roofBeds.filter((_, i) => i % 4), true, fresh); inst(merge([blob(0, 0, .16, .32, .85, 40)]), 'lavender', roofBeds.filter((_, i) => i % 4 == 0), true, fresh);
  // ================= СТЕКЛЯННЫЙ ГАРДЕРОБ у южного торца виллы: вынос 3 м, длина 5 м =================
  { const m = 1 / Km, y0 = 28.21, y1 = y0 + 3 * m, x1 = 8.975, x0 = 2.375, y = t => y0 + t * m, x = t => x0 + t * m;
    const y2 = y0 + 4 * m, yf = q => y2 + (y1 - y2) * (q - x0) / (x1 - x0), tp = q => zt(q) - .28; // сторона от веранды 3 м, противоположная 4 м; кровля продолжает кровлю дома
    slab('white', [[x0 - .06, y0 - .1], [x1 + .03, y0 - .1], [x1 + .03, y1 + .06], [x0 - .06, y2 + .06]], -2.2, -.12); slab('timber', [[x0, y0 - .1], [x1, y0 - .1], [x1, y1], [x0, y2]], -.12, 0);
    roofSlab([[x0 - .4, 28.7], [x1 + .45, 28.7], [x1 + .45, yf(x1 + .45) + .45], [x0 - .4, yf(x0 - .4) + .45]], zt, .28);
    const S = [[[x0, y0], [x0, y2], 4], [[x0, y2], [x1, y1], 7], [[x1, y1], [x1, y0], 3]];
    for (const [a, b, n] of S) { const ha = tp(a[0]), hb = tp(b[0]); for (let k = 0; k <= n; k++) { const t = k / n, X = a[0] + (b[0] - a[0]) * t, Y = a[1] + (b[1] - a[1]) * t; post('dark', X, Y, 0, tp(X), .07); } beam('dark', [...a, .04], [...b, .04], .08, .09); beam('dark', [...a, ha - .05], [...b, hb - .05], .08, .1); beam('dark', [...a, 2.2], [...b, 2.2], .06, .06);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, 0, ...b, 0, ...b, hb, ...a, 0, ...b, hb, ...a, ha], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); add('pane', g); }
    // проём из спальни, стойки с одеждой, комод-остров
    box('dark', x(3.4), x(4.4), y0 - .02, y0 + .03, 0, 2.1);
    const cl = ['siding', 'dark', 'beige', 'carDark', 'timber', 'white', 'grey', 'flower', 'pebble'], rack = (xa, xb, yc) => { for (const q of [xa, xb]) for (const d of [-.2, .2]) post('dark', q, yc + d, 0, 1.75, .04); beam('dark', [xa, yc, 1.72], [xb, yc, 1.72], .04, .04); box('timber', xa, xb, yc - .22, yc + .22, 1.8, 1.84); box('timber', xa, xb, yc - .22, yc + .22, .2, .24); let i = 0; for (let q = xa + .07; q < xb - .05; q += .085) { const l = .75 + ((i * 7) % 5) * .11, c = cl[(i * 5 + (i / 3 | 0)) % cl.length]; if (M[c]) box(c, q, q + .05, yc - .17, yc + .17, 1.66 - l, 1.66); i++; } };
    rack(x(.3), x(3), y(.45)); rack(x(4.8), x(7.2), y(.45)); rack(x(.35), x(2.9), y(3.05)); rack(x(4.9), x(7.15), y(2.5));
    box('white', x(2.7), x(5.1), y(1.25), y(1.95), .06, .78); box('timber', x(2.65), x(5.15), y(1.2), y(2), .78, .82); for (const z of [.28, .52]) box('grey', x(2.7), x(5.1), y(1.96), y(1.97), z, z + .012);
    spots.push({ t: 'Wardrobe', s: '26 m²', p: [(x0 + x1) / 2, y1, 4.9] }); }
  // ================= ГАРАЖ НА 4 МАШИНЫ у круга, на втором этаже квартира для персонала =================
  { const W = 11.8, D = 6.6, m = 5.9, F2 = 3.05, z = -1.82, o = [16.4, -35.9], tp = () => 2.85, up = () => 6.25; XF = place(o, 0, z);
    slab('concrete', [[0, -.25], [m, -.25], [m, 0], [W, 0], [W, D], [0, D]], -1, .02);
    // низ: два бокса по две машины, левый выступает на 25 см
    houseWall('white', [0, -.25], [m, -.25], 0, tp, [win(.5, 5.4, 0, 2.4, 'open')]); houseWall('white', [m, -.25], [m, .05], 0, tp); houseWall('white', [m, 0], [W, 0], 0, tp, [win(.5, 5.4, 0, 2.4, 'open')]);
    houseWall('white', [W, 0], [W, D], 0, tp, [win(2.2, 4.4, 1.7, 2.3)]); houseWall('white', [W, D], [0, D], 0, tp, [win(.8, 1.75, 0, 2.15, 'open'), win(3, 4.6, 1.75, 2.35), win(9.2, 10.8, 1.75, 2.35)]); houseWall('white', [0, D], [0, -.25], 0, tp, [win(2.2, 4.4, 1.7, 2.3)]);
    box('white', m - .1, m + .1, 0, D, 0, 2.85);
    for (let q = 0; q < 4; q++) box('grey', .52, 5.38, -.24, -.17, q * .6 + .02, q * .6 + .585); // ворота левого бокса закрыты
    box('dark', m + .5, m + 5.4, .2, 2.5, 2.42, 2.48); for (const [c, y] of [[0, -.25], [m, 0]]) { for (const s of [.45, 5.45]) box('dark', c + s - .05, c + s + .05, y - .14, y + .14, 0, 2.44); box('dark', c + .4, c + 5.5, y - .14, y + .14, 2.4, 2.5); }
    add('dark', new THREE.BoxGeometry(.93, .05, 2.1), new THREE.Matrix4().makeTranslation(W - 1.75, D + .1, 1.06).multiply(new THREE.Matrix4().makeRotationZ(1.95)).multiply(new THREE.Matrix4().makeTranslation(.46, 0, 0))); // боковая дверь открывается наружу
    slab('white', [[-.1, -.6], [m + .1, -.6], [m + .1, -.35], [W + .1, -.35], [W + .1, D + .1], [-.1, D + .1]], 2.85, F2);
    // верх: квартира 8,4×6,6 м и терраса слева
    const X = 3.4, C = [[X, 0], [W, 0], [W, D], [X, D]], H2 = [[win(.7, 3, F2 + .03, 5.4, 'win', 2), win(4.4, 7.4, 3.95, 5.4, 'win', 2)], [win(2.4, 3.6, 4.4, 5.3)], [win(1, 2.6, 3.95, 5.35), win(4.2, 5, 4.5, 5.3), win(6.2, 7.4, 3.95, 5.35)], [win(.7, 1.7, F2 + .03, 5.25, 'door', 1), win(2.5, 5.9, F2 + .03, 5.4, 'win', 3)]];
    C.forEach((p, i) => houseWall('white', p, C[(i + 1) % 4], F2, up, H2[i])); slab('white', C, 5.75, 5.95); slab('roof', [[X + .15, .15], [W - .15, .15], [W - .15, D - .15], [X + .15, D - .15]], 5.95, 6);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) add('pv', new THREE.BoxGeometry(1.13, 1.9, .04), new THREE.Matrix4().makeRotationX(.14).setPosition(X + 1.2 + i * 1.18, 1.8 + r * 2.3, 6.22), false);
    slab('deck', [[.05, -.45], [X, -.45], [X, D], [.05, D]], F2, F2 + .04); box('white', X + .5, X + 3.3, -1, .02, F2 - .2, F2);
    for (const [x, y] of [[.2, .3], [.2, D - .3], [X - .1, .3], [X - .1, D - .3]]) post('dark', x, y, F2, 5.55, .12); for (const y of [.3, D - .3]) beam('dark', [.1, y, 5.5], [X, y, 5.5], .1, .16); for (let y = .7; y < D - .4; y += .42) beam('timber', [.05, y, 5.63], [X, y, 5.63], .07, .12);
    box('timber', 1, 1.9, 1.8, 3.6, F2 + .7, F2 + .76); for (const x of [1.1, 1.8]) for (const y of [1.95, 3.45]) post('timber', x, y, F2, F2 + .7, .08); for (const x of [.65, 2.25]) for (const y of [2.2, 3.1]) box('beige', x - .2, x + .2, y - .2, y + .2, F2 + .04, F2 + .47);
    // наружная лестница вдоль задней стены, 17 ступеней
    const n = 17, xs = 8.6, xe = 3.5; for (let i = 0; i < n; i++) { const x = xs - (xs - xe) * (i + .5) / n, h = F2 * (i + 1) / n; box('white', x - .17, x + .17, D + .12, D + 1.2, Math.max(0, h - .5), h); }
    box('white', 2.1, xe + .1, D + .1, D + 1.25, F2 - .2, F2); for (const x of [2.2, 3.4]) post('white', x, D + 1.12, 0, F2 - .1, .18);
    for (let i = 0; i <= 6; i++) { const t = i / 6, x = xs - (xs - xe) * t; post('dark', x, D + 1.17, F2 * t, F2 * t + 1, .05); } beam('dark', [xs, D + 1.17, 1], [xe, D + 1.17, F2 + 1], .05, .05);
    XF = place(o, 0, z + F2 / Km); glassRail([[X, -.42], [.1, -.42], [.1, D - .05], [2, D - .05]]); glassRail([[2.12, D + .1], [2.12, D + 1.2], [xe, D + 1.2]]); glassRail([[X + .5, -.02], [X + .5, -.96], [X + 3.3, -.96], [X + 3.3, -.02]]); XF = null;
    for (const [x, c] of [[7.5, 'carDark'], [10.2, 'carSilver']]) car(c, o[0] + x / Km, o[1] + 3.1 / Km, -Math.PI / 2, 3.85, 1.58, 1.35);
    spots.push({ t: 'Garage', s: '4 cars + flat', p: [o[0] + 5.5, o[1] + 3, 6.4] }); }
  // ================= САДЫ, БЕСЕДКИ, ИЗГОРОДИ, МАШИНЫ =================
  { const G = site.plan.garden, vary = (L, a, b) => L.map(([x, y]) => [x, y, a + rnd() * b]);
    G.cars.forEach((c, i) => car(i % 3 ? 'carSilver' : 'carDark', c.o[0], c.o[1], c.a, 3.85, 1.58, 1.35));
    for (const b of site.plan.bays) { const c = b.pad, mx = (c[0][0] + c[2][0]) / 2, my = (c[0][1] + c[2][1]) / 2, base = H(mx, my); for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) { const [p, q] = [c[i], c[j]], L = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / L, ny = -(q[0] - p[0]) / L; if (nx * ((p[0] + q[0]) / 2 - mx) + ny * ((p[1] + q[1]) / 2 - my) < 0) { nx = -nx; ny = -ny; } const o = .22, f = t => [t[0] + nx * o, t[1] + ny * o];
      wallLine('white', [f(p), f(q)], .28, (x, y) => Math.max(base + .35, H(x + nx * 1.7, y + ny * 1.7) + .18), () => base - 1.5); } }
    for (const s of site.plan.stairs) { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy), n = Math.max(3, Math.round((s.z1 - s.z0) * Km / .17)), a = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const t = (i + .5) / n, z = s.z0 + (s.z1 - s.z0) * (i + 1) / n; add('concrete', new THREE.BoxGeometry(L / n * 1.02, 1.5 / Km, .9), mat4(s.a[0] + dx * t, s.a[1] + dy * t, z - .43, a)); }
      for (const k of [-1, 1]) { const ox = -dy / L * .72 / Km * k, oy = dx / L * .72 / Km * k; for (let i = 0; i <= 4; i++) { const t = i / 4, z = s.z0 + (s.z1 - s.z0) * t; post('dark', s.a[0] + dx * t + ox, s.a[1] + dy * t + oy, z - .1, z + .95, .06); } beam('dark', [s.a[0] + ox, s.a[1] + oy, s.z0 + .95], [s.b[0] + ox, s.b[1] + oy, s.z1 + .95], .06, .06); } }
    // деревья по внешней стороне разворотного круга
    { const [cx, cy, cr] = site.plan.cul, ring = (r, a0, a1, n) => [...Array(n)].map((_, i) => { const t = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; }), T = ring(cr + 2.9, 22, -72, 7).map(p => [...p, 1.15 + rnd() * .3]), Cy = ring(cr + 2.7, 14.2, -64.2, 6).map(p => [...p, 1.05, 1.5 + rnd() * .35]);
      inst(cyl(.11, .06, 1.7), 'trunk', T, true, fresh); inst(merge([blob(0, 0, 2.1, .85, .95), blob(.55, .2, 1.65, .55, .9), blob(-.45, -.35, 1.75, .6, .9), blob(.1, -.5, 2.6, .45)]), 'pine', T, true, fresh);
      const cg = new THREE.ConeGeometry(.33, 2.7, 8, 3); cg.rotateX(Math.PI / 2); cg.translate(0, 0, 1.4); inst(merge([cg]), 'cypress', Cy, true, fresh);
      inst(merge([blob(0, 0, .45, .5, 1.1)]), 'hedge', ring(cr + 1.75, 24, -76, 24).map(p => [...p, .8, .9]), true, fresh); }
    for (const g of G.gazebos) { let zt = -99, zb = 99; for (const dx of [-1.5, 0, 1.5]) for (const dy of [-1.5, 0, 1.5]) { const q = H(g.o[0] + dx, g.o[1] + dy); zt = Math.max(zt, q); zb = Math.min(zb, q); } const z = zt + .12, r = 1.75, dp = (z - zb) * Km + .6;
      XF = place(g.o, g.a, z); box('white', -r, r, -r, r, -dp, -.12); box('deck', -r - .1, r + .1, -r - .1, r + .1, -.12, .02); for (const x of [-r + .12, r - .12]) for (const y of [-r + .12, r - .12]) post('dark', x, y, 0, 2.4, .15);
      for (const [p, q] of [[[-r, -r], [r, -r]], [[r, -r], [r, r]], [[r, r], [-r, r]], [[-r, r], [-r, -r]]]) beam('timber', [...p, 2.38], [...q, 2.38], .14, .2);
      const R = r + .45, top = [], P4 = [[-R, -R], [R, -R], [R, R], [-R, R]]; for (let i = 0; i < 4; i++) { const p = P4[i], q = P4[(i + 1) % 4]; top.push(...p, 2.46, ...q, 2.46, 0, 0, 3.35); } const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(top, 3)); tg.computeVertexNormals(); add('roof', tg); box('dark', -R, R, -R, R, 2.4, 2.47);
      box('timber', -r + .2, r - .2, r - .62, r - .2, .38, .46); box('timber', r - .62, r - .2, -r + .2, r - .62, .38, .46); box('timber', -.65, .45, -.5, .5, .66, .73); post('timber', -.1, 0, 0, .66, .14);
      for (const [p, q] of [[[-r + .1, r - .1], [r - .1, r - .1]], [[r - .1, r - .1], [r - .1, -r + .1]]]) for (const h of [.6, .9]) beam('timber', [...p, h], [...q, h], .05, .1); XF = null; }
    inst(merge([blob(0, 0, .62, .72, 1.15, 46)]), 'hedge', G.hedge.map(([x, y]) => [x, y, .72 + rnd() * .16, .85 + rnd() * .2]), true, fresh);
    const pl = vary(G.palms, .82, .2); inst(cyl(.3, .2, 4), 'trunk', pl, true, fresh); inst(fronds(), 'palm', pl, true, fresh);
    const ol = vary(G.olive, .72, .25); inst(cyl(.14, .08, 1.3), 'trunk', ol, true, fresh); inst(merge([blob(0, 0, 1.9, 1, .8, 80), blob(.6, .3, 1.6, .6, .8, 50)]), 'olive', ol, true, fresh);
    const tr = vary(G.trees, .95, .5); inst(cyl(.09, .05, 1.7), 'trunk', tr, true, fresh); inst(merge([blob(0, 0, 2.1, .85, .95, 90), blob(.5, .2, 1.65, .55, .9, 60)]), 'pine', tr, true, fresh);
    { const g = new THREE.ConeGeometry(.33, 2.7, 8, 3); g.rotateX(Math.PI / 2); g.translate(0, 0, 1.4); inst(merge([g]), 'cypress', G.cyp.map(p => [...p, .9, 1.15 + rnd() * .4]), true, fresh); }
    inst(merge([blob(0, 0, .17, .3, .8, 26)]), 'lavender', vary(G.lav, .7, .5), false, fresh);
    G.rose.forEach((p, i) => p.k = i % 4); inst(merge([blob(0, 0, .2, .3, .8, 26)]), 'flower', vary(G.rose.filter((_, i) => i % 4 == 0), .9, .5), false, fresh); inst(merge([blob(0, 0, .28, .4, .8, 30)]), 'bush', vary([...G.rose.filter((_, i) => i % 4), ...G.bush], .7, .6), true, fresh); }
  bag = oldBag;

  // ---- вечерний свет ----
  for (const [x, y, z, c, i, d] of [[1.2, 17.7, 2.1, 0xffc070, 1.6, 9], [4, -2.2, -.7, 0xffb050, 2, 13], [13.6, 5.4, .9, 0x35c8ff, 1.1, 10], [13.4, 11.4, 2.1, 0xffc070, 1.3, 9]]) { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); night.add(l); }
  { const g = [], pts = [[-1.05, .05], [-3, 2.4], [-5.05, 4.9], [-5.4, 6], [-5.3, 7.3], [-2.75, 15.6]]; for (const [x, y] of line(pts, 1.8, 0)) { const s = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc27a })); s.position.set(x - .2, y - .12, H(x - .8, y - .5) + .45); night.add(s); } }
  night.visible = false;

  for (const [set, to] of [[oldBag, root], [newBag, fresh], [goneBag, gone]]) for (const k in set) { const b = set[k], cat = a => { const r = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; }, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(cat(b.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(cat(b.n), 3)); g.setAttribute('uv', new THREE.BufferAttribute(cat(b.u), 2)); const m = new THREE.Mesh(g, M[k]); m.name = k; m.castShadow = k != 'pane'; m.receiveShadow = true; to.add(m); }
  root.add(gone); return { gone, fresh, spots, root, veg, night, M, H };
}
