import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

let seed = 712;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function paint(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function wear(ctx, w, h, amount) {
  const image = ctx.getImageData(0, 0, w, h);
  const pixels = image.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const grit = (random() - 0.5) * amount;
    pixels[i] += grit;
    pixels[i + 1] += grit;
    pixels[i + 2] += grit;
  }
  ctx.putImageData(image, 0, 0);
  for (let i = 0; i < w * 2; i++) {
    ctx.fillStyle = random() < 0.3 ? "#edddb52e" : "#14181638";
    ctx.fillRect(random() * w, random() * h, random() * 9, random() * 3);
  }
}

function stain(ctx, x, y, size, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - size, y - size, size * 2, size * 2);
}

function floorArt(ctx, w, h) {
  ctx.fillStyle = "#303733";
  ctx.fillRect(0, 0, w, h);
  const unit = w / 20;
  ctx.save();
  ctx.scale(unit, unit);
  ctx.translate(10, 10);
  for (let x = -10; x < 10; x++)
    for (let z = -10; z < 10; z++) {
      const tone = 104 + Math.floor(random() * 19) + ((x + z) % 2 === 0 ? 8 : 0);
      ctx.fillStyle = "rgb(" + tone + "," + (tone + 6) + "," + (tone + 2) + ")";
      ctx.fillRect(x + 0.008, z + 0.008, 0.984, 0.984);
      ctx.fillStyle = "#ffffda38";
      ctx.fillRect(x + 0.01, z + 0.01, 0.98, 0.012);
      for (let i = 0; i < 4; i++)
        stain(ctx, x + random(), z + random(), 0.16 + random() * 0.53, "#21242240");
    }
  // Safety paint follows the L-shaped corridor and stops at the loading bay.
  ctx.strokeStyle = "#e4b453";
  ctx.lineWidth = 0.067;
  ctx.beginPath();
  ctx.moveTo(-10, 1.18);
  ctx.lineTo(1.18, 1.18);
  ctx.lineTo(1.18, -10);
  ctx.moveTo(-10, 8.76);
  ctx.lineTo(8.76, 8.76);
  ctx.lineTo(8.76, -10);
  ctx.stroke();
  ctx.setLineDash([0.32, 0.16]);
  ctx.strokeRect(3.52, 1.94, 2.96, 6.12);
  ctx.setLineDash([]);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = i % 2 ? "#242a29" : "#d3a443";
    ctx.beginPath();
    const x = 1.55 + i * 0.36;
    ctx.moveTo(x, -6.8);
    ctx.lineTo(x + 0.36, -6.8);
    ctx.lineTo(x + 0.74, -6.35);
    ctx.lineTo(x + 0.38, -6.35);
    ctx.fill();
  }
  ctx.fillStyle = "#26292168";
  ctx.fillRect(3.81, 2.2, 2.41, 5.59);
  for (let i = 0; i < 90; i++) {
    const x = i * 0.22 - 9.9;
    for (const z of [-9.9, 9.9]) stain(ctx, x, z, 1, "#090e1277");
    for (const z of [-9.9, 9.9]) stain(ctx, z, x, 1, "#090e1277");
    if (x < 0) {
      stain(ctx, 0, x, 0.89, "#090e1266");
      stain(ctx, x, 0, 0.89, "#090e1266");
    }
  }
  // Leakage from the ruptured specimen case, then a staggered trail to the bench.
  for (let i = 0; i < 710; i++) {
    const t = random();
    const spread = random() ** 3 * (1.3 - t);
    const x = 3.7 + 0.9 * Math.cos(5 * t) + spread * (random() - 0.5) * 4;
    const z = -9.45 + 10.9 * t;
    ctx.fillStyle = i % 3 ? "#492321a1" : "#601f13a2";
    ctx.beginPath();
    ctx.arc(x, z, 0.009 + random() ** 4 * 0.142, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 13; i++) {
    ctx.save();
    ctx.translate(4.96 + 0.48 * Math.cos(i * 0.5) + (i % 2 ? 0.18 : -0.18), -8.7 + i * 0.76);
    ctx.rotate((random() - 0.5) * 0.8);
    ctx.fillStyle = "#52231ba8";
    for (let j = 0; j < 6; j++) ctx.fillRect(-0.085, j * 0.052, 0.17, 0.036);
    ctx.restore();
  }
  ctx.restore();
  wear(ctx, w, h, 34);
}

function wallArt(ctx, w, h) {
  ctx.fillStyle = "#b8b8a3";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#305458";
  ctx.fillRect(0, h * 0.55, w, h * 0.45);
  for (let x = 0; x < 10; x++)
    for (let y = 5; y < 9; y++) {
      ctx.fillStyle = "rgba(120,168,150," + random() * 0.39 + ")";
      ctx.fillRect((x * w) / 10 + 1, (y * h) / 9 + 1, w / 10 - 2, h / 9 - 2);
    }
  for (let i = 0; i < 460; i++) {
    stain(ctx, random() * w, random() * h, 10 + random() * 127, "#30291835");
    ctx.fillStyle = "#382a1e12";
    ctx.fillRect(random() * w, random() * h, random() * 8, random() * 190);
  }
  const grime = ctx.createLinearGradient(0, 0, 0, h);
  grime.addColorStop(0, "#121817c4");
  grime.addColorStop(0.5, "#1c221900");
  grime.addColorStop(0.83, "#141b1840");
  grime.addColorStop(1, "#101715e8");
  ctx.fillStyle = grime;
  ctx.fillRect(0, 0, w, h);
  wear(ctx, w, h, 32);
}

const graphite = 0x27383b,
  steel = 0x627473,
  brass = 0xbb8851,
  paper = 0xd4c6a4;
const vector = (x, y, z) => new T.Vector3(x, y, z);

export function dressVault(scene, floor, tablePosition, doorPosition) {
  const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
  const luminous = new T.MeshBasicMaterial({ vertexColors: true });
  const batches = new Map([
    [solid, []],
    [luminous, []],
  ]);
  const origin = new T.Object3D();
  const world = (x, y, z) => vector(x, y, z).applyMatrix4(origin.matrix);
  function station(x, y, z, angle = 0) {
    origin.position.set(x, y, z);
    origin.rotation.y = angle;
    origin.updateMatrix();
  }
  function add(shape, color, x, y, z, lit = false) {
    shape.translate(x, y, z).applyMatrix4(origin.matrix);
    const geometry = shape.index ? shape.toNonIndexed() : shape;
    geometry.deleteAttribute("uv");
    const tint = new T.Color(color);
    const rgb = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i);
    geometry.setAttribute("color", new T.BufferAttribute(rgb, 3));
    batches.get(lit ? luminous : solid).push(geometry);
  }
  const box = (c, x, y, z, w, h, d, lit = false) => add(new T.BoxGeometry(w, h, d), c, x, y, z, lit);
  const tube = (c, x, y, z, r, h, horizontal = false) => {
    const geo = new T.CylinderGeometry(r, r, h, 12);
    if (horizontal) geo.rotateZ(Math.PI / 2);
    add(geo, c, x, y, z);
  };
  function pipe(a, b, r, c) {
    const axis = b.clone().sub(a);
    const center = a.clone().lerp(b, 0.5);
    const geo = new T.CylinderGeometry(r, r, axis.length(), 7);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(vector(0, 1, 0), axis.normalize()));
    add(geo, c, center.x, center.y, center.z);
  }
  const halo = paint(128, 128, (ctx) => stain(ctx, 64, 64, 64, "#ffffff"));
  function glow(x, y, z, size, color, opacity = 0.34) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sprite.scale.set(size, size, 1);
    sprite.position.copy(world(x, y, z));
    scene.add(sprite);
  }
  function light(x, y, z, color, power, distance) {
    const lamp = new T.PointLight(color, power, distance, 2);
    lamp.position.copy(world(x, y, z));
    scene.add(lamp);
  }
  function placard(x, y, z, width, height, title, subtitle = "", bg = "#1d3334", fg = "#e8e2c9") {
    const map = paint(768, Math.round((768 * height) / width), (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 " + h * (subtitle ? 0.46 : 0.66) + "px Arial";
      ctx.fillText(title, w / 2, h * (subtitle ? 0.39 : 0.53), w * 0.84);
      if (subtitle) {
        ctx.font = "bold " + h * 0.17 + "px monospace";
        ctx.fillText(subtitle, w / 2, h * 0.77, w * 0.87);
      }
      wear(ctx, w, h, 21);
    });
    const sign = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }));
    sign.position.copy(world(x, y, z));
    sign.rotation.y = origin.rotation.y;
    scene.add(sign);
  }

  const floorMap = paint(2048, 2048, floorArt);
  const coords = floor.geometry.attributes.position;
  const uv = floor.geometry.attributes.uv;
  for (let i = 0; i < coords.count; i++)
    uv.setXY(i, coords.getX(i) / 20 + 0.5, 0.5 - coords.getZ(i) / 20);
  floor.material = new T.MeshStandardMaterial({ map: floorMap, roughness: 0.54 });
  floor.receiveShadow = true;
  const wall = new T.MeshStandardMaterial({ map: paint(1024, 922, wallArt) });
  const wallPlane = new T.PlaneGeometry(10, 9);
  function panel(x, z, angle) {
    station(x, 0, z, angle);
    const face = new T.Mesh(wallPlane, wall);
    face.position.copy(world(0, 4.5, 0.16));
    face.rotation.y = angle;
    scene.add(face);
    box(graphite, 0, 0.19, 0.21, 10, 0.38, 0.16);
    box(steel, 0, 3.94, 0.21, 10, 0.105, 0.13);
    box(0xc4a358, 0, 4.08, 0.177, 10, 0.053, 0.025);
    box(graphite, 0, 6.95, 0.22, 10, 0.25, 0.23);
    for (const y of [5.9, 6.28]) {
      tube(y === 5.9 ? 0x894633 : steel, 0, y, 0.37, 0.123, 10, true);
      for (const u of [-4.62, -1.9, 1.9, 4.62]) tube(graphite, u, y, 0.37, 0.147, 0.104, true);
    }
    for (const u of [-4.8, 4.8]) box(graphite, u, 3.51, 0.216, 0.28, 7, 0.185);
    for (const u of [-4.72, 4.72]) tube(steel, u, 3.27, 0.336, 0.049, 6.54);
  }
  function fixture(x, y, color) {
    box(graphite, x, y, 0.34, 2.6, 0.34, 0.34);
    box(color, x, y - 0.05, 0.528, 2.29, 0.153, 0.06, true);
    box(color, x, y - 0.18, 0.41, 2.29, 0.054, 0.21, true);
    glow(x, y, 0.65, 3.4, color, 0.28);
  }
  function windowBay(x, y, width, color) {
    box(graphite, x, y, 0.24, width, 2.57, 0.16);
    box(color, x, y, 0.333, width - 0.21, 2.34, 0.04, true);
    for (let i = 0; i < 22; i++) {
      const h = random() * 1.35;
      box(
        0x1a3032,
        x - width * 0.44 + random() * width * 0.88,
        y - 1.16 + h / 2,
        0.38,
        0.07 + random() * 0.24,
        h,
        0.064,
      );
    }
    for (let i = -2; i <= 2; i++) box(graphite, x + (i * width) / 5, y, 0.425, 0.066, 2.45, 0.055);
    for (let i = -4; i <= 4; i++) box(graphite, x, y + i * 0.256, 0.442, width, 0.041, 0.06);
    box(steel, x, y - 1.26, 0.422, width + 0.14, 0.12, 0.25);
  }
  function lockers(x, count) {
    for (let i = 0; i < count; i++) {
      const u = x + i * 1.04;
      box(graphite, u, 2.01, 0.29, 1.04, 4.02, 0.3);
      box(i % 3 === 0 ? 0x725048 : 0x506560, u, 2, 0.444, 0.961, 3.84, 0.068);
      for (const y of [0.48, 3.26])
        for (let j = 0; j < 5; j++) box(0x162628, u, y + j * 0.084, 0.49, 0.6, 0.043, 0.033);
      box(brass, u + 0.337, 1.94, 0.49, 0.06, 0.394, 0.07);
      box(paper, u, 3.024, 0.486, 0.32, 0.135, 0.022);
      box(graphite, u, 3.024, 0.5, 0.22, 0.038, 0.009);
    }
  }
  function board(x) {
    box(graphite, x, 2.71, 0.25, 2.69, 1.91, 0.14);
    box(0x7e5438, x, 2.71, 0.335, 2.54, 1.77, 0.046);
    for (let i = 0; i < 10; i++) {
      const u = x + ((i % 5) - 2) * 0.468,
        y = 2.32 + Math.floor(i / 5) * 0.78 + random() * 0.12;
      const depth = 0.37 + i * 0.007;
      box(i % 3 ? paper : 0xa58d66, u, y, depth, 0.401, 0.575, 0.012);
      box(i % 3 ? 0x582920 : graphite, u, y + 0.158, depth + 0.01, 0.315, 0.081, 0.01);
      for (let j = 0; j < 5; j++)
        box(0x524634, u, y + 0.052 - j * 0.05, depth + 0.01, 0.29, 0.017, 0.011);
    }
  }

  // A specimen chart in the entry bay connects the lab to the failed case.
  function specimenChart(x) {
    const map = paint(512, 720, (ctx, w, h) => {
      ctx.fillStyle = "#c7b48a";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#293a36";
      ctx.fillRect(14, 14, w - 28, 103);
      ctx.textAlign = "center";
      ctx.fillStyle = "#e3cc98";
      ctx.font = "bold 57px Georgia";
      ctx.fillText("BELLWETHER", 256, 84, 445);
      ctx.fillStyle = "#422c22";
      ctx.font = "bold 30px monospace";
      ctx.fillText("SEED PROTECTION • 1978", 256, 159);
      ctx.save();
      ctx.translate(256, 385);
      ctx.fillStyle = ctx.strokeStyle = "#263a32";
      ctx.lineWidth = 13;
      ctx.lineCap = "round";
      for (const s of [-1, 1]) {
        for (const [i, y] of [-90, -12, 57].entries()) {
          ctx.beginPath();
          ctx.moveTo(s * 48, y);
          ctx.lineTo(s * 128, y + (i - 1) * 54);
          ctx.lineTo(s * 163, y + (i - 1) * 88 + 57);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(s * 40, 44, 38, 106, -s * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -139);
        ctx.lineTo(s * 79, -164);
        ctx.lineTo(s * 110, -186);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(0, -77, 57, 55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-11, -183, 22, 65);
      ctx.rotate(-0.19);
      ctx.strokeStyle = ctx.fillStyle = "#963927";
      ctx.lineWidth = 9;
      ctx.strokeRect(-215, 57, 430, 97);
      ctx.font = "900 72px Arial";
      ctx.fillText("RECALLED", 0, 131, 400);
      ctx.restore();
      ctx.font = "bold 59px monospace";
      ctx.fillText("LOT   W – 17", 256, 626);
      ctx.font = "bold 28px monospace";
      ctx.fillText("RETURN TO VAULT 06", 256, 682);
      wear(ctx, w, h, 45);
    });
    const chart = new T.Mesh(new T.PlaneGeometry(1.78, 2.5), new T.MeshBasicMaterial({ map }));
    chart.position.copy(world(x, 2.58, 0.235));
    chart.rotation.y = origin.rotation.y;
    scene.add(chart);
  }

  panel(-10, 5, Math.PI / 2);
  windowBay(-1.8, 3.2, 4.86, 0x497272);
  lockers(1.56, 3);
  fixture(-1.8, 4.94, 0xc9ffff);
  light(-1.6, 4.55, 1.63, 0x8fe2fb, 27, 9);
  panel(-5, 0, 0);
  specimenChart(-3.13);
  placard(0.33, 3.03, 0.25, 3.82, 1.43, "SEED VAULT", "BELLWETHER   /   DIVISION 06");
  fixture(0.33, 4.69, 0xffdb97);
  lockers(3.11, 2);
  panel(-5, 10, Math.PI);
  lockers(-3.86, 2);
  board(2.76);
  const exit = -doorPosition.x - 5;
  box(graphite, exit, 2.02, 0.29, 2.32, 4.04, 0.31);
  box(0x355451, exit, 1.96, 0.469, 2.01, 3.91, 0.084);
  for (let i = 0; i < 3; i++) box(steel, exit, 0.42 + i * 0.47, 0.52, 1.83, 0.051, 0.028);
  box(graphite, exit, 2.83, 0.521, 1.32, 1.02, 0.055);
  box(0x436261, exit, 2.83, 0.553, 1.16, 0.876, 0.025, true);
  for (let i = -2; i <= 2; i++) box(graphite, exit + i * 0.22, 2.83, 0.581, 0.038, 0.92, 0.04);
  box(graphite, exit, 1.82, 0.534, 1.99, 0.239, 0.112);
  box(brass, exit, 1.82, 0.625, 1.76, 0.122, 0.094);
  box(brass, exit + 0.78, 1.54, 0.533, 0.227, 0.33, 0.054);
  placard(exit, 4.45, 0.36, 1.68, 0.575, "EXIT", "", "#126148", "#dcffdb");
  glow(exit, 4.55, 0.57, 2.76, 0x44ffc0);
  light(exit, 3.7, 1.52, 0x61ffd2, 23, 8);
  panel(5, 10, Math.PI);
  windowBay(0, 3.41, 5.49, 0x805043);
  panel(10, 5, -Math.PI / 2);
  lockers(-4.06, 4);
  board(2.56);
  panel(10, -5, -Math.PI / 2);
  windowBay(-0.71, 3.11, 5.5, 0x3b646a);
  fixture(-0.71, 4.84, 0xb1e1f8);
  panel(0, -5, Math.PI / 2);
  lockers(-3.91, 3);
  placard(1.33, 3, 0.271, 3.71, 1.42, "06", "ISOLATION   /   AUTHORIZED STAFF", "#764032");
  panel(5, -10, 0);
  placard(0, 4.85, 0.255, 4.6, 1.07, "QUARANTINE", "LOT   W – 17    /    DO NOT RELEASE", "#742b22");
  // Recess the casework so the outer pods clear the player's walking line.
  station(5, 0, -10.18);
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.723;
    box(graphite, x, 2.115, 0.298, 1.612, 3.96, 0.28);
    box(i === 0 ? 0x241c1b : 0x446e6b, x, 2.159, 0.45, 1.34, 3.08, 0.034, true);
    for (let j = 0; j < 7; j++) {
      const px = x + random() - 0.5,
        h = 0.63 + random() * 2.25;
      pipe(vector(x, 0.59, 0.475), vector(px, h, 0.49), 0.051, 0x432e29);
      add(new T.IcosahedronGeometry(0.129, 0), j % 2 ? 0xaf4d24 : 0x773920, px, h, 0.49);
    }
    box(i === 0 ? 0xff441b : 0x8fcaba, x, 3.91, 0.46, 0.78, 0.091, 0.05, true);
    for (let k = 0; k < 4; k++) box(steel, x, 0.246 + 0.081 * k, 0.46, 1.19, 0.031, 0.04);
  }
  glow(0, 3.92, 0.65, 3.4, 0xff4817, 0.62);
  light(-1.31, 3.82, 1.56, 0xff602e, 32, 8);
  for (let i = 0; i < 26; i++) {
    const shard = new T.ConeGeometry(0.085 + random() * 0.091, 0.018, 3).rotateY(random() * 6);
    add(shard, i % 3 ? 0x7a9898 : 0xbfd5cb, random() * 3.1 - 1.55, 0.015, 0.66 + random() * 2.8);
  }
  // Roots spread from the broken center pod without creating new obstacles.
  for (let i = 0; i < 19; i++) {
    let p = vector(0, 0.12, 0.51);
    for (let j = 0; j < 7; j++) {
      const q = vector(p.x + (i - 9) * 0.066 + random() * 0.44 - 0.22, 0.066, p.z + random() * 0.645);
      pipe(p, q, 0.091 - j * 0.011, j % 2 ? 0x53251f : 0x653629);
      if (random() < 0.28) add(new T.IcosahedronGeometry(0.09), 0xca652c, q.x, 0.114, q.z);
      p = q;
    }
  }

  station(tablePosition.x, 0, tablePosition.z);
  for (const x of [-0.87, 0.87])
    for (const z of [-2.41, 2.41]) {
      box(graphite, x, 0.88, z, 0.157, 1.76, 0.157);
      box(steel, x, 0.11, z, 0.214, 0.22, 0.214);
    }
  box(steel, 0, 0.52, 0, 1.78, 0.079, 4.9);
  box(graphite, 0, 1.54, 0, 1.96, 0.36, 5.15);
  box(steel, 0, 1.814, 0, 2.05, 0.192, 5.25);
  box(0x998e77, 0, 1.922, 0, 1.96, 0.045, 5.14);
  for (let i = 0; i < 6; i++) {
    box(i % 2 ? 0x866342 : 0x67533a, 0.16, 0.86, -2 + i * 0.78, 1.11, 0.61, 0.72);
    box(paper, 0.723, 0.865, -2 + i * 0.78, 0.016, 0.26, 0.41);
  }
  // Requisition forms, spilled cultures and an abandoned microscope.
  for (let i = 0; i < 16; i++) {
    const x = random() * 1.24 - 0.62,
      z = random() * 2.38 - 1.03;
    add(
      new T.BoxGeometry(0.477, 0.011, 0.663).rotateY(random()),
      i % 4 ? paper : 0x7f714e,
      x,
      1.957 + i * 0.008,
      z,
    );
  }
  for (const x of [-0.52, -0.08, 0.38]) {
    tube(0x6b4930, x, 2.274, 1.93, 0.183, 0.64);
    tube(paper, x, 2.229, 1.93, 0.19, 0.227);
    tube(graphite, x, 2.645, 1.93, 0.166, 0.117);
  }
  box(graphite, 0.21, 2.009, -1.79, 0.67, 0.124, 0.83);
  tube(steel, 0.21, 2.48, -2.06, 0.075, 0.85);
  box(graphite, 0.21, 2.325, -1.774, 0.54, 0.067, 0.62);
  pipe(vector(0.21, 2.69, -1.712), vector(0.21, 3.21, -2.148), 0.136, 0x1e3639);
  box(0x929883, 0.21, 2.86, -1.99, 0.26, 0.248, 0.432);
  for (let i = 0; i < 22; i++)
    add(
      new T.IcosahedronGeometry(0.056 + random() * 0.074),
      i % 2 ? 0x9d3920 : 0xe87e21,
      -0.71 + random() * 0.61,
      2.06,
      random() * 0.9 - 1.04,
    );
  light(-1, 4.88, -0.36, 0xffce88, 31, 10);
  station(0, 0, 0);
  for (let i = 0; i < 46; i++) {
    const x = random() * 16 - 8,
      z = random() * 16 - 8;
    if ((x < 1 && z < 1) || Math.hypot(x - 5, z + 7.85) < 1.15) continue;
    const angle = random() * Math.PI;
    station(x, 0.01 + random() * 0.018, z, angle);
    box(i % 3 ? 0xc1b795 : 0x987a5c, 0, 0, 0, 0.42, 0.004, 0.588);
    for (let j = 0; j < 6; j++) box(0x5a5349, 0, 0.004, 0.151 - j * 0.05, 0.259, 0.002, 0.017);
  }
  for (const [material, parts] of batches) {
    const mesh = new T.Mesh(mergeGeometries(parts), material);
    mesh.receiveShadow = material === solid;
    mesh.castShadow = material === solid;
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    for (const geo of parts) geo.dispose();
  }
  scene.background = new T.Color(0x0a1319);
  scene.fog = new T.FogExp2(0x122126, 0.041);
  scene.add(new T.HemisphereLight(0xb1d6e4, 0x847061, 0.98));
  const sun = new T.DirectionalLight(0xffe1b3, 1.53);
  sun.position.set(-4, 14, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, bottom: -14, top: 14, near: 0.5, far: 32 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.028;
  sun.shadow.bias = -0.00035;
  scene.add(sun);
  return function contactShadow(width) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(width, width * 0.71),
      new T.MeshBasicMaterial({
        map: halo,
        transparent: true,
        depthWrite: false,
        color: 0x050808,
        opacity: 0.92,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);
    return mesh;
  };
}
