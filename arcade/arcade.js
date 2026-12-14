import { cabinets, buildRoom, screenY, screenWidth, screenHeight, eyeHeight } from "./room.js";

const canvas = document.querySelector("canvas");
const links = [...document.querySelectorAll("nav a")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const vertex = `
attribute vec3 point, tint;
attribute vec2 uv;
attribute float surface;
uniform vec3 eye;
uniform vec2 heading, pitch, lens;
varying vec2 atlas;
varying vec3 color, world;
varying float kind;
void main(){
  vec3 p=point-eye;
  float side=dot(p.xz,heading);
  float forward=dot(p.xz,vec2(heading.y,-heading.x));
  float up=p.y*pitch.x-forward*pitch.y;
  float depth=forward*pitch.x+p.y*pitch.y;
  gl_Position=vec4(vec2(side,up)*lens,depth*1.002-.041,depth);
  color=tint;atlas=uv;kind=surface;world=point;
}`;
const fragment = `
precision highp float;
uniform sampler2D sheet;
varying vec2 atlas;
varying vec3 color,world;
varying float kind;
uniform float selected;
uniform float time;
uniform vec2 resolution;
float pool(vec2 p){return max(0.,1.-length(p));}
void main(){
  vec3 rgb=color;
  if(kind>.5) rgb*=texture2D(sheet,atlas).rgb;
  if(kind>1.5 && kind<2.5){
    vec2 p=world.xz;
    float side=abs(p.x);
    float wash=pool(vec2((side-.94)*.7,(p.y-.19)*.62));
    vec3 hue=p.x<0.?vec3(.03,.5,.84):vec3(.93,.08,.36);
    rgb=rgb*.9+hue*wash*wash*.48;
    rgb*=.23+.77*smoothstep(.0,.19,max(abs(side-.89)-.61,p.y-.23));
    rgb+=vec3(.22,.03,.31)*pool(vec2(p.x*.34,(p.y-2.)*.78))*.38;
  }
  if(kind>2.5){
    vec2 p=vec2((atlas.x-.5)*4.-(kind-3.),(atlas.y-.5)*5.33333);
    vec2 edge=max(abs(p-.5)-vec2(.445,.426),vec2(0.));
    float mask=1.-smoothstep(.051,.056,length(edge*vec2(1.,.75)));
    float shine=1.-smoothstep(.0,.12,abs(p.x+.45*p.y-.31));
    rgb+=vec3(.076,.079,.105)*shine;
    rgb*=.975+.025*cos(97.*p.y-time*4.);
    if(p.y>.823)rgb*=.87+.13*cos(time*4.);
    if(abs(kind-selected)<.25)rgb*=1.19;
    rgb=mix(vec3(.026,.02,.068),rgb,mask);
  }
  vec2 edge=gl_FragCoord.xy/resolution-.5;
  rgb*=1.-.76*pow(dot(edge,edge)*1.8,2.);
  gl_FragColor=vec4(rgb,1.);
}`;

function createRenderer(gl, image) {
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const data = buildRoom();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  let offset = 0;
  for (const [name, size] of Object.entries({ point: 3, uv: 2, tint: 3, surface: 1 })) {
    const index = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, 36, offset);
    offset += size * 4;
  }
  gl.enable(gl.DEPTH_TEST);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const uniform = {};
  for (const name of ["heading", "pitch", "eye", "lens", "time", "selected", "resolution"])
    uniform[name] = gl.getUniformLocation(program, name);
  return (camera, hover, seconds) => {
    const { x, y, z, yaw, tilt, tan } = camera;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(uniform.eye, x, y, z);
    gl.uniform2f(uniform.heading, Math.cos(yaw), Math.sin(yaw));
    gl.uniform2f(uniform.pitch, Math.cos(tilt), Math.sin(tilt));
    gl.uniform2f(uniform.lens, 1 / (tan * aspect), 1 / tan);
    gl.uniform2f(uniform.resolution, canvas.width, canvas.height);
    gl.uniform1f(uniform.time, seconds);
    gl.uniform1f(uniform.selected, hover < 0 ? -1 : hover + 3);
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 9);
  };
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const camera = { x: 0, y: eyeHeight, z: 3.75, yaw: 0, tilt: 0, tan: 0.55 };
let aspect = 1,
  hover = -1,
  drag = null,
  trip = null;
const keys = new Set();
const movement = ["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"];

function resize() {
  aspect = innerWidth / innerHeight;
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2050000 / (innerWidth * innerHeight)));
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
  if (!trip) camera.tan = Math.max(0.563, 0.496 / aspect);
}

// Intersect the pointer ray with each cabinet's oriented box, including the side panels.
function pick(x, y) {
  const { yaw, tilt, tan } = camera;
  const u = ((2 * x) / innerWidth - 1) * tan * aspect;
  const v = (1 - (2 * y) / innerHeight) * tan;
  const forward = Math.cos(tilt) - v * Math.sin(tilt);
  const dx = Math.cos(yaw) * u + Math.sin(yaw) * forward;
  const dz = Math.sin(yaw) * u - Math.cos(yaw) * forward;
  const dy = Math.sin(tilt) + v * Math.cos(tilt);
  let result = -1,
    nearest = Infinity;
  cabinets.forEach(({ x, angle }, index) => {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const rx = camera.x - x;
    const axes = [
      [rx * c - camera.z * s, dx * c - dz * s, -0.69, 0.69],
      [camera.y, dy, 0, 2.48],
      [rx * s + camera.z * c, dx * s + dz * c, -0.835, 0.22],
    ];
    let near = 0,
      far = Infinity;
    for (const [origin, dir, min, max] of axes) {
      if (Math.abs(dir) < 0.00001) {
        if (origin < min || origin > max) return;
        continue;
      }
      const a = (min - origin) / dir,
        b = (max - origin) / dir;
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
    }
    if (near <= far && near < nearest) {
      nearest = near;
      result = index;
    }
  });
  return result;
}
function move(dt) {
  const pressed = (a, b) => Number(keys.has(a) || keys.has(b));
  const forward = pressed("w", "arrowup") - pressed("s", "arrowdown");
  const right = Number(keys.has("d")) - Number(keys.has("a"));
  camera.yaw += (Number(keys.has("arrowright")) - Number(keys.has("arrowleft"))) * dt * 1.85;
  const stride = (dt * 2.25) / Math.max(1, Math.hypot(forward, right));
  const c = Math.cos(camera.yaw),
    s = Math.sin(camera.yaw);
  camera.x = clamp(camera.x + stride * (forward * s + right * c), -3.82, 3.82);
  camera.z = clamp(camera.z + stride * (right * s - forward * c), 0.93, 6.6);
}
function launch(index) {
  if (trip || index < 0) return;
  if (reduce.matches) {
    location.assign(links[index].href);
    return;
  }
  keys.clear();
  const { angle, x } = cabinets[index];
  const yaw = -angle - camera.yaw;
  const target = {
    x: x + Math.sin(angle) * 1.46,
    z: Math.cos(angle) * 1.46,
    y: screenY,
    yaw: camera.yaw + Math.atan2(Math.sin(yaw), Math.cos(yaw)),
    tilt: 0,
    tan: Math.max(0.48, 0.58 / aspect),
  };
  const distance = Math.hypot(target.x - camera.x, target.z - camera.z);
  trip = {
    index,
    from: { ...camera },
    target,
    start: performance.now(),
    approach: clamp(distance * 260, 340, 1120),
  };
  document.body.classList.add("entering");
}
const ease = (t) => t * t * (3 - 2 * t);
function animateTrip(now) {
  const { index, from, target, start, approach } = trip;
  const elapsed = now - start;
  const progress = ease(clamp(elapsed / approach, 0, 1));
  for (const field in camera) camera[field] = from[field] + (target[field] - from[field]) * progress;
  if (elapsed < approach) return;
  const t = clamp((elapsed - approach) / 650, 0, 1);
  const { angle, x } = cabinets[index];
  const distance = 1.46 - 0.94 * ease(t);
  camera.x = x + Math.sin(angle) * distance;
  camera.z = Math.cos(angle) * distance;
  const fill = (Math.min(screenHeight, screenWidth / aspect) * 0.48) / (distance - 0.042);
  camera.tan = target.tan + (fill - target.tan) * ease(t);
  document.body.style.setProperty("--fade", clamp((t - 0.84) / 0.16, 0, 1));
  if (t === 1 && !trip.done) {
    trip.done = true;
    location.assign(links[index].href);
  }
}
function controls() {
  canvas.onpointerdown = (e) => {
    if (trip || drag || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw: camera.yaw,
      tilt: camera.tilt,
      moved: false,
    };
  };
  canvas.onpointermove = (e) => {
    if (trip) return;
    if (drag) {
      if (e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 6) drag.moved = true;
      if (drag.moved) {
        camera.yaw = drag.yaw - (dx * 3) / innerWidth;
        camera.tilt = clamp(drag.tilt + (dy * 2) / innerHeight, -0.62, 0.62);
        hover = -1;
        canvas.style.cursor = "grabbing";
      }
    } else {
      hover = pick(e.clientX, e.clientY);
      canvas.style.cursor = hover >= 0 ? "pointer" : "grab";
    }
  };
  canvas.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const click = !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) <= 7;
    drag = null;
    canvas.style.cursor = "grab";
    if (click) launch(pick(e.clientX, e.clientY));
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  canvas.onpointerleave = () => {
    hover = -1;
  };
  window.addEventListener("keydown", (e) => {
    if (trip || e.altKey || e.metaKey || e.ctrlKey) return;
    const key = e.key.toLowerCase();
    if (key === "escape") document.activeElement.blur();
    if (movement.includes(key)) {
      keys.add(key);
      e.preventDefault();
      hover = -1;
    }
    if ((key === "enter" || key === " ") && !e.target.closest("a")) {
      e.preventDefault();
      launch(pick(innerWidth / 2, innerHeight / 2));
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener("blur", () => {
    keys.clear();
    drag = null;
  });
  links.forEach(
    (link, index) =>
      (link.onclick = (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        launch(index);
      }),
  );
  window.addEventListener("resize", resize);
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    if (trip) Object.assign(camera, trip.from);
    trip = null;
    drag = null;
    hover = -1;
    keys.clear();
    document.body.classList.remove("entering");
    document.body.style.removeProperty("--fade");
    resize();
  });
}

async function boot() {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const image = new Image();
  image.src = "./arcade/room.webp";
  await image.decode();
  const draw = createRenderer(gl, image);
  resize();
  controls();
  let previous = 0;
  function frame(now) {
    const elapsed = now - previous;
    if (trip || drag || keys.size || elapsed >= 80 || !previous) {
      const dt = Math.min(elapsed * 0.001, 0.05);
      if (trip) animateTrip(now);
      else move(dt);
      draw(camera, hover, reduce.matches ? 0 : now * 0.001);
      previous = now;
    }
    requestAnimationFrame(frame);
  }
  frame(performance.now());
  document.body.classList.add("ready");
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    document.body.classList.remove("ready");
  });
  canvas.addEventListener("webglcontextrestored", () => location.reload());
}
boot().catch(console.error);
