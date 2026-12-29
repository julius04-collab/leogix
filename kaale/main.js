import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/addons/RoundedBoxGeometry.js';
import { RoomEnvironment } from './vendor/addons/RoomEnvironment.js';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = .95;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = .75;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(0, 0, 14);
scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8e0b1f, 0.9));
const key = new THREE.DirectionalLight(0xfff1d6, 2.2); key.position.set(4, 6, 8); scene.add(key);
const rim = new THREE.DirectionalLight(0xffc0c8, 1.2); rim.position.set(-6, 2, -4); scene.add(rim);

/* ---------- textures ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const noiseTex = canvasTex(256, 256, (g, w, h) => {
  const d = g.createImageData(w, h);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
}, false);
noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping; noiseTex.repeat.set(2, 3);
const steamTex = canvasTex(128, 128, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});

/* ---------- flavours ---------- */
const FLAVOURS = [
  { name: 'Rabdi Kesar Pista', desc: 'Thick rabdi with saffron and pistachio. The one everyone starts with.', tags: ['Saffron', 'Pistachio', 'Rabdi'], body: '#F2C76A', a: '#7FAE45', b: '#E8701A', bg: '#FFF1C9', ink: '#8E0B1F', kind: ['nut', 'strand'] },
  { name: 'Paan Kulfi', desc: 'Betel leaf, gulkand and fennel. A sweet, cooling way to end a meal.', tags: ['Betel leaf', 'Gulkand', 'Fennel'], body: '#CFE5AE', a: '#3E7D3A', b: '#C2185B', bg: '#E5F2D3', ink: '#2F5F2B', kind: ['leaf', 'nut'] },
  { name: 'Gulab Kulfi', desc: 'Rose, soft and floral, with a blush of pink in every bite.', tags: ['Rose', 'Cardamom'], body: '#F8C3D2', a: '#E2456C', b: '#FFF4D6', bg: '#FDE2EA', ink: '#B0184A', kind: ['petal', 'petal'] },
  { name: 'Mango Kulfi', desc: 'Ripe mango folded into slow-cooked milk. Summer, on a stick.', tags: ['Ripe mango', 'Milk'], body: '#FFC23E', a: '#FF961C', b: '#FFD978', bg: '#FFE4A0', ink: '#A04A00', kind: ['cube', 'cube'] },
  { name: 'Pineapple Kulfi', desc: 'Bright, tangy and refreshing, with real pineapple pieces.', tags: ['Pineapple', 'Tangy'], body: '#FBE38A', a: '#F2C21B', b: '#5E9E35', bg: '#FFF5BD', ink: '#7A5A00', kind: ['wedge', 'leaf'] },
  { name: 'Chocolate Kulfi', desc: 'For the ones who always pick chocolate. Rich and fudgy.', tags: ['Cocoa', 'Fudgy'], body: '#7A4A2D', a: '#3B1F12', b: '#F3D9B5', bg: '#EAD7C6', ink: '#4A2616', kind: ['chunk', 'chunk'] },
  { name: 'Jamun Kulfi', desc: 'Deep purple and sweet-tart, made with Indian blackberry.', tags: ['Jamun', 'Sweet-tart'], body: '#A15DAE', a: '#3F1653', b: '#D9A9E2', bg: '#ECDDF1', ink: '#5A1F70', kind: ['berry', 'berry'] },
];
const MALAI = { body: '#F3D597', a: '#7FAE45', b: '#E8701A' };

/* ---------- kulfi ---------- */
const kulfiRoot = new THREE.Group(); scene.add(kulfiRoot);
const kulfi = new THREE.Group(); kulfiRoot.add(kulfi);
const barMat = new THREE.MeshPhysicalMaterial({ color: MALAI.body, roughness: .5, sheen: .25, sheenColor: new THREE.Color('#fff'), sheenRoughness: .6, clearcoat: .25, clearcoatRoughness: .6, bumpMap: noiseTex, bumpScale: .5 });
const bar = new THREE.Mesh(new RoundedBoxGeometry(1.3, 2.2, .66, 6, .32), barMat); bar.position.y = .55; kulfi.add(bar);
const woodMat = new THREE.MeshStandardMaterial({ color: '#D9A466', roughness: .85, bumpMap: noiseTex, bumpScale: .3 });
const stick = new THREE.Mesh(new RoundedBoxGeometry(.34, 1.5, .12, 4, .06), woodMat); stick.position.y = -1.05; kulfi.add(stick);
// toppings
const topA = new THREE.MeshStandardMaterial({ color: MALAI.a, roughness: .6 });
const topB = new THREE.MeshStandardMaterial({ color: MALAI.b, roughness: .5 });
const nutGeo = new THREE.DodecahedronGeometry(.08, 0), strandGeo = new THREE.CylinderGeometry(.018, .018, .26, 5);
for (let i = 0; i < 46; i++) {
  const strand = i % 3 === 2;
  const m = new THREE.Mesh(strand ? strandGeo : nutGeo, strand ? topB : topA);
  const face = i % 2 ? 1 : -1;
  const y = .3 + Math.random() * 1.25, x = (Math.random() - .5) * 1.05;
  m.position.set(x, y + .55 - .55, face * .335);
  if (i > 38) m.position.set((Math.random() - .5) * 1, 1.66, (Math.random() - .5) * .5);
  m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
  const q = .7 + Math.random() * .7; m.scale.set(q, q * (strand ? 1 : .45), q * (strand ? 1 : .8));
  kulfi.add(m);
}
const KULFI_H = 3.4;

/* ---------- orbiting ingredients ---------- */
const GEO = {
  nut: new THREE.IcosahedronGeometry(.16, 0), strand: new THREE.CylinderGeometry(.03, .03, .5, 5),
  leaf: new THREE.SphereGeometry(.3, 16, 8), petal: new THREE.SphereGeometry(.26, 16, 8),
  cube: new RoundedBoxGeometry(.32, .32, .32, 3, .07), wedge: new THREE.CylinderGeometry(.24, .24, .14, 3),
  chunk: new RoundedBoxGeometry(.34, .26, .3, 2, .05), berry: new THREE.SphereGeometry(.18, 16, 12), spark: new THREE.OctahedronGeometry(.14, 0),
};
const SQUASH = { leaf: [1, .18, .62], petal: [1, .16, .8], berry: [.9, 1.2, .9] };
function makeOrbit(kinds, colA, colB, n = 18) {
  const g = new THREE.Group(); g.userData.items = [];
  const mA = new THREE.MeshStandardMaterial({ color: colA, roughness: .55 }), mB = new THREE.MeshStandardMaterial({ color: colB, roughness: .5 });
  for (let i = 0; i < n; i++) {
    const k = kinds[i % kinds.length]; const m = new THREE.Mesh(GEO[k], i % 2 ? mB : mA);
    const sq = SQUASH[k]; if (sq) m.scale.set(...sq);
    m.userData = { r: 2.1 + Math.random() * 1.1, a: (i / n) * Math.PI * 2, y: (Math.random() - .5) * 3.2, sp: .25 + Math.random() * .35, rs: new THREE.Vector3(Math.random(), Math.random(), Math.random()), base: m.scale.clone() };
    g.add(m); g.userData.items.push(m);
  }
  g.scale.setScalar(0.001); g.userData.target = 0; kulfiRoot.add(g); return g;
}
const orbits = FLAVOURS.map(f => makeOrbit(f.kind, f.a, f.b));
const visitOrbit = makeOrbit(['spark', 'nut', 'spark'], '#F6B81E', '#FFF4D6', 18);


/* ---------- hero ingredient field ---------- */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bumpy = (o = {}) => ({ roughness: .55, bumpMap: noiseTex, bumpScale: 1.2, ...o });
const tear = (() => { const p = []; for (let i = 0; i <= 24; i++) { const y = -1 + i / 12; const r = Math.sqrt(Math.max(0, 1 - y * y)) * (.35 + .65 * Math.pow((1 - y) / 2, .8)); p.push(new THREE.Vector2(r * .5, y * .5)); } const g = new THREE.LatheGeometry(p, 32); g.rotateZ(Math.PI / 2); return g; })();
const ING = {
  pistachio: () => { const g = new THREE.Group(); const k = new THREE.Mesh(new THREE.SphereGeometry(.3, 32, 20), new THREE.MeshPhysicalMaterial(bumpy({ color: '#9CC25A', clearcoat: .4, clearcoatRoughness: .4 }))); k.scale.set(1, .6, .5); const skin = new THREE.Mesh(new THREE.SphereGeometry(.302, 32, 20, 0, Math.PI * 2, 0, 1.1), new THREE.MeshStandardMaterial(bumpy({ color: '#8C4A63', roughness: .7 }))); skin.scale.copy(k.scale); skin.rotation.z = -1.2; g.add(k, skin); return g; },
  cardamom: () => { const m = new THREE.Mesh(tear, new THREE.MeshStandardMaterial(bumpy({ color: '#A9BF72', roughness: .75, bumpScale: 3 }))); m.scale.set(.52, .28, .28); return m; },
  almond: () => { const m = new THREE.Mesh(tear, new THREE.MeshStandardMaterial(bumpy({ color: '#B57445', roughness: .7, bumpScale: 2.2 }))); m.scale.set(.7, .44, .2); return m; },
  saffron: () => { const pts = [0, 1, 2, 3].map(i => new THREE.Vector3(i * .16, Math.sin(i * 1.3) * .07, Math.cos(i) * .05)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .022, 6), new THREE.MeshStandardMaterial({ color: '#D9420B', roughness: .45 })); return m; },
  petal: () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 16, 0, 1.5, 0, 1.2), new THREE.MeshPhysicalMaterial({ color: '#E95E86', roughness: .45, sheen: 1, sheenColor: new THREE.Color('#ffd1dc'), side: THREE.DoubleSide })); return m; },
  mango: () => new THREE.Mesh(new RoundedBoxGeometry(.4, .4, .4, 4, .08), new THREE.MeshPhysicalMaterial({ color: '#FFA526', roughness: .3, clearcoat: .8, clearcoatRoughness: .2, transmission: .15, thickness: .4 })),
};
const heroField = new THREE.Group(); scene.add(heroField);
const kinds = ['pistachio', 'pistachio', 'cardamom', 'almond', 'saffron', 'saffron', 'petal', 'mango', 'pistachio', 'almond', 'petal', 'cardamom'];
for (let i = 0; i < 26; i++) {
  let nx, ny; do { nx = rnd() - .5; ny = rnd() - .5; } while ((Math.abs(nx) < .17 && ny > -.08) || (Math.abs(nx) < .3 && ny < -.2 && ny > -.42 && rnd() < .7));
  const m = ING[kinds[i % kinds.length]](); const z = rnd() * 4.4 - 3;
  m.userData = { nx, ny, z, s: (.55 + rnd() * .45) * (kinds[i % kinds.length] === 'saffron' ? 1.6 : 1), r0: new THREE.Euler((rnd() - .5) * .9, (rnd() - .5) * .9, rnd() * 6), rs: new THREE.Vector3((rnd() - .5) * .3, (rnd() - .5) * .3, rnd() - .5), ph: rnd() * 6 };
  heroField.add(m);
}

/* ---------- story: kadai of milk ---------- */
function lathe(pts, mat, seg = 64) { return new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), mat); }
const kadai = new THREE.Group(); scene.add(kadai);
const brass = new THREE.MeshStandardMaterial({ color: '#C98B2B', metalness: .85, roughness: .32, side: THREE.DoubleSide });
kadai.add(lathe([[0, -.62], [1.1, -.6], [1.75, -.3], [2.15, .18], [2.3, .42], [2.36, .5], [2.2, .46], [2.02, .2], [1.6, -.22], [1, -.46], [0, -.5]], brass));
const milkMat = new THREE.MeshPhysicalMaterial({ color: '#F9E3B4', roughness: .35, sheen: 1, sheenColor: new THREE.Color('#fff'), emissive: '#3a2a10', emissiveIntensity: .05 });
const milk = new THREE.Mesh(new THREE.CircleGeometry(2.08, 64), milkMat); milk.rotation.x = -Math.PI / 2; milk.position.y = .3; kadai.add(milk);
[-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(.28, .07, 10, 24), brass); h.position.set(s * 2.45, .36, 0); h.rotation.y = Math.PI / 2; kadai.add(h); });
const flameMat = new THREE.MeshStandardMaterial({ color: '#FFB21E', emissive: '#FF6A00', emissiveIntensity: 1.6, roughness: .4 });
const flames = [];
for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.17, .62, 12), flameMat); f.position.set((i - 3) * .3, -1.0, (i % 2) * .15); kadai.add(f); flames.push(f); }
const stove = new THREE.Mesh(new THREE.TorusGeometry(1.1, .1, 10, 40), new THREE.MeshStandardMaterial({ color: '#3b2b2b', metalness: .6, roughness: .5 })); stove.rotation.x = Math.PI / 2; stove.position.y = -1.3; kadai.add(stove);
const steam = [];
for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: .5 })); sp.userData.o = Math.random(); sp.userData.x = (Math.random() - .5) * 2.4; kadai.add(sp); steam.push(sp); }
kadai.userData.fit = [5.2, 3.2];

/* ---------- matka ---------- */
const matka = new THREE.Group(); scene.add(matka);
const clayTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#B4532A'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() > .5 ? '90,30,10' : '230,140,90'},.08)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.fillStyle = '#FFE6B8';
  g.fillRect(0, h * .44, w, 8); g.fillRect(0, h * .62, w, 8);
  for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, h * .48); g.lineTo(x + 16, h * .58); g.lineTo(x + 32, h * .48); g.lineWidth = 5; g.strokeStyle = '#FFE6B8'; g.stroke(); g.beginPath(); g.arc(x + 16, h * .5, 4, 0, 7); g.fill(); }
});
const clay = new THREE.MeshStandardMaterial({ map: clayTex, roughness: .92, side: THREE.DoubleSide });
matka.add(lathe([[0, -1.3], [.85, -1.3], [1.32, -.85], [1.52, -.15], [1.4, .55], [1.02, 1.0], [.92, 1.12], [1.08, 1.22], [1.1, 1.34], [.9, 1.34], [.86, 1.1]], clay));
const fill = new THREE.Mesh(new THREE.CircleGeometry(.88, 48), new THREE.MeshPhysicalMaterial({ color: '#F6DA9B', roughness: .5, sheen: .8, sheenColor: new THREE.Color('#fff') })); fill.rotation.x = -Math.PI / 2; fill.position.y = 1.2; matka.add(fill);
for (let i = 0; i < 26; i++) { const n = new THREE.Mesh(nutGeo, i % 4 ? topA : topB); const a = Math.random() * 6.28, r = Math.random() * .78; n.position.set(Math.cos(a) * r, 1.23, Math.sin(a) * r); n.scale.setScalar(1.4); matka.add(n); }
matka.userData.fit = [3.2, 2.9];

/* ---------- family tubs ---------- */
const tubs = new THREE.Group(); scene.add(tubs);
[['Fruit Cream', '#E2456C'], ['Mango Kulfi', '#FF961C'], ['Rabri Baraf', '#8E0B1F']].forEach(([label, col], i) => {
  const t = new THREE.Group();
  const lab = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#FFF4D6'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, h * .72, w, h * .28); g.fillRect(0, 0, w, h * .08);
    g.fillStyle = '#8E0B1F'; g.font = '900 64px Georgia'; g.textAlign = 'center';
    for (const x of [w * .25, w * .75]) { g.fillText(label, x, h * .52); }
    g.fillStyle = '#FFF4D6'; g.font = '700 30px Arial'; for (const x of [w * .25, w * .75]) g.fillText('KAALE KULFI WALA', x, h * .9);
  });
  lab.wrapS = THREE.RepeatWrapping; lab.offset.x = .62;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.92, .78, 1.15, 48, 1, true), [new THREE.MeshStandardMaterial({ map: lab, roughness: .5, side: THREE.DoubleSide })]);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(.78, 40), new THREE.MeshStandardMaterial({ color: '#FFF4D6' })); bottom.rotation.x = Math.PI / 2; bottom.position.y = -.575;
  const lid = new THREE.Mesh(new RoundedBoxGeometry(2.02, .2, 2.02, 2, .09), new THREE.MeshStandardMaterial({ color: col, roughness: .4 }));
  lid.geometry = new THREE.CylinderGeometry(.98, .98, .2, 48); lid.position.y = .66;
  t.add(body, bottom, lid);
  t.position.set((i - 1) * 2.15, i === 1 ? .25 : -.1, i === 1 ? .5 : 0); t.rotation.set(.12, (i - 1) * -.35, (i - 1) * .06);
  t.userData.bob = i * 1.7; tubs.add(t);
});
tubs.userData.fit = [6.4, 2.2];

/* ---------- falooda glass ---------- */
const glassG = new THREE.Group(); scene.add(glassG);
const glassMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: .06, thickness: .25, ior: 1.4, transparent: true, opacity: 1, side: THREE.DoubleSide });
glassG.add(lathe([[0, -1.8], [.62, -1.8], [.7, -1.7], [.78, 1.35], [.92, 1.62], [.86, 1.62], [.72, 1.35], [.64, -1.62], [0, -1.62]], glassMat, 64));
const seedsTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#F4E6CC'; g.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { g.fillStyle = '#2b2b2b'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2.2, 1.6, Math.random() * 3, 0, 7); g.fill(); } });
const noodlesTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#FBEFD8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(200,160,120,.5)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.bezierCurveTo(Math.random() * w, h * .3, Math.random() * w, h * .7, Math.random() * w, h); g.stroke(); } });
[[-1.6, -1.0, { color: '#D8325A' }], [-1.0, -.35, { map: noodlesTex }], [-.35, -.05, { map: seedsTex }], [-.05, .85, { color: '#F7C9D2' }], [.85, 1.22, { color: '#F3DB9F' }]].forEach(([y0, y1, m]) => {
  const r0 = .62 + (y0 + 1.6) * .045, r1 = .62 + (y1 + 1.6) * .045;
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, 40), new THREE.MeshStandardMaterial({ roughness: .55, ...m })); c.position.y = (y0 + y1) / 2; glassG.add(c);
});
const cherry = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#C8102E', roughness: .2, clearcoat: 1 })); cherry.position.set(.38, 1.42, .2); glassG.add(cherry);
for (let i = 0; i < 18; i++) { const n = new THREE.Mesh(nutGeo, topA); const a = Math.random() * 6.28, r = Math.random() * .6; n.position.set(Math.cos(a) * r, 1.25, Math.sin(a) * r); n.scale.setScalar(1.3); glassG.add(n); }
const strawTex = canvasTex(64, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) { g.fillStyle = '#fff'; g.fillRect(0, y, w, 16); g.fillStyle = '#E2456C'; g.fillRect(0, y + 16, w, 16); } });
strawTex.wrapS = strawTex.wrapT = THREE.RepeatWrapping; strawTex.repeat.set(1, 4); strawTex.rotation = .4;
const straw = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 3.6, 16), new THREE.MeshStandardMaterial({ map: strawTex, roughness: .4 })); straw.position.set(-.35, .9, -.1); straw.rotation.z = .28; glassG.add(straw);
glassG.userData.fit = [2, 3.8];

/* ---------- sections ---------- */
const S = {};
document.querySelectorAll('[data-scene]').forEach(el => { S[el.dataset.scene] = { el, slot: el.querySelector('.slot') }; });
const order = ['hero', 'story', 'flavours', 'matka', 'family', 'falooda', 'visit'];
const props = { story: kadai, matka, family: tubs, falooda: glassG };
// kulfi pose per section: offset (fraction of slot), size (fraction of slot height), tilt, flip
const POSE = {
  hero: { ox: 0, oy: 0, size: .96, tilt: -.08, spin: false },
  story: { ox: .02, oy: .24, size: .42, tilt: .5, spin: true },
  flavours: { ox: 0, oy: 0, size: .66, tilt: -.12, spin: true },
  matka: { ox: 0, oy: .1, size: .5, tilt: Math.PI - .08, spin: true },
  family: { ox: 0, oy: .3, size: .36, tilt: -.3, spin: true },
  falooda: { ox: .02, oy: .36, size: .34, tilt: .06, spin: true },
  visit: { ox: 0, oy: 0, size: .7, tilt: .2, spin: true },
};
const PROP_POSE = { story: { oy: -.2, fw: .9, fh: .48 }, matka: { oy: -.18, fw: .7, fh: .52 }, family: { oy: -.16, fw: .95, fh: .5 }, falooda: { oy: -.1, fw: .5, fh: .6 } };

let vw = innerWidth, vh = innerHeight, WH = 1, WW = 1;
function resize() {
  vw = innerWidth; vh = innerHeight; renderer.setSize(vw, vh, false);
  camera.aspect = vw / vh; camera.updateProjectionMatrix();
  WH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); WW = WH * camera.aspect;
}
addEventListener('resize', resize); resize();
const toWorld = (x, y) => [(x / vw - .5) * WW, -(y / vh - .5) * WH];
const slotBox = (slot) => { const r = slot.getBoundingClientRect(); const [x, y] = toWorld(r.left + r.width / 2, r.top + r.height / 2); return { x, y, w: r.width / vw * WW, h: r.height / vh * WH, cy: r.top + r.height / 2 }; };

/* ---------- flavours UI ---------- */
const fnames = document.getElementById('fnames'), fname = document.getElementById('fname'), fdesc = document.getElementById('fdesc'), ftags = document.getElementById('ftags'), fcount = document.getElementById('fcount');
FLAVOURS.forEach((f, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = f.name.replace(' Kulfi', '');
  b.addEventListener('click', () => { const el = S.flavours.el; const top = el.offsetTop + (el.offsetHeight - vh) * ((i + .5) / FLAVOURS.length); scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' }); });
  fnames.appendChild(b);
});
let fIdx = -1;
function setFlavour(i) {
  if (i === fIdx) return; fIdx = i; const f = FLAVOURS[i];
  fname.textContent = f.name; fdesc.textContent = f.desc; fcount.textContent = `0${i + 1} / 0${FLAVOURS.length}`;
  ftags.innerHTML = f.tags.map(t => `<span>${t}</span>`).join('');
  [fname, fdesc].forEach(e => { e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); });
  S.flavours.el.style.setProperty('--fbg', f.bg); S.flavours.el.style.setProperty('--fink', f.ink);
  [...fnames.children].forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
}
setFlavour(0);

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: .25 });
document.querySelectorAll('.sec').forEach(s => io.observe(s));

/* ---------- loop ---------- */
const mouse = { x: 0, y: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / vw - .5; mouse.y = e.clientY / vh - .5; });
const cur = { x: 2, y: 9, s: .1, tilt: 0 };
const colBody = new THREE.Color(MALAI.body), colA = new THREE.Color(MALAI.a), colB = new THREE.Color(MALAI.b);
let spin = 0, last = performance.now(), t = 0;
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const backOut = x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
  // current section = the one whose box contains the viewport centre
  let active = 'hero';
  for (const k of order) { const r = S[k].el.getBoundingClientRect(); if (r.top <= vh * .5 && r.bottom > vh * .5) active = k; }
  const box = slotBox(S[active].slot), P = POSE[active];
  // flavour index
  let flav = null;
  if (active === 'flavours') { const r = S.flavours.el.getBoundingClientRect(); const p = THREE.MathUtils.clamp(-r.top / (r.height - vh), 0, .999); flav = Math.floor(p * FLAVOURS.length); setFlavour(flav); }

  // kulfi target
  const tx = box.x + P.ox * box.w, ty = box.y + P.oy * box.h, ts = box.h * P.size * (active === 'hero' && vw < 860 ? .8 : 1) / KULFI_H;
  const k = reduce || location.search.includes('snap') ? 60 : 5;
  const dx = tx - cur.x, dy = ty - cur.y;
  cur.x += dx * ease(k, dt); cur.y += dy * ease(k, dt); cur.s += (ts - cur.s) * ease(k, dt);
  cur.tilt += (P.tilt - cur.tilt) * ease(4, dt);
  const travel = Math.min(1, Math.hypot(dx, dy) / 3);
  kulfiRoot.position.set(cur.x, cur.y + (reduce ? 0 : Math.sin(t * 1.6) * .05 * cur.s * 4), 0);
  kulfiRoot.scale.setScalar(cur.s);
  if (!reduce) spin += dt * (P.spin ? .6 + travel * 6 : travel * 6);
  if (!P.spin) { const tw = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; spin += (tw - spin) * ease(3, dt); }
  const sway = P.spin || reduce ? 0 : Math.sin(t * .7) * .28;
  kulfi.rotation.set(-mouse.y * .25 + travel * .4 + (P.spin ? 0 : .08), spin + sway + mouse.x * .45, cur.tilt + Math.sin(t * .9) * .05);

  // colours
  const tgt = flav !== null ? FLAVOURS[flav] : active === 'falooda' ? { body: '#F9CAD5', a: '#7FAE45', b: '#E2456C' } : active === 'family' ? { body: '#FFC23E', a: '#FF961C', b: '#FFF0CC' } : MALAI;
  colBody.lerp(new THREE.Color(tgt.body), ease(5, dt)); colA.lerp(new THREE.Color(tgt.a), ease(5, dt)); colB.lerp(new THREE.Color(tgt.b), ease(5, dt));
  barMat.color.copy(colBody); topA.color.copy(colA); topB.color.copy(colB);

  // orbits
  orbits.forEach((o, i) => o.userData.target = flav === i ? 1 : 0);
  visitOrbit.userData.target = active === 'visit' ? 1 : 0;
  for (const o of [...orbits, visitOrbit]) {
    const s = o.scale.x + (o.userData.target - o.scale.x) * ease(6, dt); o.scale.setScalar(Math.max(.001, s)); o.visible = s > .01;
    if (!o.visible) continue;
    for (const m of o.userData.items) { const u = m.userData; const a = u.a + t * u.sp * (reduce ? 0 : 1); m.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + u.a) * .15, Math.sin(a) * u.r * .7); if (!reduce) m.rotation.set(m.rotation.x + u.rs.x * dt, m.rotation.y + u.rs.y * dt, m.rotation.z + u.rs.z * dt); }
  }


  // hero field
  { const r = S.hero.el.getBoundingClientRect(); heroField.visible = r.bottom > 0;
    if (heroField.visible) { const [cx, cy] = toWorld(r.left + r.width / 2, r.top + r.height / 2); const w = r.width / vw * WW, h = r.height / vh * WH, scrolled = -r.top / vh * WH;
      const intro = Math.min(1, t / 1.4), pop = reduce ? 1 : backOut(intro);
      heroField.children.forEach((m, i) => { const u = m.userData, depth = 1 + u.z * .12;
        m.position.set(cx + u.nx * w * 1.04 + mouse.x * u.z * .18, cy - u.ny * h + scrolled * (depth - 1) * 1.2 + (reduce ? 0 : Math.sin(t * .8 + u.ph) * .12) - mouse.y * u.z * .1, u.z);
        m.scale.setScalar(Math.max(.001, u.s * pop * Math.min(1, WW / 9)));
        m.rotation.set(u.r0.x + (reduce ? 0 : t * u.rs.x * .6), u.r0.y + (reduce ? 0 : t * u.rs.y * .6), u.r0.z + (reduce ? 0 : t * u.rs.z * .4)); }); } }

  // props follow their section slot
  for (const [name, obj] of Object.entries(props)) {
    const b = slotBox(S[name].slot), pp = PROP_POSE[name], [fw, fh] = obj.userData.fit;
    const d = Math.abs(b.cy - vh / 2) / vh; const appear = THREE.MathUtils.clamp(1.5 - d * 1.7, 0, 1);
    obj.visible = appear > 0.001;
    if (!obj.visible) continue;
    const sc = Math.min(b.w * pp.fw / fw, b.h * pp.fh / fh) * (reduce ? (appear > 0 ? 1 : 0) : backOut(appear));
    obj.scale.setScalar(Math.max(.001, sc));
    obj.position.set(b.x, b.y + pp.oy * b.h, -0.5);
    obj.rotation.set(.32, (reduce ? 0 : Math.sin(t * .4) * .25) + (name === 'falooda' ? .3 : 0), 0);
  }
  tubs.children.forEach(c => { c.position.y = (c.position.x === 0 ? .25 : -.1) + (reduce ? 0 : Math.sin(t * 1.4 + c.userData.bob) * .08); });
  flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 9 + i * 1.3) * .22; });
  steam.forEach(s => { const p = (t * .25 + s.userData.o) % 1; s.position.set(s.userData.x + Math.sin(t + s.userData.o * 9) * .2, .4 + p * 2.6, 0); s.scale.setScalar(.8 + p * 1.4); s.material.opacity = Math.sin(p * Math.PI) * .45; });

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
