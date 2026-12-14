import * as T from './vendor/three.module.min.js'
import { ease, foot, STRIKE } from './motion.js'

// Rings run from the foot of a bone to its tip, with an elliptical cross section.
function profile(rings, sides = 12) {
  const positions = [],
    indices = []
  for (const [height, width, depth, offset = 0] of rings) {
    const base = positions.length / 3
    for (let i = 0; i < sides; i++) {
      const a = (i * 2 * Math.PI) / sides
      positions.push(offset + Math.cos(a) * depth, height, Math.sin(a) * width)
      if (base) {
        const p = base + i,
          q = base + ((i + 1) % sides)
        indices.push(p - sides, p, q, q, q - sides, p - sides)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
const v = (...a) => new T.Vector3(...a)
const up = v(0, 1, 0)
const pi = Math.PI
const skin = [0xc2784b, 0xf3b681, 0x9c5237, 0xd88b59, 0xe5a574]
const cuts = [0x301d20, 0x221b22, 0x5f3524, 0x211c27, 0x392125]
const boots = [0xff5232, 0x202231, 0xd4fa56, 0xfff3e9]
export function squadRig(scene) {
  const batches = []
  const material = new T.MeshLambertMaterial()
  function batch(geometry, count) {
    const m = new T.InstancedMesh(geometry, material, count)
    m.frustumCulled = false
    m.castShadow = true
    m.receiveShadow = true
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(m)
    batches.push(m)
    return m
  }
  const torso = batch(
    profile([
      [0, 0, 0],
      [0.01, 0.34, 0.22],
      [0.13, 0.307, 0.205],
      [0.39, 0.31, 0.19],
      [0.72, 0.392, 0.23],
      [0.86, 0.428, 0.198],
      [0.93, 0.29, 0.161],
      [1, 0.122, 0.12],
    ]),
    36,
  )
  const head = batch(
    profile([
      [0, 0.064, 0.086, 0.066],
      [0.08, 0.13, 0.135, 0.039],
      [0.34, 0.189, 0.196, 0.012],
      [0.58, 0.208, 0.208],
      [0.85, 0.193, 0.18],
      [1, 0.116, 0.096],
    ]),
    36,
  )
  const hair = batch(
    profile([
      [0, 0.22, 0.206],
      [0.3, 0.231, 0.23],
      [0.72, 0.193, 0.221, 0.024],
      [1, 0.08, 0.085, 0.053],
      [1.01, 0, 0],
    ]),
    36,
  )
  const limb = batch(
    profile(
      [
        [-0.04, 0, 0],
        [0, 0.78, 0.78],
        [0.18, 1, 1],
        [0.63, 0.94, 0.94],
        [1, 0.7, 0.72],
        [1.05, 0, 0],
      ],
      9,
    ),
    820,
  )
  const ell = batch(new T.SphereGeometry(0.5, 10, 7), 1150)
  const block = batch(new T.BoxGeometry(), 680)
  const shoe = batch(
    profile(
      [
        [0, 0.105, 0.228, 0.079],
        [0.23, 0.119, 0.26, 0.088],
        [0.61, 0.112, 0.233, 0.064],
        [0.92, 0.096, 0.124],
        [1, 0, 0],
      ],
      10,
    ),
    66,
  )
  const shadow = batch(new T.CircleGeometry(0.5, 16), 64)
  shadow.material = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.29,
    depthWrite: false,
  })
  shadow.castShadow = false
  shadow.receiveShadow = false
  const dummy = new T.Object3D(),
    color = new T.Color(),
    world = new T.Matrix4(),
    matrix = new T.Matrix4()
  const delta = v()
  function put(mesh, pos, size, col, dir = null) {
    dummy.position.copy(pos)
    dummy.scale.copy(size)
    if (dir?.isVector3) dummy.quaternion.setFromUnitVectors(up, dir)
    else dummy.rotation.set(...(dir || [0, 0, 0]))
    dummy.updateMatrix()
    mesh.setMatrixAt(mesh.count, matrix.multiplyMatrices(world, dummy.matrix))
    mesh.setColorAt(mesh.count++, color.setHex(col))
  }
  function bone(a, b, r, col, shape = limb) {
    delta.subVectors(b, a)
    put(shape, a, v(r, delta.length(), r), col, delta.normalize())
  }
  function bead(x, y, z, w, h, d, c, rot) {
    put(ell, v(x, y, z), v(w, h, d), c, rot)
  }
  const blend = (a, b, f) => a.clone().lerp(b, f)
  function player({
    x,
    z,
    id,
    shirt,
    yaw = 0,
    time = 0,
    distance = 0,
    run = 0,
    attack = false,
    phase = 0,
    shot = false,
    keeper = false,
    dive = 0,
    work = false,
    detail = true,
    number = 0,
    sideStep = 0,
  }) {
    const seed = id * 1.718
    const cycle = distance / 4.2 + (attack ? 0 : seed)
    const swing = Math.cos(cycle * 2 * pi + 0.52) * run
    const idle = Math.sin(time * 2.26 + seed) * (1 - run)
    const bend = attack
      ? ease(0.47, 0.58, phase) * (1 - ease(0.68, 0.91, phase))
      : 0
    const wind = attack
      ? ease(0.49, 0.584, phase) * (1 - ease(0.584, STRIKE, phase))
      : 0
    const reach = attack
      ? ease(0.59, STRIKE, phase) * (1 - ease(0.685, 0.85, phase))
      : 0
    const tilt = Math.abs(dive)
    const face = skin[id % skin.length],
      hairColor = cuts[id % 5],
      white = 0xfffaf0,
      navy = 0x102239
    const trim = id % 2 ? white : 0xffdf74
    const scale = attack ? 1 : 0.97 + (id % 4) * 0.021
    world.makeRotationY(-yaw)
    world.scale(v(scale, scale, scale))
    world.setPosition(x, 0, z)
    put(
      shadow,
      v(0.12, 0.035, 0.045),
      v(1.55 + 0.7 * tilt, 0.79, 1),
      0x142418,
      [-pi / 2, 0, 0],
    )
    const hipY =
      1.64 +
      0.054 * idle +
      0.08 * run * Math.cos(4 * pi * cycle) -
      0.1 * bend -
      (keeper ? 0.17 : 0) -
      0.84 * tilt
    const hip = v(0, hipY, 0.072 * idle - 0.083 * swing - 0.12 * bend)
    const lean =
      0.045 +
      run * 0.225 +
      wind * 0.1 -
      reach * 0.23 +
      (work ? 0.32 : 0) +
      (keeper ? 0.22 : 0)
    const chest = hip
      .clone()
      .add(
        v(lean, 0.925 - 0.11 * run - 0.44 * tilt, 0.096 * swing + dive * 0.81),
      )
    const neck = chest.clone().add(v(0.055, 0.165 - 0.11 * tilt, dive * 0.13))
    const pelvis = hip.clone().add(v(0, -0.068, 0))
    bead(...pelvis.toArray(), 0.641, 0.38, 0.45, navy)
    bone(hip, chest, 1, shirt, torso)
    bone(blend(hip, chest, 0.97), neck, 0.116, face)
    bone(blend(hip, chest, 0.91), blend(hip, chest, 1.005), 0.166, trim)
    const headYaw = idle * 0.48 + 0.11 * Math.sin(time + seed)
    const skull = neck.clone().add(v(0.025, 0, 0))
    put(head, skull, v(1, 0.501, 1), face, [0, headYaw, 0])
    const hx = skull.x,
      hy = skull.y,
      hz = skull.z
    put(
      hair,
      v(hx - 0.016, hy + 0.332, hz),
      v(1, 0.13 + 0.04 * (id % 4), 1),
      hairColor,
    )
    bead(hx - 0.143, hy + 0.29, hz, 0.22, 0.36, 0.389, hairColor)
    if (id % 5 === 0)
      bead(hx - 0.284, hy + 0.451, hz, 0.28, 0.28, 0.28, hairColor)
    if (id % 5 === 2)
      for (let j = 0; j < 5; j++)
        bead(
          hx + 0.08 * Math.sin(j),
          hy + 0.487,
          hz + (j - 2) * 0.079,
          0.31,
          0.187,
          0.17,
          hairColor,
        )
    if (id % 5 === 3)
      bead(
        hx + 0.123,
        hy + 0.456,
        hz,
        0.255,
        0.159,
        0.374,
        hairColor,
        [0.38, 0, 0.15],
      )
    if (detail) {
      const feature = (a, b, c, w, h, d, col) =>
        bead(
          hx + a * Math.cos(headYaw) + c * Math.sin(headYaw),
          hy + b,
          hz + c * Math.cos(headYaw) - a * Math.sin(headYaw),
          w,
          h,
          d,
          col,
          [0, headYaw, 0],
        )
      feature(0.206, 0.206, 0, 0.086, 0.102, 0.07, face)
      feature(0.185, 0.12, 0, 0.024, 0.014, 0.105, 0x7e392d)
      for (const k of [-1, 1]) {
        feature(0.183, 0.267, k * 0.086, 0.038, 0.044, 0.041, 0x24191d)
        feature(0.18, 0.304, k * 0.087, 0.036, 0.018, 0.091, hairColor)
        feature(-0.024, 0.212, k * 0.196, 0.086, 0.129, 0.065, face)
      }
      const collar = blend(hip, chest, 0.865)
      for (const k of [-1, 1]) {
        const a = collar.clone().add(v(0.117, 0.044, k * 0.18))
        const b = collar.clone().add(v(0.088, -0.022, k * 0.392))
        bone(a, b, 0.028, trim)
      }
      const badge = blend(hip, chest, 0.72)
      bead(badge.x + 0.212, badge.y, badge.z - 0.142, 0.047, 0.114, 0.099, trim)
      // Stitched seven-segment numerals, oriented with the spine.
      const digit = [119, 36, 93, 109, 46, 107, 123, 37, 127, 111][
        (number || id + 1) % 10
      ]
      for (let j = 0; j < 7; j++)
        if (digit & (1 << j)) {
          const center = blend(
            hip,
            chest,
            0.53 + [0.15, 0.075, 0.075, 0, -0.075, -0.075, -0.15][j],
          )
          put(
            block,
            center.add(v(-0.217, 0, [0, -1, 1, 0, -1, 1, 0][j] * 0.083)),
            [0, 3, 6].includes(j)
              ? v(0.025, 0.034, 0.189)
              : v(0.025, 0.154, 0.034),
            white,
            [0, 0, -lean],
          )
        }
    }
    for (const k of [-1, 1]) {
      const shoulder = blend(hip, chest, 0.811).add(
        v(k * 0.108 * swing, 0, k * 0.37),
      )
      const forward = k * swing * 0.39 + (work ? 0.37 : 0.04) - k * reach * 0.28
      const elbow = shoulder
        .clone()
        .add(
          v(
            forward,
            -0.386 + 0.102 * run + 0.33 * tilt,
            k * (0.124 + 0.21 * bend) + dive * 0.37,
          ),
        )
      const hand = elbow
        .clone()
        .add(
          v(
            0.123 + 0.282 * run + 0.19 * bend,
            -0.361 + run * (0.349 + k * swing * 0.23) + tilt * 0.39,
            dive * 0.43 + k * 0.046,
          ),
        )
      const sleeve = blend(shoulder, elbow, 0.68)
      bone(shoulder, sleeve, 0.157, shirt)
      bead(...shoulder.toArray(), 0.3, 0.285, 0.295, shirt)
      bone(blend(shoulder, elbow, 0.56), sleeve, 0.147, trim)
      bone(sleeve, elbow, 0.099, face)
      bone(elbow, hand, 0.09, face)
      bead(
        ...hand.toArray(),
        keeper ? 0.225 : 0.145,
        0.224,
        0.149,
        keeper ? white : face,
      )
      const joint = hip.clone().add(v(-k * 0.066 * swing, 0, k * 0.177))
      const ankle = foot(cycle, k, run, attack ? phase : -1, shot)
      const end = v(
        ankle.x * (1 - Math.abs(sideStep)),
        ankle.y,
        ankle.z + ankle.x * sideStep,
      )
      if (keeper) {
        end.z += k * 0.22
        end.x -= 0.17
        end.z -= dive * 0.45
      }
      // Two-link inverse kinematics. Project the knee pole onto the leg plane.
      const ray = end.clone().sub(joint)
      const length = ray.length()
      ray.normalize()
      const pole = v(1, 0, 0.16 * k)
      pole.addScaledVector(ray, -pole.dot(ray)).normalize()
      const knee = blend(joint, end, 0.5).addScaledVector(
        pole,
        Math.sqrt(Math.max(0.002, 0.804 ** 2 - length ** 2 * 0.25)),
      )
      const hem = blend(joint, knee, 0.61)
      bone(joint, hem, 0.209, navy)
      bone(blend(joint, knee, 0.55), hem, 0.161, shirt)
      bone(hem, knee, 0.136, face)
      bead(...knee.toArray(), 0.227, 0.248, 0.221, face)
      bone(knee, end, 0.111, face)
      bone(blend(knee, end, 0.146), end, 0.124, white)
      bone(blend(knee, end, 0.16), blend(knee, end, 0.256), 0.13, shirt)
      const sole = v(end.x, end.y - 0.148, end.z)
      put(shoe, sole, v(1, 0.224, 1), boots[id % 4], [
        0,
        -0.082 * k,
        ankle.pitch,
      ])
      if (detail) {
        bead(sole.x + 0.079, sole.y + 0.032, sole.z, 0.465, 0.058, 0.218, navy)
        for (const f of [0, 0.091])
          bead(
            sole.x + f + 0.081,
            sole.y + 0.159,
            sole.z,
            0.048,
            0.055,
            0.211,
            white,
          )
      }
    }
  }
  return {
    player,
    reset() {
      for (const m of batches) m.count = 0
    },
    sync() {
      for (const m of batches) {
        if (m.count > m.instanceMatrix.count)
          throw Error('Rig capacity exceeded')
        m.instanceMatrix.needsUpdate = true
        if (m.instanceColor) m.instanceColor.needsUpdate = true
      }
    },
  }
}
