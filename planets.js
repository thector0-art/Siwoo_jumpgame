// 우주 점프맵: 행성 10개 테마와 모양(소품·보스·펫·모자·로켓) 모음
// 새 행성을 만들려면 PLANETS에 한 덩어리를 추가하고, 소품은 PROPS에 부품 목록으로 적으면 돼요.
// 소품은 부품을 하나로 합쳐서 그리기 때문에 많이 놓아도 느려지지 않아요.
window.PlanetKit = (() => {
  const T = THREE;

  // ---------- 부품 만들기 ----------
  // o: { s: [가로,세로,깊이 배율], r: [회전 x,y,z], g: 1이면 빛남 }
  const part = (geo, c, x, y, z, o = {}) => ({ geo, c, x, y, z, o });
  const ball = (r, c, x = 0, y = 0, z = 0, o) => part(new T.SphereGeometry(r, 18, 13), c, x, y, z, o);
  const cone = (r, h, c, x = 0, y = 0, z = 0, o = {}) => part(new T.ConeGeometry(r, h, o.n || 14), c, x, y, z, o);
  const tube = (r1, r2, h, c, x = 0, y = 0, z = 0, o = {}) => part(new T.CylinderGeometry(r1, r2, h, o.n || 14), c, x, y, z, o);
  const box = (w, h, d, c, x = 0, y = 0, z = 0, o) => part(new T.BoxGeometry(w, h, d), c, x, y, z, o);
  const ring = (R, t, c, x = 0, y = 0, z = 0, o = {}) => part(new T.TorusGeometry(R, t, 10, o.n || 28, o.arc || Math.PI * 2), c, x, y, z, o);
  const gem = (r, c, x = 0, y = 0, z = 0, o) => part(new T.OctahedronGeometry(r), c, x, y, z, o);
  const rock = (r, c, x = 0, y = 0, z = 0, o) => part(new T.DodecahedronGeometry(r), c, x, y, z, o);

  const mt = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), vp = new T.Vector3(), vs = new T.Vector3(), colr = new T.Color();
  function bake(list) {
    if (!list.length) return null;
    const gs = list.map(p => {
      const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
      const s = p.o.s || [1, 1, 1], r = p.o.r || [0, 0, 0];
      mt.compose(vp.set(p.x, p.y, p.z), qt.setFromEuler(eu.set(r[0], r[1], r[2])), vs.set(s[0], s[1], s[2]));
      g.applyMatrix4(mt); g.deleteAttribute('uv'); g.clearGroups();
      const n = g.attributes.position.count, a = new Float32Array(n * 3), k = p.o.g ? 1.7 : 1;
      colr.set(p.c); for (let i = 0; i < n; i++) { a[i * 3] = colr.r * k; a[i * 3 + 1] = colr.g * k; a[i * 3 + 2] = colr.b * k; }
      g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
    });
    return T.mergeGeometries(gs);
  }
  const bakeProp = parts => ({ solid: bake(parts.filter(p => !p.o.g)), glow: bake(parts.filter(p => p.o.g)) });
  const solidMat = (o = {}) => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.6 }, o));
  const glowMat = (o = {}) => new T.MeshBasicMaterial(Object.assign({ vertexColors: true }, o));
  // 부품 목록 → 한 덩어리 모양
  function model(parts, o) {
    const g = new T.Group(), b = bakeProp(parts);
    if (b.solid) { const m = new T.Mesh(b.solid, solidMat(o)); m.castShadow = true; m.receiveShadow = true; g.add(m); }
    if (b.glow) g.add(new T.Mesh(b.glow, glowMat()));
    return g;
  }

  // ---------- 소품 ----------
  const eyes = (x, y, z, r = 0.12, d = 0.02) => [-1, 1].flatMap(s => [ball(r, 0x15151f, s * x, y, z, { s: [1, 1.25, 0.6] }), ball(r * 0.35, 0xffffff, s * x + r * 0.3, y + r * 0.45, z + r * 0.55 + d)]);
  const PROPS = {
    // 풀잎 별
    tree: [tube(0.25, 0.38, 2, 0x7a5230, 0, 1, 0), ball(1.3, 0x3fae4f, 0, 2.9, 0), ball(0.95, 0x57c763, 0.7, 2.4, 0.4), ball(0.9, 0x348f45, -0.7, 2.5, -0.2), ball(0.7, 0x74dc78, 0.1, 3.9, 0.1)],
    pine: [tube(0.2, 0.3, 1.2, 0x6d4c33, 0, 0.6, 0), cone(1.4, 1.9, 0x2f8f57, 0, 1.9, 0), cone(1.1, 1.7, 0x3da868, 0, 2.9, 0), cone(0.75, 1.5, 0x54c07c, 0, 3.8, 0)],
    flower: [tube(0.05, 0.05, 0.9, 0x3f9f45, 0, 0.45, 0), ...[0, 1, 2, 3, 4].map(k => ball(0.2, 0xff8fc4, Math.cos(k * 1.257) * 0.24, 0.95, Math.sin(k * 1.257) * 0.24, { s: [1, 0.5, 1] })), ball(0.15, 0xffd84d, 0, 1.02, 0)],
    isle: [part(new T.ConeGeometry(2.6, 3.8, 9), 0x8a6242, 0, -2, 0, { r: [Math.PI, 0, 0] }), tube(2.7, 2.6, 0.5, 0x68c04f, 0, 0, 0, { n: 9 }), tube(0.15, 0.22, 1.2, 0x7a5230, 0.5, 0.8, 0.2), ball(0.9, 0x46b357, 0.5, 1.9, 0.2), ball(0.6, 0x63cf6c, 1, 1.6, 0.5), rock(0.4, 0xa7adb5, -1.1, 0.4, 0.5)],
    windmill: [part(new T.ConeGeometry(2.2, 3, 9), 0x8a6242, 0, -1.6, 0, { r: [Math.PI, 0, 0] }), tube(2.3, 2.2, 0.4, 0x7ccd55, 0, 0, 0, { n: 9 }), tube(0.6, 0.95, 2.6, 0xfff2dc, 0, 1.5, 0), cone(0.85, 1, 0xe85d4a, 0, 3.3, 0), ...[0, 1, 2, 3].map(k => box(0.35, 1.7, 0.06, 0xffffff, Math.sin(k * 1.571 + 0.5) * 0.95, 2.6 + Math.cos(k * 1.571 + 0.5) * 0.95, 0.95, { r: [0, 0, -(k * 1.571 + 0.5)] }))],
    // 사탕 별
    lollipop: [tube(0.12, 0.12, 2.6, 0xffffff, 0, 1.3, 0), tube(1.05, 1.05, 0.35, 0xff5fa2, 0, 3.2, 0, { r: [Math.PI / 2, 0, 0], n: 30 }), ring(0.72, 0.11, 0xffffff, 0, 3.2, 0.17), ring(0.36, 0.1, 0xffe14d, 0, 3.2, 0.18), ring(0.72, 0.11, 0xffffff, 0, 3.2, -0.17), ring(0.36, 0.1, 0xffe14d, 0, 3.2, -0.18)],
    cane: [tube(0.17, 0.17, 2.4, 0xffffff, 0, 1.2, 0), ...[0, 1, 2, 3].map(k => tube(0.19, 0.19, 0.26, 0xf0354f, 0, 0.3 + k * 0.58, 0)), ring(0.45, 0.17, 0xf0354f, 0.45, 2.4, 0, { arc: Math.PI })],
    gumdrop: [ball(0.8, 0x8fe388, 0, 0.2, 0, { s: [1, 1.15, 1] }), ...[0, 1, 2, 3, 4, 5].map(k => ball(0.06, 0xffffff, Math.cos(k * 1.9) * 0.66, 0.5 + (k % 3) * 0.16, Math.sin(k * 1.9) * 0.66))],
    donut: [ring(1.5, 0.72, 0xe0a565, 0, 0, 0), ring(1.5, 0.66, 0xff86b8, 0, 0, 0.16), ...Array.from({ length: 16 }, (_, k) => box(0.1, 0.34, 0.1, [0xffffff, 0xffe14d, 0x6fd3ff, 0x8fe388][k % 4], Math.cos(k * 0.393) * (1.35 + (k % 3) * 0.16), Math.sin(k * 0.393) * (1.35 + (k % 3) * 0.16), 0.78, { r: [0, 0, k * 1.3] }))],
    cupcake: [tube(1.3, 0.95, 1.3, 0xffb347, 0, -0.6, 0, { n: 20 }), ball(1.35, 0xfff0f6, 0, 0.3, 0, { s: [1, 0.6, 1] }), ball(1, 0xffc6de, 0, 0.9, 0, { s: [1, 0.6, 1] }), ball(0.6, 0xfff0f6, 0, 1.4, 0, { s: [1, 0.7, 1] }), ball(0.27, 0xe5213f, 0, 1.95, 0)],
    // 공룡 별
    palm: [...[0, 1, 2, 3].map(k => tube(0.2, 0.25, 0.85, 0xa3764b, k * k * 0.07, 0.4 + k * 0.75, 0, { r: [0, 0, -0.1 * k] })), ...[0, 1, 2, 3, 4, 5].map(k => ball(0.9, k % 2 ? 0x3e9e49 : 0x58bb56, 0.68 + Math.cos(k * 1.047) * 0.85, 3.25, Math.sin(k * 1.047) * 0.85, { s: [1, 0.14, 0.32], r: [0, -k * 1.047, -0.35] })), ball(0.17, 0x7a4f2a, 0.85, 3, 0.2), ball(0.17, 0x7a4f2a, 0.5, 3, -0.2)],
    dino: [ball(0.95, 0x67c45e, 0, 1.2, 0, { s: [1.35, 1, 0.9] }), tube(0.24, 0.4, 1.9, 0x67c45e, 1.25, 2.3, 0, { r: [0, 0, -0.35] }), ball(0.42, 0x67c45e, 1.72, 3.3, 0, { s: [1.3, 1, 1] }), ball(0.07, 0x111111, 1.95, 3.42, 0.3), ball(0.07, 0x111111, 1.95, 3.42, -0.3), cone(0.4, 1.9, 0x67c45e, -1.8, 1.15, 0, { r: [0, 0, 1.75] }), ...[[-0.6, 0.4], [-0.6, -0.4], [0.6, 0.4], [0.6, -0.4]].map(a => tube(0.22, 0.24, 0.9, 0x4fa94a, a[0], 0.45, a[1])), ...[0, 1, 2, 3].map(k => cone(0.16, 0.36, 0xffa94d, -0.9 + k * 0.5, 2.15 - Math.abs(k - 1.4) * 0.12, 0, { n: 4 }))],
    egg: [ball(0.7, 0xfff4d9, 0, 0.75, 0, { s: [1, 1.3, 1] }), ball(0.2, 0x7ed0a0, 0.35, 1, 0.5, { s: [1, 1, 0.4] }), ball(0.16, 0x7ed0a0, -0.4, 0.6, 0.48, { s: [1, 1, 0.4] }), ball(0.13, 0x7ed0a0, 0.02, 0.4, 0.63, { s: [1, 1, 0.4] })],
    volcano: [tube(2, 7, 7, 0x7d5644, 0, 3.5, 0, { n: 10 }), tube(1.75, 2, 0.5, 0xff6a1f, 0, 6.95, 0, { g: 1, n: 10 }), box(0.7, 4, 0.3, 0xff6a1f, 0, 5.2, 3.45, { r: [-0.62, 0, 0], g: 1 })],
    ptero: [ball(0.6, 0xe08c4a, 0, 0, 0, { s: [0.7, 0.7, 1.5] }), ...[-1, 1].map(s => part(new T.ConeGeometry(0.8, 2.6, 3), 0xf2ad6a, s * 1.5, 0.15, 0, { s: [1, 1, 0.12], r: [Math.PI / 2, 0, -s * Math.PI / 2] })), cone(0.22, 1, 0xffd08a, 0, 0.1, 1.35, { r: [Math.PI / 2, 0, 0] }), cone(0.18, 0.8, 0xd0533a, 0, 0.5, 0.35, { r: [-1, 0, 0] })],
    jungle: [part(new T.ConeGeometry(2.8, 4, 8), 0x7b5a3c, 0, -2.1, 0, { r: [Math.PI, 0, 0] }), tube(2.9, 2.8, 0.6, 0x4e9f3d, 0, 0, 0, { n: 8 }), ...[0, 1, 2].map(k => cone(0.7, 1.8, [0x2f7d3b, 0x3f9a4a, 0x68b84f][k], Math.cos(k * 2.1) * 1.2, 1.1, Math.sin(k * 2.1) * 1.2)), tube(0.35, 0.35, 1.6, 0x9ee8ff, 0.2, -0.6, 2.72, { s: [1.5, 1.4, 0.25] })],
    // 얼음 별
    snowpine: [tube(0.2, 0.3, 1, 0x6b5a55, 0, 0.5, 0), cone(1.35, 1.7, 0x4f9aa8, 0, 1.7, 0), cone(1.2, 0.8, 0xffffff, 0, 2.2, 0), cone(1, 1.5, 0x4f9aa8, 0, 2.7, 0), cone(0.85, 0.7, 0xffffff, 0, 3.15, 0), cone(0.6, 1.2, 0xffffff, 0, 3.8, 0)],
    snowman: [ball(0.8, 0xffffff, 0, 0.7, 0), ball(0.58, 0xffffff, 0, 1.75, 0), ball(0.42, 0xffffff, 0, 2.55, 0), ...eyes(0.15, 2.62, 0.38, 0.06), cone(0.08, 0.42, 0xff8a2a, 0, 2.5, 0.58, { r: [Math.PI / 2, 0, 0] }), ring(0.36, 0.11, 0xe64552, 0, 2.2, 0, { r: [Math.PI / 2, 0, 0] }), tube(0.3, 0.3, 0.42, 0x39406b, 0, 3.12, 0), tube(0.48, 0.48, 0.07, 0x39406b, 0, 2.92, 0)],
    crystal: [cone(0.5, 2.4, 0x9ee9ff, 0, 1.1, 0, { n: 6 }), cone(0.34, 1.6, 0xc9f4ff, 0.55, 0.7, 0.1, { n: 6, r: [0, 0, -0.35] }), cone(0.3, 1.4, 0x7cd0ff, -0.5, 0.6, 0.15, { n: 6, r: [0, 0, 0.4] })],
    igloo: [tube(2.6, 2.2, 0.7, 0xdff5ff, 0, -0.3, 0, { n: 10 }), part(new T.ConeGeometry(2.2, 2.6, 10), 0xa9dcf5, 0, -1.9, 0, { r: [Math.PI, 0, 0] }), ball(1.4, 0xffffff, 0, 0.1, 0), tube(0.6, 0.6, 1.2, 0xe8f7ff, 0, 0.35, 1.3, { r: [Math.PI / 2, 0, 0] }), tube(0.42, 0.42, 1.24, 0x2f4d78, 0, 0.33, 1.32, { r: [Math.PI / 2, 0, 0] })],
    flake: [0, 1, 2].flatMap(k => [box(0.14, 3, 0.14, 0xdff7ff, 0, 0, 0, { r: [0, 0, k * 1.047], g: 1 }), box(0.1, 0.8, 0.1, 0xdff7ff, Math.sin(k * 1.047) * -1, Math.cos(k * 1.047), 0, { r: [0, 0, k * 1.047 + 0.8], g: 1 }), box(0.1, 0.8, 0.1, 0xdff7ff, Math.sin(k * 1.047), -Math.cos(k * 1.047), 0, { r: [0, 0, k * 1.047 + 0.8], g: 1 })]),
    // 바닷속 별
    coral: [tube(0.14, 0.24, 1.6, 0xff7a6b, 0, 0.8, 0), ...[-1, 1].flatMap(s => [tube(0.11, 0.15, 1.1, 0xff7a6b, s * 0.42, 1.4, 0, { r: [0, 0, -s * 0.75] }), ball(0.17, 0xffb3a1, s * 0.82, 1.82, 0)]), ball(0.2, 0xffb3a1, 0, 1.68, 0)],
    weed: [0, 1, 2].map(k => ball(0.24, [0x2faf7b, 0x52cf8e, 0x1f8a68][k], (k - 1) * 0.35, 1.2 + k * 0.25, (k % 2) * 0.3, { s: [0.8, 6 + k, 0.35], r: [0, k, (k - 1) * 0.16] })),
    shell: [...[-2, -1, 0, 1, 2].map(k => ball(0.4, k % 2 ? 0xffd3e2 : 0xffa6c5, k * 0.26, 0.5 - Math.abs(k) * 0.06, 0, { s: [0.45, 1.3, 0.5], r: [0, 0, -k * 0.28] })), ball(0.2, 0xffffff, 0, 0.25, 0.32, { g: 1 })],
    fish: [ball(0.9, 0xff9d3c, 0, 0, 0, { s: [0.55, 0.9, 1.25] }), ball(0.92, 0xffffff, 0, 0, 0.2, { s: [0.55, 0.88, 0.22] }), cone(0.75, 1, 0xff7b2e, 0, 0, -1.4, { r: [Math.PI / 2, 0, 0], s: [0.2, 1, 1] }), cone(0.4, 0.7, 0xff7b2e, 0, 0.95, -0.1, { s: [0.2, 1, 1] }), ...[-1, 1].flatMap(s => [ball(0.2, 0xffffff, s * 0.4, 0.2, 0.75), ball(0.11, 0x111111, s * 0.53, 0.22, 0.85)])],
    whale: [ball(2.2, 0x4b8fd9, 0, 0, 0, { s: [0.9, 0.8, 1.6] }), ball(2.1, 0xeaf6ff, 0, -0.45, 0.35, { s: [0.85, 0.66, 1.45] }), cone(0.9, 1.8, 0x4b8fd9, 0, 0.2, -3.7, { r: [-1.6, 0, 0] }), ...[-1, 1].flatMap(s => [ball(0.8, 0x4b8fd9, s * 0.8, 0.55, -4.6, { s: [1.1, 0.2, 0.6], r: [0, -s * 0.5, 0] }), ball(0.17, 0x111111, s * 1.66, 0.25, 1.9), ball(0.8, 0x3f7fc6, s * 2, -0.7, 0.6, { s: [1, 0.2, 0.6], r: [0, 0, -s * 0.5] })])],
    jelly: [part(new T.SphereGeometry(1, 20, 10, 0, 6.284, 0, Math.PI / 2), 0xd99bff, 0, 0, 0, { g: 1 }), ...[0, 1, 2, 3, 4].map(k => tube(0.05, 0.03, 1.7, 0xf2ccff, Math.cos(k * 1.257) * 0.6, -0.85, Math.sin(k * 1.257) * 0.6, { g: 1 }))],
    // 용암 별
    spike: [cone(0.85, 3, 0x493338, 0, 1.4, 0, { n: 6 }), cone(0.5, 1.7, 0x5d3f42, 0.8, 0.8, 0.2, { n: 5, r: [0, 0, -0.25] }), tube(0.06, 0.12, 1.5, 0xff7a1c, 0.12, 1, 0.62, { r: [-0.27, 0, 0], g: 1 })],
    ember: [rock(0.75, 0x3c2a2e, 0, 0.4, 0), rock(0.45, 0xff8a2a, 0.45, 0.5, 0.4, { g: 1 }), rock(0.4, 0x58383a, -0.6, 0.25, 0.3)],
    lavaisle: [part(new T.ConeGeometry(2.6, 4, 7), 0x3f2c31, 0, -2.1, 0, { r: [Math.PI, 0, 0] }), tube(2.7, 2.6, 0.5, 0x5a3b3d, 0, 0, 0, { n: 7 }), tube(1.5, 1.5, 0.12, 0xff7b1f, 0.2, 0.28, 0, { n: 9, g: 1 }), cone(0.6, 1.6, 0x4a3035, -1.5, 0.9, 0.7, { n: 6 }), tube(0.2, 0.3, 2.4, 0xff9a2e, 1.5, -1, 1.7, { g: 1 })],
    fireball: [ball(0.9, 0xffa531, 0, 0, 0, { g: 1 }), cone(0.7, 1.7, 0xff5a1f, 0, 1, 0, { g: 1 }), ...eyes(0.3, 0.1, 0.82, 0.13), ball(0.13, 0x661100, 0, -0.25, 0.86, { s: [1.6, 0.6, 0.5] })],
    // 장난감 별
    blocks: [box(1.3, 1.3, 1.3, 0xef4f4f, 0, 0.65, 0), box(1.2, 1.2, 1.2, 0x3f8cff, 1.05, 0.6, 0.5, { r: [0, 0.4, 0] }), box(1.1, 1.1, 1.1, 0xffcf3f, 0.45, 1.8, 0.2, { r: [0, 0.7, 0] })],
    pencil: [tube(0.32, 0.32, 3, 0xffc93c, 0, 1.6, 0, { n: 6 }), cone(0.32, 0.7, 0xf4d5a6, 0, 3.45, 0, { n: 6 }), cone(0.12, 0.27, 0x333333, 0, 3.68, 0), tube(0.33, 0.33, 0.25, 0xb9c2cc, 0, 0.2, 0), tube(0.33, 0.33, 0.35, 0xff8aa5, 0, -0.05, 0)],
    top: [cone(1, 1.3, 0x7c5cff, 0, 0.75, 0, { r: [Math.PI, 0, 0], n: 24 }), tube(1.02, 1.02, 0.3, 0xffd23f, 0, 1.5, 0, { n: 24 }), tube(0.6, 1, 0.35, 0xff5f8d, 0, 1.8, 0, { n: 24 }), tube(0.1, 0.1, 0.8, 0xffffff, 0, 2.3, 0)],
    train: [box(2.6, 1, 1.2, 0xe94b4b, 0, 0, 0), box(1.1, 1.2, 1.25, 0x3a7bff, -0.85, 1, 0), box(1.35, 0.2, 1.45, 0xffd23f, -0.85, 1.7, 0), tube(0.24, 0.17, 0.75, 0x333a55, 0.85, 0.85, 0), ball(0.24, 0xffef99, 1.35, 0.1, 0, { g: 1 }), ...[-0.8, 0.1, 0.95].flatMap(x => [-1, 1].map(s => tube(0.36, 0.36, 0.2, 0x2c3350, x, -0.55, s * 0.62, { r: [Math.PI / 2, 0, 0] })))],
    balloons: [[-0.8, 0, 0xff5d73], [0.75, 0.3, 0x4fb3ff], [0, 1.3, 0xffd23f]].flatMap(b => [ball(0.78, b[2], b[0], b[1], 0, { s: [1, 1.2, 1] }), tube(0.02, 0.02, 2.4, 0xffffff, b[0] / 2, b[1] - 2, 0, { r: [0, 0, -b[0] * 0.35] })]).concat([box(0.7, 0.6, 0.7, 0xb77a45, 0, -3, 0)]),
    // 버섯 별
    shroom: [tube(0.28, 0.42, 1.7, 0xf6ead8, 0, 0.85, 0), part(new T.SphereGeometry(1.25, 22, 10, 0, 6.284, 0, Math.PI / 2), 0x7a4fff, 0, 1.55, 0, { s: [1, 0.85, 1] }), ...[0, 1, 2, 3, 4].map(k => ball(0.17, 0x9dfff1, Math.cos(k * 1.257) * 0.86, 2.18, Math.sin(k * 1.257) * 0.86, { g: 1 })), ball(0.2, 0x9dfff1, 0, 2.6, 0, { g: 1 })],
    minishroom: [tube(0.13, 0.18, 0.7, 0xf6ead8, 0, 0.35, 0), part(new T.SphereGeometry(0.5, 16, 8, 0, 6.284, 0, Math.PI / 2), 0x43e6c5, 0, 0.62, 0, { g: 1 })],
    fern: [0, 1, 2, 3, 4].map(k => ball(0.2, k % 2 ? 0x2a6f8f : 0x3796a6, Math.cos(k * 1.257) * 0.5, 0.6, Math.sin(k * 1.257) * 0.5, { s: [0.6, 3.6, 0.3], r: [Math.sin(k * 1.257) * 0.6, 0, -Math.cos(k * 1.257) * 0.6] })),
    glowisle: [part(new T.ConeGeometry(2.4, 3.6, 8), 0x3b2f66, 0, -1.9, 0, { r: [Math.PI, 0, 0] }), tube(2.5, 2.4, 0.5, 0x3a7f86, 0, 0, 0, { n: 8 }), tube(0.22, 0.32, 1.5, 0xf6ead8, 0.4, 0.95, 0), part(new T.SphereGeometry(1.15, 20, 10, 0, 6.284, 0, Math.PI / 2), 0xff6fd0, 0.4, 1.6, 0, { g: 1, s: [1, 0.7, 1] }), tube(0.1, 0.14, 0.6, 0xf6ead8, -1.3, 0.5, 0.6), ball(0.36, 0x43e6c5, -1.3, 0.85, 0.6, { g: 1, s: [1, 0.7, 1] })],
    // 로봇 별
    robot: [box(1.3, 1.4, 0.9, 0x8fa6bd, 0, 1.3, 0), box(1, 0.85, 0.85, 0xb9cadb, 0, 2.5, 0), ...[-1, 1].flatMap(s => [ball(0.15, 0x59f3ff, s * 0.24, 2.55, 0.42, { g: 1 }), tube(0.15, 0.15, 1.1, 0x6d8197, s * 0.85, 1.3, 0), tube(0.2, 0.24, 0.7, 0x6d8197, s * 0.35, 0.35, 0)]), tube(0.04, 0.04, 0.5, 0x6d8197, 0, 3.1, 0), ball(0.13, 0xff5d73, 0, 3.4, 0, { g: 1 }), box(0.7, 0.45, 0.06, 0x59f3ff, 0, 1.45, 0.46, { g: 1 })],
    antenna: [tube(0.1, 0.22, 3.4, 0x7b8da3, 0, 1.7, 0), part(new T.SphereGeometry(0.9, 18, 8, 0, 6.284, 0, 1), 0xd9e4ef, 0, 3.2, 0, { r: [2.3, 0, 0] }), ball(0.16, 0xffe14d, 0, 3.75, 0.5, { g: 1 })],
    gear: [ring(1.4, 0.45, 0xc8953f, 0, 0, 0), ...Array.from({ length: 8 }, (_, k) => box(0.65, 0.65, 0.7, 0xc8953f, Math.cos(k * 0.785) * 1.95, Math.sin(k * 0.785) * 1.95, 0, { r: [0, 0, k * 0.785] })), tube(0.5, 0.5, 0.6, 0xe8b964, 0, 0, 0, { r: [Math.PI / 2, 0, 0] }), box(0.3, 2.6, 0.35, 0xc8953f, 0, 0, 0), box(2.6, 0.3, 0.35, 0xc8953f, 0, 0, 0)],
    ufo: [ball(1.8, 0xaebfd2, 0, 0, 0, { s: [1, 0.28, 1] }), ball(0.85, 0x7ff0ff, 0, 0.35, 0, { g: 1, s: [1, 0.8, 1] }), ...Array.from({ length: 8 }, (_, k) => ball(0.15, [0xff5d73, 0xffe14d, 0x7dff9b][k % 3], Math.cos(k * 0.785) * 1.5, -0.12, Math.sin(k * 0.785) * 1.5, { g: 1 }))],
    // 은하 별
    starrock: [rock(0.9, 0x5b4a9e, 0, 0.5, 0), cone(0.32, 1.6, 0xff9df0, 0.3, 1.3, 0.1, { n: 5, g: 1, r: [0, 0, -0.2] }), cone(0.24, 1.2, 0x8ff0ff, -0.35, 1.1, 0.2, { n: 5, g: 1, r: [0, 0, 0.3] })],
    miniplanet: [ball(1.3, 0xff9f6e, 0, 0, 0), ring(2, 0.13, 0xffe9a8, 0, 0, 0, { r: [1.25, 0.2, 0], s: [1, 1, 0.5] }), ball(0.4, 0xe07a4f, 0.75, 0.6, 0.72, { s: [1, 1, 0.5] })],
    bigstar: [gem(1.4, 0xffe14d, 0, 0, 0, { g: 1, s: [1, 1.2, 0.5] }), gem(1.4, 0xffe14d, 0, 0, 0, { g: 1, s: [1.2, 0.7, 0.5], r: [0, 0, 0.8] })],
    // 여러 별에서 쓰는 구름
    cloud: [ball(1.7, 0xffffff, 0, 0, 0), ball(1.3, 0xf4f9ff, 1.7, -0.25, 0.1), ball(1.2, 0xf4f9ff, -1.7, -0.3, 0), ball(1.1, 0xffffff, 0.8, 0.8, -0.2), ball(0.85, 0xffffff, -2.8, -0.55, 0.1)],
  };

  // ---------- 행성 ----------
  // sky: [지평선, 하늘 위] 색을 아래·중간·우주 순서로 / plat: 발판 [위, 옆] 색을 아래·중간·우주 순서로
  // amb: 떠다니는 알갱이 (up 위로, down 아래로, float 둥둥)
  const PLANETS = [
    { name: '풀잎 별', icon: '🌱', sky: [[0xd6f3ff, 0x52b4f5], [0xa9dcff, 0x2f7de0], [0x3b3f8f, 0x070a2a]], ground: 0x6cc455, spot: 0x57ad45,
      plat: [[0x79d15a, 0x9a6b45], [0xb5e3ff, 0x6f93c4], [0xa7a2ff, 0x443a8f]], tower: [0xb98d62, 0x7c6bc4], amb: ['float', 0xfff3a0, 0.16], weather: ['rain'],
      zones: ['🌱 풀밭', '🌳 숲 위', '☁️ 구름길', '🌈 높은 하늘', '✨ 별 바다'], ground2: [['tree', 34, 1], ['pine', 26, 1.1], ['flower', 60, 1]], floats: [['isle', 9], ['windmill', 5], ['cloud', 14]], key: 0, bpm: 1 },
    { name: '사탕 별', icon: '🍭', sky: [[0xffe3f1, 0xff9ccb], [0xe8c9ff, 0xa57bf0], [0x5a2f80, 0x1a0a35]], ground: 0xffb7d5, spot: 0xffd9e8,
      plat: [[0xff8dbb, 0xa65a3c], [0xfff1c9, 0xe89a4f], [0xc79bff, 0x6a3bb0]], tower: [0xfff0f6, 0xd48cff], amb: ['down', 0xffe14d, 0.18], weather: [],
      zones: ['🍬 사탕밭', '🍩 도넛 하늘', '🧁 컵케이크 구름', '🍭 막대사탕 숲', '✨ 설탕별 바다'], ground2: [['lollipop', 34, 1], ['cane', 34, 1.1], ['gumdrop', 46, 1.2]], floats: [['donut', 10], ['cupcake', 9], ['cloud', 10]], key: 3, bpm: 1.04 },
    { name: '공룡 별', icon: '🦕', sky: [[0xfff0c2, 0x7fc9a0], [0xffd9a0, 0x4b9bb5], [0x5b3a5e, 0x120c2c]], ground: 0x8fb54a, spot: 0x7a9f3d,
      plat: [[0x8fc24d, 0x7d5a3a], [0xe8c37a, 0x9a6c42], [0xc4a0ff, 0x4a3a7a]], tower: [0x9b7a55, 0x6f5a94], amb: ['float', 0xd8ff8a, 0.14], weather: ['rain'],
      zones: ['🌴 야자 숲', '🦕 공룡 언덕', '🥚 알 둥지', '🌋 화산 하늘', '✨ 별똥별 길'], ground2: [['palm', 36, 1.2], ['dino', 14, 1.5], ['egg', 26, 1], ['volcano', 5, 2]], floats: [['ptero', 9], ['jungle', 9], ['cloud', 8]], key: -3, bpm: 0.98 },
    { name: '얼음 별', icon: '❄️', sky: [[0xd4ecfb, 0x74b9ea], [0xc6e8ff, 0x4f8fd8], [0x27407f, 0x050b28]], ground: 0xc6e0f5, spot: 0xaed0ec,
      plat: [[0xe9f6ff, 0x5f9fcc], [0xc9efff, 0x5d8ccf], [0x9ec1ff, 0x33458f]], tower: [0xcfeaf8, 0x7f9be0], amb: ['down', 0xffffff, 0.17], weather: ['snow'],
      zones: ['⛄ 눈사람 마을', '🌨️ 눈꽃 하늘', '🧊 얼음 궁전', '🌌 오로라', '✨ 얼음별 바다'], ground2: [['snowpine', 46, 1.1], ['snowman', 16, 1.1], ['crystal', 26, 1.1]], floats: [['igloo', 8], ['flake', 11], ['cloud', 10]], key: 5, bpm: 0.94 },
    { name: '바닷속 별', icon: '🐠', sky: [[0x7fe8e4, 0x1f8fc4], [0x3fb5dd, 0x1a5fb5], [0x17356f, 0x040c2b]], ground: 0xf3dfa8, spot: 0xe5cb87,
      plat: [[0xffd58a, 0xd0885a], [0x7ff0d2, 0x2d8f9c], [0x7fb4ff, 0x2a3f95]], tower: [0xf0b8a0, 0x4c7fd0], amb: ['up', 0xe6ffff, 0.2], weather: [], boss: 'octo',
      zones: ['🐚 조개 모래밭', '🐠 물고기 길', '🪸 산호 언덕', '🐳 고래 바다', '✨ 반짝 바다'], ground2: [['coral', 40, 1.3], ['weed', 46, 1.4], ['shell', 30, 1]], floats: [['fish', 16], ['whale', 4], ['jelly', 12]], key: -2, bpm: 0.92 },
    { name: '용암 별', icon: '🌋', sky: [[0xffb46b, 0x8f2f3a], [0xd9614a, 0x511d3f], [0x4a1a3a, 0x0d0416]], ground: 0x5e3b3b, spot: 0x7b4638,
      plat: [[0xc9654a, 0x4a3034], [0xffa24d, 0x6b3436], [0xff8fa3, 0x4b1f4d]], tower: [0x6a4244, 0x7a2f55], amb: ['up', 0xffa23a, 0.15], weather: [],
      zones: ['🔥 따끈한 땅', '🌋 화산 옆길', '♨️ 용암 폭포', '☄️ 불꽃 하늘', '✨ 불꽃별 바다'], ground2: [['spike', 44, 1.2], ['ember', 46, 1.1], ['volcano', 7, 2.2]], floats: [['lavaisle', 11], ['fireball', 9]], key: -5, bpm: 1.08 },
    { name: '장난감 별', icon: '🧸', sky: [[0xfff6d0, 0x7fd0ff], [0xffd9ec, 0x6f9cff], [0x4a3f9a, 0x0c0a30]], ground: 0x8fdc8a, spot: 0xffe27a,
      plat: [[0xff6b6b, 0xc43f4f], [0x4fa8ff, 0x2f62c4], [0xffd23f, 0x8a4fd0]], tower: [0xffc94d, 0x5f7cff], amb: ['down', 0xff8fb8, 0.17], weather: ['rain'],
      zones: ['🧱 블록 마을', '✏️ 연필 숲', '🚂 기차 하늘', '🎈 풍선 길', '✨ 장난감별 바다'], ground2: [['blocks', 34, 1.2], ['pencil', 30, 1.2], ['top', 26, 1.1]], floats: [['train', 8], ['balloons', 11], ['cloud', 9]], key: 2, bpm: 1.1 },
    { name: '버섯 별', icon: '🍄', sky: [[0x7f8fe0, 0x2a2f7f], [0x5d5fc0, 0x1c1f5c], [0x2b1a5a, 0x070318]], ground: 0x2f5f6e, spot: 0x3f7f80,
      plat: [[0x4fd1b8, 0x4a3f7f], [0xb58cff, 0x3c3478], [0xff8fdc, 0x3f2470]], tower: [0x6f5fa8, 0x8a4fc4], amb: ['float', 0x9dffd8, 0.2], weather: ['rain'],
      zones: ['🍄 빛나는 버섯 숲', '🧚 반딧불 길', '🌙 달빛 언덕', '🔮 꿈결 하늘', '✨ 꿈별 바다'], ground2: [['shroom', 40, 1.4], ['minishroom', 60, 1.2], ['fern', 40, 1.2]], floats: [['glowisle', 14], ['jelly', 6]], key: -4, bpm: 0.9 },
    { name: '로봇 별', icon: '🤖', sky: [[0xd6e4f0, 0x7fa0c4], [0x9fb8dd, 0x3b5a96], [0x232f5f, 0x050818]], ground: 0x7f8fa3, spot: 0x6d7c90,
      plat: [[0xa9c1d6, 0x55697f], [0x6fe3f0, 0x34567f], [0xffc65c, 0x4a3f7f]], tower: [0x90a3b8, 0x4f6fb5], amb: ['up', 0x7ff0ff, 0.13], weather: [],
      zones: ['🔩 나사 공장', '⚙️ 톱니 하늘', '🤖 로봇 마을', '🛸 비행접시 길', '✨ 기계별 바다'], ground2: [['robot', 26, 1.3], ['antenna', 34, 1.3], ['crystal', 14, 1]], floats: [['gear', 12], ['ufo', 9]], key: 1, bpm: 1.12 },
    { name: '은하 별', icon: '🌌', sky: [[0xb58cff, 0x3a1f8a], [0x7f4fd8, 0x1f1060], [0x2a1050, 0x030010]], ground: 0x43357f, spot: 0x5a48a0,
      plat: [[0xff9be8, 0x5a35a5], [0x8fd8ff, 0x4a2f9a], [0xffe27a, 0x7a2f9f]], tower: [0x7a5fd0, 0xc04fc0], amb: ['float', 0xffffff, 0.2], weather: [], boss: 'king',
      zones: ['💎 별 수정밭', '🪐 꼬마 행성 길', '🌠 별똥별 하늘', '🌌 은하수', '👑 점프왕 별'], ground2: [['starrock', 60, 1.3], ['crystal', 26, 1.2]], floats: [['miniplanet', 11], ['bigstar', 12]], key: 4, bpm: 1.06 },
  ];

  // ---------- 보스 (심술이 났을 뿐, 이기면 친구가 돼요) ----------
  function buildBoss(kind) {
    const g = new T.Group(), body = new T.Group(); g.add(body); const arms = [];
    if (kind === 'octo') {
      body.add(model([ball(1.7, 0xe85d8a, 0, 1.4, 0, { s: [1, 1.15, 1] }), ball(1.45, 0xff86ad, 0, 0.35, 0.1, { s: [1.05, 0.7, 1] }), ...[[0.7, 2.6], [-0.9, 2.2], [0.1, 3.05]].map(a => ball(0.24, 0xffb7cf, a[0], a[1], 1.05, { s: [1, 1, 0.5] })), ...[-1, 1].flatMap(s => [ball(0.5, 0xffffff, s * 0.6, 1.35, 1.35, { s: [1, 1.15, 0.6] }), ball(0.25, 0x1a1a2e, s * 0.56, 1.3, 1.66, { s: [1, 1.2, 0.5] }), ball(0.08, 0xffffff, s * 0.56 + 0.08, 1.42, 1.79)]), ring(0.24, 0.07, 0x8a1f48, 0, 0.5, 1.52)], { roughness: 0.35 }));
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.39, pv = new T.Group(); pv.position.set(Math.cos(a) * 1.05, 0.1, Math.sin(a) * 1.05); pv.rotation.y = -a;
        pv.add(model([0, 1, 2, 3, 4].map(j => ball(0.42 - j * 0.06, j % 2 ? 0xff86ad : 0xe85d8a, j * 0.42, -0.3 - Math.sin(j * 0.8) * 0.45, 0)), { roughness: 0.35 })); body.add(pv); arms.push(pv);
      }
    } else {
      body.add(model([ball(1.75, 0x3a2470, 0, 1.4, 0), ring(2.7, 0.2, 0xffb84d, 0, 1.4, 0, { r: [1.95, 0.15, 0], s: [1, 1, 0.5], g: 1 }), ring(3.15, 0.09, 0xff7ae0, 0, 1.4, 0, { r: [1.95, 0.15, 0], g: 1 }), ...[-1, 1].flatMap(s => [ball(0.46, 0xfff6c9, s * 0.62, 1.6, 1.35, { s: [1, 1.1, 0.6], g: 1 }), ball(0.23, 0x1a0a35, s * 0.58, 1.55, 1.64, { s: [1, 1.2, 0.5] }), box(0.7, 0.14, 0.14, 0x1a0a35, s * 0.62, 2.2, 1.5, { r: [0, 0, s * 0.3] })]), ball(0.3, 0xff7ae0, 0, 0.75, 1.55, { s: [1.5, 0.5, 0.4], g: 1 }), tube(0.95, 0.85, 0.4, 0xffd23f, 0, 3.05, 0, { n: 20 }), ...[0, 1, 2, 3, 4].map(k => cone(0.2, 0.7, 0xffd23f, Math.cos(k * 1.257) * 0.8, 3.5, Math.sin(k * 1.257) * 0.8)), ball(0.17, 0xff5d8f, 0, 3.05, 0.93, { g: 1 })], { roughness: 0.3 }));
      for (const s of [-1, 1]) { const pv = new T.Group(); pv.position.set(s * 2.1, 0.7, 0.8); pv.add(model([ball(0.5, 0x5a3aa8, 0, 0, 0), ball(0.2, 0x5a3aa8, -s * 0.35, 0.35, 0.15)], { roughness: 0.3 })); body.add(pv); arms.push(pv); }
    }
    g.userData = { body, arms, kind };
    return g;
  }

  // ---------- 꾸미기 물건 (별조각으로만 살 수 있음) ----------
  const SHOP = {
    hat: { name: '모자', icon: '🎩', items: [
      { id: 'bunny', name: '토끼 귀', icon: '🐰', cost: 40 }, { id: 'pirate', name: '해적 모자', icon: '🏴‍☠️', cost: 60 }, { id: 'dino', name: '공룡 모자', icon: '🦖', cost: 80 },
      { id: 'flower', name: '꽃 화관', icon: '🌸', cost: 80 }, { id: 'wizard', name: '마법사 모자', icon: '🧙', cost: 120 }, { id: 'helmet', name: '우주 헬멧', icon: '👩‍🚀', cost: 180 }, { id: 'crown', name: '보석 왕관', icon: '👑', cost: 300 }] },
    shirt: { name: '옷', icon: '👕', items: [
      { id: 'stripe', name: '줄무늬 옷', icon: '🦓', cost: 30 }, { id: 'dots', name: '물방울 옷', icon: '🫧', cost: 40 }, { id: 'night', name: '별밤 옷', icon: '🌃', cost: 80 },
      { id: 'rainbow', name: '무지개 옷', icon: '🌈', cost: 120 }, { id: 'gold', name: '황금 옷', icon: '🏅', cost: 250 }] },
    back: { name: '등', icon: '🦋', items: [
      { id: 'butterfly', name: '나비 날개', icon: '🦋', cost: 90 }, { id: 'jet', name: '로켓 배낭', icon: '🚀', cost: 130 }, { id: 'dragon', name: '용 날개', icon: '🐉', cost: 180 }, { id: 'bee', name: '꿀벌 날개', icon: '🐝', cost: 70 }] },
    pet: { name: '펫', icon: '🐾', items: [
      { id: 'puppy', name: '별 강아지', icon: '🐶', cost: 100 }, { id: 'babydino', name: '아기 공룡', icon: '🦕', cost: 120 }, { id: 'robo', name: '꼬마 로봇', icon: '🤖', cost: 150 },
      { id: 'unicorn', name: '유니콘', icon: '🦄', cost: 220 }] },
    trail: { name: '발자국', icon: '✨', items: [
      { id: 'spark', name: '무지개 반짝이', icon: '✨', cost: 50 }, { id: 'heart', name: '하트', icon: '💗', cost: 70 }, { id: 'fire', name: '불꽃', icon: '🔥', cost: 90 }] },
    rocket: { name: '로켓', icon: '🚀', items: [
      { id: 'candy', name: '사탕 로켓', icon: '🍭', cost: 70 }, { id: 'shark', name: '상어 로켓', icon: '🦈', cost: 110 }, { id: 'galaxy', name: '은하 로켓', icon: '🌌', cost: 160 }, { id: 'gold', name: '황금 로켓', icon: '🏆', cost: 260 }] },
  };
  // 모자는 머리 한가운데(0,0,0)에서 머리 반지름이 1인 크기로 만든다
  const HATS = {
    bunny: [-1, 1].flatMap(s => [ball(0.24, 0xffffff, s * 0.38, 1.6, 0, { s: [1, 3, 0.6], r: [0, 0, -s * 0.15] }), ball(0.14, 0xff9fbe, s * 0.38, 1.6, 0.1, { s: [1, 3.4, 0.5], r: [0, 0, -s * 0.15] })]).concat([ring(1.04, 0.08, 0xffffff, 0, 0.2, 0, { arc: Math.PI })]),
    pirate: [part(new T.SphereGeometry(1.12, 20, 10, 0, 6.284, 0, 1.2), 0x23263f, 0, 0.14, 0), ball(1, 0x23263f, 0, 0.75, 0.1, { s: [1.55, 0.6, 0.55] }), ball(0.25, 0xffffff, 0, 0.85, 0.62, { s: [1, 1, 0.4] }), box(0.8, 0.1, 0.06, 0xffffff, 0, 0.55, 0.66, { r: [0, 0, 0.3] }), box(0.8, 0.1, 0.06, 0xffffff, 0, 0.55, 0.66, { r: [0, 0, -0.3] })],
    dino: [part(new T.SphereGeometry(1.14, 20, 10, 0, 6.284, 0, 1.2), 0x6fcf5f, 0, 0.14, 0), ...[0, 1, 2].map(k => cone(0.24, 0.55, 0xffa94d, 0, 1.3 - k * 0.3, 0.3 - k * 0.6, { n: 4, r: [-k * 0.6, 0, 0] })), ...[-1, 1].flatMap(s => [ball(0.25, 0xffffff, s * 0.45, 0.95, 0.65), ball(0.13, 0x111111, s * 0.47, 0.98, 0.84)]), ...[-2, -1, 0, 1, 2].map(k => cone(0.1, 0.22, 0xffffff, k * 0.24, 0.46, 1.04 - Math.abs(k) * 0.08, { n: 4, r: [Math.PI, 0, 0] }))],
    flower: Array.from({ length: 9 }, (_, k) => k * 0.698).flatMap((a, k) => [ball(0.26, [0xff8fc4, 0xffd84d, 0xffffff][k % 3], Math.cos(a) * 0.86, 0.82, Math.sin(a) * 0.86, { s: [1, 0.75, 1] }), ball(0.11, 0xffb02e, Math.cos(a) * 0.98, 0.96, Math.sin(a) * 0.98)]).concat([ring(0.86, 0.09, 0x4fae52, 0, 0.76, 0, { r: [Math.PI / 2, 0, 0] })]),
    wizard: [tube(1.55, 1.55, 0.1, 0x4b3fc0, 0, 0.55, 0, { n: 26 }), cone(1, 2.2, 0x5b4de0, 0, 1.6, 0, { n: 26 }), tube(1, 1.03, 0.25, 0xffd23f, 0, 0.72, 0, { n: 26 }), gem(0.24, 0xffef7a, 0, 1.5, 0.62, { g: 1 }), gem(0.15, 0xffef7a, 0.4, 2, 0.2, { g: 1 })],
    helmet: [ring(1.15, 0.2, 0xf4f7fb, 0, -0.62, 0, { r: [Math.PI / 2, 0, 0] }), tube(0.05, 0.05, 0.6, 0xf4f7fb, 1.15, 0.8, 0), ball(0.14, 0xff5d73, 1.15, 1.15, 0, { g: 1 }), ...[-1, 1].map(s => tube(0.32, 0.32, 0.2, 0xff8a3d, s * 1.28, 0, 0, { r: [0, 0, Math.PI / 2] }))],
    crown: [tube(0.95, 0.85, 0.42, 0xffcc2e, 0, 0.95, 0, { n: 22 }), ...[0, 1, 2, 3, 4, 5].flatMap(k => [cone(0.2, 0.62, 0xffcc2e, Math.cos(k * 1.047) * 0.82, 1.4, Math.sin(k * 1.047) * 0.82), ball(0.12, [0xff4f7b, 0x4fd8ff, 0x7dff9b][k % 3], Math.cos(k * 1.047) * 0.93, 0.98, Math.sin(k * 1.047) * 0.93, { g: 1 })])],
  };
  function buildHat(id) {
    const g = model(HATS[id], { roughness: id === 'crown' ? 0.25 : 0.6, metalness: id === 'crown' ? 0.5 : 0 });
    if (id === 'helmet') { const m = new T.Mesh(new T.SphereGeometry(1.3, 24, 18), new T.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false })); g.add(m); }
    return g;
  }
  // 등에 다는 것: 날개 두 짝(좌우)을 돌려주면 펄럭인다
  function buildBack(id) {
    const g = new T.Group();
    if (id === 'jet') {
      g.add(model([-1, 1].flatMap(s => [tube(0.11, 0.11, 0.42, 0xe8edf3, s * 0.14, -0.2, -0.06), cone(0.11, 0.18, 0xe63946, s * 0.14, 0.1, -0.06), cone(0.09, 0.3, 0xffb23f, s * 0.14, -0.56, -0.06, { r: [Math.PI, 0, 0], g: 1 })]).concat([box(0.2, 0.2, 0.1, 0x4a5a78, 0, -0.18, -0.02)])));
      return { root: g };
    }
    const C = { butterfly: [0xff8fd0, 0xffe14d], dragon: [0x7a3fd0, 0xc78bff], bee: [0xdff7ff, 0xffffff] }[id];
    const wings = [-1, 1].map(s => {
      const pv = new T.Group(); pv.position.x = s * 0.06;
      pv.add(model(id === 'dragon'
        ? [cone(0.38, 0.95, C[0], s * 0.5, 0.12, 0, { n: 3, s: [1, 1, 0.12], r: [0, 0, -s * 1.15] }), cone(0.24, 0.6, C[1], s * 0.36, -0.15, 0, { n: 3, s: [1, 1, 0.14], r: [0, 0, -s * 1.7] }), cone(0.05, 0.2, 0xfff0c0, s * 0.82, 0.42, 0)]
        : [ball(0.32, C[0], s * 0.34, 0.16, 0, { s: [1.1, 0.95, 0.1], r: [0, 0, s * 0.5] }), ball(0.22, C[0], s * 0.27, -0.2, 0, { s: [1, 1, 0.12] }), ball(0.13, C[1], s * 0.4, 0.2, -0.03, { s: [1, 1, 0.14], g: id === 'butterfly' ? 1 : 0 }), ball(0.08, C[1], s * 0.28, -0.2, -0.03, { s: [1, 1, 0.14] })]));
      g.add(pv); return pv;
    });
    return { root: g, wings };
  }
  const PETS = {
    puppy: [ball(0.3, 0xffe9b8, 0, 0.3, 0, { s: [0.9, 0.85, 1.2] }), ball(0.28, 0xffe9b8, 0, 0.62, 0.28), ball(0.12, 0xffffff, 0, 0.55, 0.52), ball(0.05, 0x222222, 0, 0.6, 0.64), ...eyes(0.12, 0.68, 0.5, 0.045), ...[-1, 1].map(s => ball(0.12, 0xc98a4b, s * 0.27, 0.62, 0.22, { s: [0.5, 1.4, 0.8] })), gem(0.1, 0xffe14d, 0, 0.98, 0.25, { g: 1 }), ball(0.09, 0xc98a4b, 0, 0.45, -0.4), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(a => ball(0.09, 0xc98a4b, a[0] * 0.15, 0.06, a[1] * 0.2))],
    babydino: [ball(0.32, 0x7ed36f, 0, 0.36, 0, { s: [0.95, 1, 1.05] }), ball(0.3, 0x7ed36f, 0, 0.82, 0.14), ball(0.2, 0xfff3c4, 0, 0.32, 0.18, { s: [1, 1, 0.8] }), ...eyes(0.13, 0.88, 0.4, 0.05), cone(0.14, 0.5, 0x7ed36f, 0, 0.22, -0.45, { r: [-1.9, 0, 0] }), ...[0, 1, 2].map(k => cone(0.08, 0.18, 0xffa94d, 0, 1.12 - k * 0.26, -0.02 - k * 0.14, { n: 4, r: [-0.5 * k, 0, 0] })), ...[-1, 1].map(s => ball(0.11, 0x5fb551, s * 0.17, 0.07, 0.08, { s: [1, 0.7, 1.3] }))],
    robo: [box(0.5, 0.42, 0.42, 0xc3d3e3, 0, 0.36, 0), box(0.56, 0.4, 0.44, 0xe9f1f8, 0, 0.82, 0), box(0.44, 0.26, 0.04, 0x1d2b4a, 0, 0.82, 0.22), ...[-1, 1].flatMap(s => [ball(0.055, 0x5ff5ff, s * 0.11, 0.83, 0.25, { g: 1 }), ball(0.1, 0xff8a3d, s * 0.32, 0.36, 0), ball(0.11, 0x55697f, s * 0.15, 0.08, 0)]), tube(0.02, 0.02, 0.2, 0x55697f, 0, 1.1, 0), ball(0.06, 0xff5d73, 0, 1.22, 0, { g: 1 })],
    unicorn: [ball(0.3, 0xffffff, 0, 0.4, 0, { s: [0.85, 0.85, 1.25] }), ball(0.25, 0xffffff, 0, 0.8, 0.32), ball(0.14, 0xffd9ea, 0, 0.7, 0.52), ...eyes(0.12, 0.85, 0.5, 0.045), cone(0.06, 0.34, 0xffd23f, 0, 1.13, 0.38, { g: 1 }), ...[0xff7fb0, 0xffd84d, 0x7fd8ff, 0xb58cff].map((c, k) => ball(0.12, c, 0, 1.02 - k * 0.15, 0.13 - k * 0.09)), ...[0xff7fb0, 0x7fd8ff].map((c, k) => ball(0.1, c, 0, 0.45 - k * 0.13, -0.4 - k * 0.07)), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(a => tube(0.07, 0.08, 0.25, 0xf3e6ff, a[0] * 0.15, 0.12, a[1] * 0.2))],
  };
  const buildPet = id => model(PETS[id]);
  // 로켓 색: [몸통, 뾰족한 코와 날개, 금속 느낌]
  const ROCKETS = { base: [0xf5f5f5, 0xe63946, 0.3], candy: [0xffc6de, 0x7be0c8, 0.05], shark: [0x6f8fa8, 0x3f5f7a, 0.2], galaxy: [0x3a2a86, 0xff7ae0, 0.4], gold: [0xffcf3a, 0xffffff, 0.75] };

  // 옷 무늬
  function shirtDraw(id, c) {
    const W = 64;
    if (id === 'stripe') for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffffff' : '#e63946'; c.fillRect(0, k * 8, W, 8); }
    else if (id === 'dots') { c.fillStyle = '#4fc3f7'; c.fillRect(0, 0, W, W); c.fillStyle = '#fff'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.beginPath(); c.arc(x * 16 + (y % 2 ? 12 : 4), y * 16 + 8, 3.6, 0, 7); c.fill(); } }
    else if (id === 'night') { c.fillStyle = '#1f2a6b'; c.fillRect(0, 0, W, W); c.fillStyle = '#ffe14d'; for (let k = 0; k < 14; k++) c.fillRect((k * 23) % 60, (k * 37) % 60, 3, 3); }
    else if (id === 'rainbow') ['#ff5d5d', '#ffa53d', '#ffe14d', '#5fd36f', '#4fa8ff', '#7a5fe0', '#d05fd0', '#ff7fb0'].forEach((v, k) => { c.fillStyle = v; c.fillRect(0, k * 8, W, 8); });
    else { c.fillStyle = '#ffcf3a'; c.fillRect(0, 0, W, W); c.fillStyle = '#fff0a8'; for (let k = 0; k < 10; k++) c.fillRect((k * 29) % 60, (k * 17) % 60, 4, 4); }
  }

  return { PLANETS, PROPS, SHOP, ROCKETS, bakeProp, solidMat, glowMat, model, buildBoss, buildHat, buildBack, buildPet, shirtDraw, ball, cone, tube, box, ring, gem };
})();
