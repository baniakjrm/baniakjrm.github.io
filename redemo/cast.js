import * as T from "three";

// The source clips use centimetres and face +Z after the first animation sample.
// Build in the rig's rest coordinates, then bind all parts into one draw per actor.
export function fitCostume(rig, infected) {
  rig.scale.setScalar(1 / 3);
  rig.updateMatrixWorld(true);
  const actor = new T.Group();
  const bones = [];
  const placeholders = [];
  rig.traverse((node) => {
    if (node.isBone) bones.push(node);
    if (node.isMesh) placeholders.push(node);
  });
  for (const mesh of placeholders) {
    mesh.removeFromParent();
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  actor.add(rig);
  const skeleton = new T.Skeleton(bones);
  const joints = Object.fromEntries(
    bones.map((bone, index) => [bone.name.replace("mixamorig", ""), index]),
  );
  const pivot = (name) => bones[joints[name]].getWorldPosition(new T.Vector3());
  const positions = [],
    colors = [],
    indices = [],
    weights = [];
  let joint;
  const bind = (name) => {
    joint = joints[name];
  };

  function part(geometry, color, x, y, z, rotation) {
    if (rotation) geometry.applyQuaternion(rotation);
    geometry.translate(x, y, z);
    const point = new T.Vector3();
    const rgb = new T.Color(color);
    const attr = geometry.attributes.position;
    const count = geometry.index?.count ?? attr.count;
    for (let i = 0; i < count; i++) {
      point.fromBufferAttribute(attr, geometry.index ? geometry.index.getX(i) : i);
      positions.push(point.x, point.y, point.z);
      colors.push(rgb.r, rgb.g, rgb.b);
      indices.push(joint, 0, 0, 0);
      weights.push(1, 0, 0, 0);
    }
    geometry.dispose();
  }

  const box = (color, x, y, z, w, h, d, tilt = 0) =>
    part(new T.BoxGeometry(w, h, d).rotateZ(tilt), color, x, y, z);
  const oval = (color, x, y, z, w, h, d, detail = 0) =>
    part(new T.IcosahedronGeometry(1, detail).scale(w, h, d), color, x, y, z);
  function rod(color, a, b, start, end = start, sides = 9) {
    const axis = b.clone().sub(a);
    const center = a.clone().lerp(b, 0.5);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize());
    part(
      new T.CylinderGeometry(end, start, axis.length(), sides),
      color,
      center.x,
      center.y,
      center.z,
      q,
    );
  }
  function profile(color, x, z, rings) {
    for (let i = 1; i < rings.length; i++) {
      const [base, w, d] = rings[i - 1];
      const [top, u, v] = rings[i];
      const geo = new T.CylinderGeometry(1, 1, top - base, 12);
      const attr = geo.attributes.position;
      for (let j = 0; j < attr.count; j++) {
        const upper = attr.getY(j) > 0;
        attr.setX(j, attr.getX(j) * (upper ? u : w));
        attr.setZ(j, attr.getZ(j) * (upper ? v : d));
      }
      part(geo, color, x, (base + top) / 2, z);
    }
  }

  const coat = infected ? 0xbac3ae : 0xe7772b;
  const trim = infected ? 0x768e84 : 0x9b3821;
  const skin = infected ? 0x9ca48b : 0xbf7c59;
  const shadow = infected ? 0x48433a : 0x7e432f;
  const hair = infected ? 0x454536 : 0x2e201d;
  const pants = infected ? 0x385257 : 0x314350;
  const rubber = 0x19232b,
    canvas = 0x455650,
    metal = 0xbcc5b5;
  const stain = 0x6c2321,
    yellow = 0xffce68;
  bind("Hips");
  profile(pants, 0, 0, [
    [1.53, 0.27, 0.19],
    [1.74, 0.34, 0.245],
    [1.95, 0.31, 0.21],
  ]);
  profile(rubber, 0, 0, [
    [1.79, 0.355, 0.25],
    [1.93, 0.355, 0.25],
  ]);
  box(metal, 0, 1.855, -0.253, 0.16, 0.095, 0.024);
  box(canvas, 0.34, 1.795, 0.04, 0.145, 0.24, 0.24);
  box(rubber, 0.34, 1.84, 0.04, 0.16, 0.075, 0.26);
  bind("Spine");
  profile(coat, 0, 0, [
    [1.89, 0.365, 0.25],
    [2.04, 0.39, 0.265],
    [2.32, 0.36, 0.235],
  ]);
  bind("Spine2");
  profile(coat, 0, 0, [
    [2.17, 0.36, 0.235],
    [2.54, 0.465, 0.29],
    [2.73, 0.475, 0.25],
    [2.86, 0.21, 0.16],
  ]);
  profile(trim, 0, 0, [
    [2.78, 0.22, 0.21],
    [2.94, 0.255, 0.215],
  ]);
  box(rubber, 0, 2.65, -0.245, 0.1, 0.39, 0.07);
  for (const s of [-1, 1]) {
    box(infected ? 0xe2e2cb : rubber, s * 0.17, 2.594, -0.245, 0.094, 0.55, 0.085, -s * 0.34);
    box(trim, s * 0.285, 2.46, -0.205, 0.17, 0.18, 0.07);
    box(metal, s * 0.285, 2.52, -0.242, 0.18, 0.032, 0.02);
  }
  if (!infected) {
    // Radio harness, webbing and rolled field kit.
    box(rubber, 0, 2.46, 0.26, 0.57, 0.75, 0.265);
    box(canvas, 0, 2.48, 0.37, 0.5, 0.58, 0.18);
    box(0x26393b, 0, 2.36, 0.475, 0.44, 0.29, 0.1);
    for (const s of [-1, 1]) {
      box(rubber, s * 0.168, 2.49, 0.481, 0.054, 0.56, 0.026);
      box(metal, s * 0.168, 2.48, 0.509, 0.067, 0.065, 0.028);
    }
    box(yellow, 0, 2.62, 0.47, 0.241, 0.065, 0.022);
    box(rubber, -0.32, 2.65, 0.29, 0.14, 0.27, 0.15);
    box(0x372d25, -0.32, 2.94, 0.29, 0.022, 0.36, 0.022);
    box(0x83e1d7, -0.32, 2.71, 0.372, 0.084, 0.048, 0.02);
  } else {
    box(0xe4ddba, 0.24, 2.39, -0.268, 0.155, 0.21, 0.022, 0.21);
    box(stain, 0.24, 2.42, -0.285, 0.135, 0.052, 0.014, 0.21);
    for (const s of [-1, 1]) {
      bind("Hips");
      box(trim, s * 0.298, 1.645, 0.13, 0.184, 0.84, 0.26, s * 0.16);
      box(coat, s * 0.226, 1.62, 0.234, 0.39, 0.91, 0.078, s * 0.15);
    }
  }

  bind("Neck");
  profile(skin, 0, 0, [
    [2.79, 0.145, 0.15],
    [3.18, 0.142, 0.135],
  ]);
  bind("Head");
  profile(skin, 0, -0.033, [
    [3.01, 0.115, 0.142],
    [3.09, 0.185, 0.206],
    [3.26, 0.236, 0.221],
    [3.46, 0.219, 0.222],
    [3.55, 0.144, 0.152],
  ]);
  oval(skin, 0, 3.213, -0.257, 0.056, 0.085, 0.065);
  for (const s of [-1, 1]) {
    oval(skin, s * 0.223, 3.231, -0.003, 0.052, 0.087, 0.049);
    oval(infected ? 0x37202a : shadow, s * 0.094, 3.269, -0.231, 0.089, 0.055, 0.033);
    box(infected ? 0xffcb69 : 0x201b18, s * 0.092, 3.272, -0.26, 0.052, 0.021, 0.015);
    box(hair, s * 0.098, 3.31, -0.247, 0.126, 0.029, 0.027, s * 0.17);
  }
  if (infected) {
    oval(0x31191b, 0, 3.103, -0.219, 0.115, 0.088, 0.043);
    box(0xe0d2a0, 0.01, 3.139, -0.251, 0.119, 0.031, 0.033);
    oval(hair, 0.096, 3.46, 0.057, 0.18, 0.131, 0.194);
    // The same lobed seed pods break through the lab coat and the specimen tray.
    for (const [name, x, y, z, size] of [
      ["Head", -0.17, 3.42, -0.06, 0.21],
      ["Head", -0.24, 3.25, 0.01, 0.12],
      ["Spine2", -0.36, 2.78, 0.09, 0.265],
      ["Spine2", -0.23, 2.59, -0.19, 0.16],
      ["Spine2", 0.16, 2.58, 0.26, 0.2],
      ["Spine2", -0.25, 2.39, 0.25, 0.16],
    ]) {
      bind(name);
      oval(stain, x, y, z, size * 1.18, size, size, 1);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        const tip = new T.Vector3(
          x + size * Math.sin(a),
          y + size * (0.45 + i * 0.113),
          z + size * Math.cos(a),
        );
        rod(0xa53c24, new T.Vector3(x, y, z), tip, size * 0.32, size * 0.17, 5);
        oval(i % 2 ? 0xf7912d : 0xd6541e, tip.x, tip.y, tip.z, size * 0.39, size * 0.51, size * 0.39);
      }
    }
    bind("Spine2");
    for (let i = 0; i < 6; i++)
      box(stain, -0.22 + 0.036 * i, 2.42, -0.28, 0.031, 0.12 + 0.041 * i, 0.023, 0.14);
  } else {
    profile(hair, 0, 0.023, [
      [3.35, 0.25, 0.253],
      [3.52, 0.258, 0.245],
      [3.627, 0.165, 0.156],
    ]);
    oval(hair, 0, 3.31, 0.139, 0.244, 0.242, 0.145, 1);
    for (let i = -2; i <= 2; i++)
      oval(0x432d24, i * 0.084, 3.536 + i * 0.015, -0.138, 0.115, 0.145, 0.138);
    profile(0x50342b, 0, -0.048, [
      [2.985, 0.113, 0.14],
      [3.052, 0.176, 0.199],
      [3.124, 0.189, 0.207],
    ]);
    box(0x382323, 0, 3.118, -0.248, 0.121, 0.015, 0.012);
  }

  for (const [side, s] of [
    ["Left", -1],
    ["Right", 1],
  ]) {
    const shoulder = pivot(side + "Arm"),
      elbow = pivot(side + "ForeArm"),
      wrist = pivot(side + "Hand");
    const hip = pivot(side + "UpLeg"),
      knee = pivot(side + "Leg"),
      ankle = pivot(side + "Foot");
    bind(side + "Arm");
    oval(coat, shoulder.x, shoulder.y, shoulder.z, 0.214, 0.196, 0.218, 1);
    rod(coat, shoulder, elbow, 0.185, 0.141);
    const armAt = (t) => shoulder.clone().lerp(elbow, t);
    rod(trim, armAt(0.32), armAt(0.51), 0.186, 0.173);
    rod(infected ? stain : yellow, armAt(0.345), armAt(0.425), 0.189, 0.181);
    bind(side + "ForeArm");
    oval(trim, elbow.x, elbow.y, elbow.z, 0.155, 0.156, 0.164, 1);
    rod(infected ? skin : coat, elbow, wrist, 0.145, 0.091);
    rod(infected ? stain : rubber, elbow.clone().lerp(wrist, 0.74), wrist, 0.128, 0.114);
    bind(side + "Hand");
    const glove = infected ? skin : rubber;
    oval(glove, wrist.x, wrist.y - 0.087, wrist.z, 0.105, 0.158, 0.124, 1);
    oval(glove, wrist.x - s * 0.071, wrist.y - 0.079, wrist.z - 0.085, 0.053, 0.1, 0.061);
    for (let f = 0; f < 4; f++) {
      const a = new T.Vector3(wrist.x, wrist.y - 0.14, wrist.z + f * 0.047 - 0.07);
      rod(
        infected ? shadow : glove,
        a,
        a.clone().add(new T.Vector3(-s * 0.041, -0.115 - (infected ? 0.056 : 0), -0.012)),
        0.033,
        0.023,
        5,
      );
    }
    bind(side + "UpLeg");
    rod(pants, hip, knee, 0.18, 0.137);
    box(pants, s * 0.268, 1.33, 0.014, 0.147, 0.325, 0.24);
    box(rubber, s * 0.286, 1.446, 0.014, 0.151, 0.072, 0.26);
    bind(side + "Leg");
    oval(rubber, knee.x, knee.y, knee.z - 0.047, 0.148, 0.176, 0.15, 1);
    rod(pants, knee, ankle, 0.148, 0.097);
    rod(rubber, knee.clone().lerp(ankle, 0.57), ankle, 0.153, 0.133);
    bind(side + "Foot");
    box(rubber, ankle.x, 0.055, ankle.z - 0.075, 0.245, 0.205, 0.435);
    box(0x101719, ankle.x, -0.039, ankle.z - 0.075, 0.259, 0.071, 0.46);
    box(0x465052, ankle.x, 0.121, ankle.z - 0.188, 0.236, 0.049, 0.183);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
  geo.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  geo.computeVertexNormals();
  const mesh = new T.SkinnedMesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }),
  );
  mesh.bind(skeleton, new T.Matrix4());
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  actor.add(mesh);
  rig.position.y = 0.082;
  return actor;
}
