/* Geometry is baked once. Each vertex holds position, atlas UVs, tint and surface type. */
export const cabinets = [
  { x: -0.89, angle: 0.145, trim: "#23ecff", edge: "#136ca1", paint: "#103858" },
  { x: 0.89, angle: -0.145, trim: "#ff386d", edge: "#a11961", paint: "#551338" },
];
export const screenY = 1.57;
export const screenWidth = 1.014;
export const screenHeight = 0.76;
export const eyeHeight = 1.54;

export function buildRoom() {
  const vertices = [];
  const colorCache = new Map();
  let originX = 0,
    originZ = 0,
    cos = 1,
    sin = 0;
  function local(x, z, angle = 0) {
    originX = x;
    originZ = z;
    cos = Math.cos(angle);
    sin = Math.sin(angle);
  }
  function rgb(hex) {
    if (!colorCache.has(hex))
      colorCache.set(
        hex,
        [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255),
      );
    return colorCache.get(hex);
  }
  function quad(a, b, c, d, tint, uv = null, type = uv ? 1 : 0) {
    const [left, top, w, h] = uv || [0, 0, 0, 0];
    const colors = Array.isArray(tint) ? tint : [tint, tint, tint, tint];
    const points = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [x, y, z] = points[i];
      const u = left + (i === 0 || i === 3 ? 1 : w - 1),
        v = top + (i < 2 ? 1 : h - 1);
      vertices.push(
        originX + x * cos + z * sin,
        y,
        originZ + z * cos - x * sin,
        u / 2048,
        v / 2048,
        ...rgb(colors[i]),
        type,
      );
    }
  }
  const white = "#ffffff",
    black = "#070613",
    dark = "#131026",
    rim = "#383052";
  const gradient = (top, bottom) => [top, top, bottom, bottom];
  function front(x, y, z, w, h, tint, uv, type) {
    const l = x - w / 2,
      r = x + w / 2,
      t = y + h / 2,
      b = y - h / 2;
    quad([l, t, z], [r, t, z], [r, b, z], [l, b, z], tint, uv, type);
  }
  function panel(w, y1, z1, y2, z2, tint, uv) {
    quad([-w / 2, y1, z1], [w / 2, y1, z1], [w / 2, y2, z2], [-w / 2, y2, z2], tint, uv);
  }
  function horizontal(x, y, z, w, d, tint) {
    quad(
      [x - w / 2, y, z - d / 2],
      [x + w / 2, y, z - d / 2],
      [x + w / 2, y, z + d / 2],
      [x - w / 2, y, z + d / 2],
      tint,
    );
  }
  function roundPart(x, y, z, r, h, shades, segments = 14) {
    function at(i, dy, radius) {
      return [
        x + Math.sin((i * 2 * Math.PI) / segments) * radius,
        y + dy,
        z + Math.cos((i * 2 * Math.PI) / segments) * radius,
      ];
    }
    for (let i = 0; i < segments; i++) {
      const a = at(i, h, r),
        b = at(i + 1, h, r);
      quad(a, b, at(i + 1, 0, r), at(i, 0, r), gradient(shades[1], shades[0]));
      quad(a, b, [x, y + h, z], [x, y + h, z], shades[2]);
    }
  }
  function stick(x, y, z, r, colors) {
    const spot = (i, j) => {
      const angle = (i * Math.PI) / 9,
        lat = (j / 10 - 0.5) * Math.PI;
      return [
        x + r * Math.sin(angle) * Math.cos(lat),
        y + r * Math.sin(lat),
        z + r * Math.cos(angle) * Math.cos(lat),
      ];
    };
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 10; j++) {
        const tone = j >= 7 && i === 16 ? white : colors[Math.min(4, Math.floor(j / 2))];
        quad(spot(i, j + 1), spot(i + 1, j + 1), spot(i + 1, j), spot(i, j), tone);
      }
  }
  // Keep only the central bay lettered. The other walls reuse the brick and stripe ends.
  front(0, 2.1, -1.36, 8.4, 4.2, white, [0, 0, 2048, 1024]);
  for (let i = 1; i <= 3; i++) {
    local(i === 2 ? 0 : i === 1 ? 4.2 : -4.2, i === 2 ? 7.04 : 2.84, (-Math.PI * i) / 2);
    for (let j = 0; j < 4; j++)
      front(
        (j - 1.5) * 2.1,
        2.1,
        0,
        2.1,
        4.2,
        "#ac95cc",
        j % 2 ? [512, 0, -508, 1024] : [3, 0, 508, 1024],
      );
    for (let side of [-1, 1]) {
      const x = side * 1.98;
      front(x, 1.89, 0.012, 1.64, 1.33, black);
      front(x, 1.89, 0.02, 1.56, 1.25, side < 0 ? "#396a88" : "#99365b");
      front(x, 1.89, 0.031, 1.49, 1.16, dark);
      front(x, 1.89, 0.04, 1.4, 1.06, "#c4b6dc", [side < 0 ? 1024 : 1536, 1024, 512, 384]);
    }
  }
  local(0, 0);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const l = -4.2 + i * 4.2,
        r = l + 4.2,
        b = -1.36 + j * 4.2,
        t = b + 4.2;
      quad([l, 0, b], [r, 0, b], [r, 0, t], [l, 0, t], white, [0, 1024, 1024, 1024], 2);
    }
  horizontal(0, 4.21, 2.84, 8.42, 8.42, "#080718");
  for (let i = 0; i <= 10; i++) {
    horizontal(-4.2 + i * 0.84, 4.2, 2.84, 0.019, 8.4, "#201735");
    horizontal(0, 4.2, -1.36 + i * 0.84, 8.4, 0.019, "#201735");
  }
  for (let x of [-3.35, -1.48, 1.48, 3.35]) {
    horizontal(x, 4.17, 2.84, 0.11, 8.4, "#5e2487");
    horizontal(x, 4.16, 2.84, 0.036, 8.4, "#d678fa");
  }
  for (const [i, cab] of cabinets.entries()) {
    local(cab.x, 0, cab.angle);
    const { trim, edge, paint } = cab;
    const art = 1024 + i * 512;
    // Extruded stepped shell and continuous T-molding along the side profile.
    const outline = [
      [0, 0.16],
      [0.1, 0.16],
      [0.18, 0.235],
      [0.91, 0.235],
      [0.99, 0.39],
      [1.12, 0.39],
      [1.175, 0.07],
      [1.998, 0.072],
      [2.08, 0.198],
      [2.43, 0.198],
      [2.48, 0.13],
    ];
    for (const s of [-1, 1]) {
      for (let j = 1; j < outline.length; j++) {
        const [y, z] = outline[j - 1],
          [v, q] = outline[j];
        const x = s * 0.69;
        quad([x, v, -0.835], [x, v, q], [x, y, z], [x, y, -0.835], [black, paint, paint, black]);
        quad([x, v, q], [s * 0.638, v, q], [s * 0.638, y, z], [x, y, z], edge);
        quad(
          [s * 0.682, v, q + 0.003],
          [s * 0.661, v, q + 0.003],
          [s * 0.661, y, z + 0.003],
          [s * 0.682, y, z + 0.003],
          trim,
        );
        quad(
          [s * 0.638, v, q],
          [s * 0.638, v, q - 0.15],
          [s * 0.638, y, z - 0.15],
          [s * 0.638, y, z],
          paint,
        );
      }
      for (let j = 0; j < 3; j++) {
        const z = -0.82 + j * 0.096;
        quad(
          [s * 0.692, 0.2, z],
          [s * 0.692, 0.2, z + 0.076],
          [s * 0.692, 2.14, z + 0.547],
          [s * 0.692, 2.14, z + 0.475],
          j === 1 ? trim : edge,
        );
      }
    }
    horizontal(0, 2.477, -0.354, 1.38, 0.96, paint);
    panel(1.28, 2.48, 0.13, 2.42, 0.196, gradient(rim, black));
    front(0, 2.254, 0.184, 1.285, 0.361, black);
    front(0, 2.254, 0.186, 1.244, 0.318, white, [art, 1408, 512, 160]);
    panel(1.28, 2.08, 0.193, 1.987, 0.058, gradient(black, rim));
    front(0, screenY, 0.016, 1.28, 0.86, dark);
    front(0, screenY, 0.026, 1.174, 0.844, gradient(rim, "#211932"));
    front(0, screenY, 0.032, 1.138, 0.818, black);
    front(0, screenY, 0.042, screenWidth, screenHeight, white, [art, 1024, 512, 384], 3 + i);
    for (const s of [-1, 1]) front(0.599 * s, 1.57, 0.039, 0.043, 0.69, edge, [1280, 1824, 256, 192]);
    panel(1.28, 1.18, 0.054, 1.115, 0.385, white, [art, 1568, 512, 256]);
    front(0, 1.051, 0.372, 1.28, 0.13, gradient(paint, black));
    front(0, 1.11, 0.375, 1.28, 0.013, trim);
    panel(1.28, 0.995, 0.382, 0.905, 0.232, black);
    front(0, 0.54, 0.222, 1.28, 0.751, gradient(paint, black));
    for (let s of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const y = 0.82 - k * 0.078;
        quad(
          [s * 0.635, y, 0.225],
          [s * 0.281, y - 0.237, 0.225],
          [s * 0.281, y - 0.268, 0.225],
          [s * 0.635, y - 0.032, 0.225],
          k ? edge : trim,
        );
      }
    front(0, 0.55, 0.23, 0.562, 0.485, black);
    front(0, 0.55, 0.234, 0.516, 0.429, white, [1024, 1824, 256, 192]);
    front(0, 0.213, 0.224, 0.36, 0.088, rim, [1280, 1824, 256, 192]);
    panel(1.28, 0.174, 0.233, 0.099, 0.16, black);
    front(0, 0.052, 0.151, 1.31, 0.105, black);
    front(0, 0.084, 0.165, 1.228, 0.012, trim);
    const reds = ["#3e051c", "#9c0c32", "#ed1337", "#ff4767", "#ff9d9e"];
    const blues = ["#092351", "#0b5d9e", "#118cd1", "#39dcff", "#bcffff"];
    roundPart(-0.385, 1.148, 0.22, 0.106, 0.025, [black, rim, black]);
    roundPart(-0.385, 1.17, 0.22, 0.023, 0.127, ["#292439", "#fff6eb", rim]);
    stick(-0.385, 1.335, 0.22, 0.075, reds);
    for (let j = 0; j < 3; j++) {
      const x = 0.113 + j * 0.16,
        z = 0.26 - j * 0.039;
      roundPart(x, 1.142 + j * 0.008, z, 0.079, 0.021, [black, rim, black]);
      roundPart(
        x,
        1.16 + j * 0.008,
        z,
        0.059,
        0.034,
        [reds, ["#85420b", "#eca030", "#ffe17b"], blues][j],
      );
    }
  }
  return new Float32Array(vertices);
}
