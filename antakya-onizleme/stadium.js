import { district } from './district.js'
import * as T from './vendor/three.module.min.js'
import { formations, next } from './game.js'
export const colors = [
  0x00cabb, 0xee4845, 0x4786fc, 0xff9525, 0xbc77ff, 0xffcf35, 0xff70a3,
  0x243369,
]
export function stadium(canvas, read) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(44, 1, 0.3, 400)

  renderer.shadowMap.type = T.PCFShadowMap
  const dummy = new T.Object3D(),
    color = new T.Color()
  const field = new T.Group()
  scene.add(field)
  function batch(parent, geo, count, lit = true) {
    const mesh = new T.InstancedMesh(
      geo,
      lit ? new T.MeshLambertMaterial() : new T.MeshBasicMaterial(),
      count,
    )
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = lit
    mesh.count = 0
    parent.add(mesh)
    function add(x, y, z, w, h, d, c, angle = 0, tilt = 0, yaw = 0) {
      dummy.position.set(x, y, z)
      dummy.scale.set(w, h, d)
      dummy.rotation.set(tilt, yaw, angle)
      dummy.updateMatrix()
      mesh.setMatrixAt(mesh.count, dummy.matrix)
      mesh.setColorAt(mesh.count++, color.setHex(c))
    }
    add.reset = () => {
      mesh.count = 0
    }
    add.sync = () => {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    return add
  }
  const box = batch(scene, new T.BoxGeometry(), 360)
  const round = batch(scene, new T.DodecahedronGeometry(0.5, 0), 800)
  const body = batch(scene, new T.CylinderGeometry(0.54, 0.4, 1, 9), 60)
  const actors = [box, round, body]
  let setting = '',
    sky
  function build(venue, stage, intro) {
    field.traverse((obj) => {
      obj.geometry?.dispose()
      obj.material?.dispose()
      obj.shadow?.dispose()
      obj.dispose?.()
    })
    field.clear()
    const box = batch(field, new T.BoxGeometry(), 7500)
    const oval = batch(field, new T.DodecahedronGeometry(0.5), 1100)
    const glow = batch(field, new T.BoxGeometry(), 1800, false)
    sky = district(field, box, oval, glow, venue, stage, intro)
    const chalk = 0xfffce3
    box(0, -0.6, 0, 94, 1, 60, 0x526849)
    for (let i = 0; i < 12; i++)
      box(-38.5 + i * 7, -0.11, 0, 7, 0.22, 52, i % 2 ? 0x559854 : 0x488e51)
    for (const k of [-1, 1]) {
      if (k === 1 || intro > 0) box(0, 0.04, k * 24, 80, 0.06, 0.18, chalk)
      box(k * 40, 0.04, 0, 0.18, 0.06, 48, chalk)
      box(k * 28, 0.04, 0, 0.18, 0.06, 25, chalk)
      for (const j of [-1, 1]) {
        box(k * 34, 0.04, j * 12.5, 12, 0.06, 0.18, chalk)
        box(k * 40, 1.65, j * 4, 0.25, 3.3, 0.25, chalk)
        box(k * 41.5, 3.3, j * 4, 3, 0.18, 0.18, chalk)
        box(k * 40, 1, k * 24 * j, 0.12, 2, 0.12, chalk)
        box(k * 40 + 0.5, 1.9, k * 24 * j, 1, 0.6, 0.09, 0xff613c)
      }
      box(k * 40, 3.3, 0, 0.25, 0.25, 8, chalk)

      if (!stage) continue
      for (let i = -8; i <= 8; i++)
        box(k * 43, 1.65, i * 0.5, 0.07, 3.3, 0.05, chalk)
      for (let i = 0; i <= 6; i++)
        box(k * 43, i * 0.55, 0, 0.07, 0.06, 8, chalk)
    }
    box(0, 0.04, 0, 0.18, 0.06, 48, chalk)
    for (let i = 0; i < 1100; i++) {
      const x = ((i * 31.738) % 83) - 41,
        z = ((i * i * 0.618) % 51) - 25
      box(
        x,
        0.008,
        z,
        0.05 + (i % 7) * 0.05,
        0.012,
        0.08,
        i % 2 ? 0x75a761 : 0x477f40,
      )
    }
    const circle = new T.Mesh(
      new T.RingGeometry(6.8, 7, 60),
      new T.MeshBasicMaterial({ color: chalk }),
    )
    circle.rotation.x = -Math.PI / 2
    circle.position.y = 0.08
    field.add(circle)
  }
  function person(x, z, id, shirt, stride, side = 1, work = false) {
    const skin = [0xe39566, 0xac633d, 0xffba86, 0xcf7f55][id % 4]
    const hair = [0x3f2221, 0x211d2b, 0x482824, 0x2c1d1a][id % 4]
    const shorts = side === 1 ? 0x182943 : 0xe3ecf1
    const bounce = Math.abs(stride) * 0.18
    const y = bounce + 1.91
    round(x + 0.23, 0.06, z + 0.19, 1.58, 0.045, 1, 0x345f39)
    body(x, y, z, 1.05, 1.15, 0.78, shirt, work ? -0.19 : 0)
    round(x, y - 0.62, z, 1.07, 0.64, 0.74, shorts)
    round(x, y + 0.56, z, 0.55, 0.21, 0.53, 0xfff0ce)
    round(x, y + 0.68, z, 0.36, 0.45, 0.36, skin)
    round(x, y + 1.02, z, 0.81, 0.94, 0.82, skin)
    round(x, y + 1.28, z, 0.92, 0.61, 0.86, hair)
    round(x - 0.22 * side, y + 1.12, z, 0.52, 0.67, 0.83, hair)
    if (id % 4 === 0)
      round(x - 0.48 * side, y + 1.29, z, 0.54, 0.56, 0.51, hair)
    for (const k of [-1, 1]) {
      round(
        x + 0.32 * side,
        y + 1.05,
        z + k * 0.16,
        0.086,
        0.106,
        0.1,
        0x342333,
      )
      const leg = stride * k
      const dx = x + leg
      round(
        x + leg * 0.39,
        0.95 + bounce,
        z + k * 0.25,
        0.43,
        0.78,
        0.39,
        skin,
        -leg * 0.78,
      )
      round(
        dx,
        0.45 + Math.max(0, -leg) * 0.4,
        z + k * 0.25,
        0.32,
        0.84,
        0.34,
        0xfff5dd,
        -leg * 0.38,
      )
      round(
        dx + 0.06 * side,
        0.16 + Math.max(0, -leg) * 0.52,
        z + k * 0.25,
        0.6,
        0.29,
        0.37,
        id % 2 ? 0x132640 : 0xeb552f,
      )
      const arm = work ? 0.48 * side : -leg * 0.68
      round(x + arm * 0.3, y + 0.2, z + k * 0.55, 0.46, 0.66, 0.47, shirt, arm)
      round(x + arm, y - 0.22, z + k * 0.65, 0.28, 0.72, 0.3, skin, arm)
      round(x + arm * 1.32, y - 0.5, z + k * 0.65, 0.28, 0.31, 0.29, skin)
    }
  }
  function opening(t, intro) {
    const x = intro === 0 ? -2 + 2 * Math.sin(t * 0.42) : -2
    person(x, -23, 0, 0xff7839, Math.sin(t * 4) * 0.13, 1, true)
    if (intro === 0) box((x - 39) * 0.5, 0.06, -24, x + 41, 0.05, 0.2, 0xfff9e2)
    box(x + 0.86, 0.51, -24, 0.87, 0.85, 0.68, 0xffc553)
    box(x + 0.6, 1, -24, 0.13, 1.18, 0.12, 0x444056, 0.46)
    for (const j of [-1, 1])
      round(x + 0.84, 0.29, -24 + j * 0.4, 0.6, 0.6, 0.21, 0x253546)
    person(2.6, -21.2, 1, 0x20cbbf, 0, -1, true)
    person(4.7, -23.4, 2, 0x4763be, 0, -1, true)
    for (let i = 0; i < 8; i++) {
      box(2.05, 1.11, -21.8 + i * 0.16, 0.065, 1.38, 0.05, 0xfff4c8)
      box(2.06, 0.46 + i * 0.18, -21.24, 0.06, 0.04, 1.2, 0xfff4c8)
    }
    box(4.1, 1.22, -22.64, 0.68, 0.94, 0.54, 0xffdc65)
    for (const a of [-1, 1])
      box(4.1 + 0.33 * a, 1.22, -22.35, 0.055, 1, 0.055, 0x433326)
    box(4.1, 1.74, -22.64, 0.78, 0.15, 0.67, 0x243442)
    const closeGroup = (i) => -3.6 - i * 1.43
    if (intro === 2)
      for (let i = 0; i < 5; i++)
        person(closeGroup(i), -22 + Math.cos(i) * 2, i + 2, colors[i], 0)
    ball.position.set(0.6, 0.53, -20.6)
    ball.scale.setScalar(0.76)
  }
  const ball = new T.Mesh(
    new T.IcosahedronGeometry(0.69, 1),
    new T.MeshStandardMaterial({ color: 0xffffff }),
  )
  scene.add(ball)
  ball.castShadow = true
  const patch = new T.CircleGeometry(0.198, 5)
  const ink = new T.MeshBasicMaterial({ color: 0x1b2436 })
  const dirs = new T.IcosahedronGeometry(0.684).getAttribute('position')
  const seen = new Set()
  for (let i = 0; i < dirs.count; i++) {
    const axis = new T.Vector3().fromBufferAttribute(dirs, i)
    if (seen.has(axis.toArray().join())) continue
    seen.add(axis.toArray().join())
    const dot = new T.Mesh(patch, ink)
    dot.position.copy(axis)
    dot.lookAt(axis.clone().multiplyScalar(2))
    ball.add(dot)
  }
  const crest = new T.Group(),
    shape = new T.Shape()
  shape.moveTo(-4, 4)
  shape.lineTo(0, 5)
  shape.lineTo(4, 4)
  shape.lineTo(4, 0)
  shape.quadraticCurveTo(4, -3, 0, -5)
  shape.quadraticCurveTo(-4, -3, -4, 0)
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.65,
    bevelSize: 0.25,
    bevelThickness: 0.22,
  })
  function badge(scale, z, c) {
    const mesh = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color: c, metalness: 0.3 }),
    )
    mesh.scale.set(scale, scale, 1)
    mesh.position.z = z
    crest.add(mesh)
    return mesh
  }
  badge(1, 0, 0xffd881)
  badge(0.9, 0.35, 0x112440)
  const face = badge(0.76, 0.68, colors[0])
  const star = new T.Mesh(
    new T.OctahedronGeometry(2),
    new T.MeshStandardMaterial({ color: 0xffedab }),
  )
  star.position.z = 1.7
  crest.add(star)
  scene.add(crest)
  let last = -1000,
    prev = '',
    begin = 0,
    from = new T.Vector3(),
    target = new T.Vector3()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function frame(now) {
    requestAnimationFrame(frame)
    const { s, page, low, wide, paused, speed } = read(),
      m = s.match
    if (document.hidden || !canvas.clientWidth || now - last < (low ? 40 : 20))
      return
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      ratio = low ? 0.95 : Math.min(1.6, devicePixelRatio)
    const key = [
      s.story.venue,
      s.story.stage,
      s.story.intro,
      page,
      s.me,
      s.year,
      s.results.length,
      m?.tick,
      s.form,
      s.tactic,
      s.order,
      wide,
      w,
      h,
      low,
      paused,
    ].join('/')
    if (reduce.matches && prev === key) return
    const { venue, stage, intro } = s.story
    const environment = [venue, stage, intro, low].join()
    if (setting !== environment) {
      renderer.shadowMap.enabled = !low
      build(venue, stage, intro)
      setting = environment
    }
    last = now
    if (prev !== key) {
      if (
        renderer.getPixelRatio() !== ratio ||
        canvas.width !== Math.floor(w * ratio) ||
        canvas.height !== Math.floor(h * ratio)
      ) {
        renderer.setPixelRatio(ratio)
        renderer.setSize(w, h, false)
      }
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      begin = now
      prev = key
      from.copy(ball.position)
    }
    const t = reduce.matches || paused ? 0 : now * 0.001
    const live = m && page === 'live',
      board = page === 'squad',
      hero = !live && !board
    const phase =
      reduce.matches || paused ? 1 : Math.min(1, ((now - begin) * speed) / 1150)
    const dir = m?.side ? -1 : 1,
      tick = m?.tick || 0
    const bx =
        live && tick
          ? dir * (m.shot ? (m.goal ? 42 : 38) : 9 + (tick % 4) * 5)
          : 0,
      bz = live ? (m.shot ? 0 : Math.sin(tick * 3.7) * 15) : 0
    target.set(bx, 0.74, bz)
    ball.position.lerpVectors(from, target, phase)
    ball.position.y = 0.74 + Math.sin(phase * Math.PI) * (m?.shot ? 3 : 1)
    actors.forEach((a) => a.reset())
    ball.scale.setScalar(1)
    if (intro < 3) opening(t, intro)
    else
      for (let k = 0; k < 2; k++) {
        if (board && k) break
        let index = 0
        const lines = [1, ...formations[k ? 0 : s.form].split('-').map(Number)]
        lines.forEach((count, l) => {
          for (let j = 0; j < count; j++) {
            const i = index++,
              sign = k ? -1 : 1,
              id = k ? i : s.order[i]
            const pace = k ? 1 : s.energy[id] / 100
            let x = board
                ? [-35, -17, 4, 26][l] + (l ? [0, 6, -6][s.tactic] : 0)
                : sign * [-38, -21, -5, 11][l],
              z = ((j - (count - 1) / 2) * 38) / count
            if (l && !board) {
              x +=
                ball.position.x * 0.48 +
                Math.sin(t * 1.7 + i) * pace * 2 +
                (k ? 0 : [0, 5, -5][s.tactic])
              z += Math.cos(t * 1.4 + i) * 1.5 + ball.position.z * 0.18
            }
            if (live && tick && m.side === k && m.actor === i) {
              x = dir * (m.shot ? 26 : bx - 1.5) - dir * (1 - phase) * 6
              z = bz
            }
            if (!l && live && k !== m.side && m.shot) z = m.goal ? 2 : 0
            const shirt = l ? colors[k ? (next(s)?.id ?? 1) : s.me] : 0xff5e85
            const stride =
              board || paused ? 0 : Math.sin(t * 10 + i) * 0.58 * pace
            person(x, z, id, shirt, stride, sign)
            if (board)
              box(
                x,
                3.9,
                z,
                3 * pace,
                0.28,
                0.32,
                pace < 0.55 ? 0xff6335 : 0xafff51,
              )
          }
        })
      }
    if (stage >= 2 && intro === 3)
      for (let i = 0; i < (stage === 3 ? 8 : 4); i++)
        person(
          (i % 2 ? 1 : -1) * (15 + Math.floor(i / 2) * 2),
          -25,
          i,
          colors[i],
          0,
        )
    actors.forEach((a) => a.sync())
    crest.visible = hero && intro === 3 && page === 'fixtures'
    if (live && m.shot && phase < 0.45) {
      const kick = phase / 0.45
      ball.position.lerpVectors(
        from,
        target.clone().set(dir * 27, 0.74, 0),
        kick,
      )
    } else if (live && m.shot) {
      ball.position.lerpVectors(
        new T.Vector3(dir * 27, 0.74, 0),
        target,
        (phase - 0.45) / 0.55,
      )
      ball.position.y += Math.sin(((phase - 0.45) / 0.55) * Math.PI) * 2
    }
    const zoom = Math.max(1, 1.98 / cam.aspect)
    if (intro < 3) {
      const close = cam.aspect < 1.2
      const cx = [0, 3.4, -2.6][intro]
      cam.position.set(cx + Math.sin(t * 0.22) * 0.65, 6.1, close ? -6 : -9)
      cam.lookAt(cx, 4.06, -23)
    } else if (hero) {
      cam.position.set(9 + Math.sin(t * 0.25) * 3, 11, 36)
      cam.lookAt(0, 5, -7)
      crest.position.set(-3, 9, 17)
      crest.rotation.set(-0.22, 0.48 + Math.sin(t) * 0.25, 0)
      face.material.color.setHex(colors[s.me])
      star.rotation.z = s.me * 0.39
      star.scale.set(1 + (s.me % 3) * 0.15, 1.4 - (s.me % 2) * 0.5, 0.5)
    } else if (board || wide) {
      cam.position.set(0, 72 * zoom, 26 * zoom)
      cam.lookAt(0, 0, 0)
    } else {
      const x = ball.position.x
      cam.position.set(x * 0.69, 31 * zoom, 43 * zoom)
      cam.lookAt(x * 0.78, 0, ball.position.z * 0.55)
    }
    ball.rotation.set(ball.position.z * 1.4, 0.22, -ball.position.x * 1.4)
    sky.position.copy(cam.position)
    renderer.render(scene, cam)
  }
  requestAnimationFrame(frame)
}
