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
  scene.background = new T.Color(0xffb384)
  scene.fog = new T.FogExp2(0xffbf99, 0.004)
  const sun = new T.DirectionalLight(0xffe1bb, 2.3)
  sun.position.set(-50, 80, 35)
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0x9180af, 1.65))
  const cube = new T.BoxGeometry(),
    mat = new T.MeshStandardMaterial({ roughness: 0.84 })
  const town = new T.InstancedMesh(cube, mat, 3000),
    team = new T.InstancedMesh(cube, mat, 400)
  scene.add(town, team)
  const dummy = new T.Object3D(),
    color = new T.Color()
  let group = town,
    n = 0
  function box(x, y, z, w, h, d, c, angle = 0, tilt = 0) {
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(tilt, 0, angle)
    dummy.updateMatrix()
    group.setMatrixAt(n, dummy.matrix)
    group.setColorAt(n++, color.setHex(c))
  }
  const chalk = 0xfffce3
  box(0, -0.6, 0, 94, 1, 60, 0x277759)
  for (let i = 0; i < 12; i++)
    box(-38.5 + i * 7, -0.11, 0, 7, 0.22, 52, i % 2 ? 0x369765 : 0x30905e)
  for (const k of [-1, 1]) {
    box(0, 0.04, k * 24, 80, 0.06, 0.18, chalk)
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
    for (let i = -8; i <= 8; i++)
      box(k * 43, 1.65, i * 0.5, 0.07, 3.3, 0.05, chalk)
    for (let i = 0; i <= 6; i++) box(k * 43, i * 0.55, 0, 0.07, 0.06, 8, chalk)
    for (let i = 0; i < 6; i++) {
      box(k * (46 + i), i * 0.65, 0, 1.2, 1.5, 53, 0x426074)
      for (let j = -25; j < 26; j++)
        box(
          k * (46 + i),
          i * 0.65 + 1,
          j,
          0.6,
          0.75,
          0.65,
          [0xf36642, 0xf9d861, 0x36516c, 0xffead4][
            (j * j + i * 7 + j + 48) % 4
          ],
        )
    }
  }
  box(0, 0.04, 0, 0.18, 0.06, 48, chalk)
  const lamp = new T.MeshBasicMaterial({ color: 0xfffbd4 })
  for (const x of [-37, 37]) {
    const panel = new T.Mesh(new T.BoxGeometry(7, 2, 0.2), lamp)
    panel.position.set(x, 18, -31.5)
    scene.add(panel)
    const light = new T.PointLight(0xffefce, 620, 65, 1.8)
    light.position.set(x, 17, -26)
    scene.add(light)
  }
  const circle = new T.Mesh(
    new T.RingGeometry(6.8, 7, 60),
    new T.MeshBasicMaterial({ color: chalk }),
  )
  circle.rotation.x = -Math.PI / 2
  circle.position.y = 0.08
  scene.add(circle)
  for (let i = 0; i < 6; i++) {
    box(0, i * 0.75, -29 - i, 91, 1.5, 1.1, 0x32576a)
    for (let j = -44; j < 45; j++)
      box(
        j,
        i * 0.75 + 1,
        -29 - i,
        0.72,
        0.85,
        0.7,
        [0xe65737, 0xffdfa7, 0x166779, 0xf89e39, 0x253353][
          (i * 3 + j * j + 2 * j + 15) % 5
        ],
      )
  }
  box(0, 1, -27, 90, 2, 0.5, 0x14324b)
  for (let j = -43; j <= 43; j += 3)
    box(j, 1, -26.7, 2, 0.45, 0.1, j % 2 ? 0xff915b : 0x15dabe)
  for (let i = -12; i <= 12; i++) {
    const x = i * 7,
      h = 6 + ((i * i + 7 * i + 28) % 9),
      z = -41 - ((i * i) % 5)
    box(
      x,
      h / 2,
      z,
      6.9,
      h,
      7,
      [0xffcb91, 0xf39068, 0xffebc4, 0xe0a281][(i + 12) % 4],
    )
    for (const j of [-1, 1])
      box(x + j * 1.8, h + 0.55, z, 4, 0.48, 8, 0xac4332, -j * 0.34)
    for (let y = 4; y < h; y += 3)
      for (const j of [-2, 0, 2])
        box(x + j, y, z + 3.53, 1, 1.7, 0.12, 0x415971)
    if (i % 3 === 0) {
      box(x, 4, -36, 0.6, 8, 0.6, 0x69472d)
      box(x, 7, -36, 2, 8 + ((i * i) % 4), 2, 0x206550)
    }
    const hill = new T.Mesh(
      new T.ConeGeometry(29, 30 + ((i * i) % 18), 6),
      new T.MeshStandardMaterial({ color: i % 2 ? 0x89667a : 0xb77969 }),
    )
    hill.position.set(i * 15, 2, -85 - ((i * i) % 9))
    scene.add(hill)
  }
  for (const x of [-37, 37]) {
    box(x, 9, -32, 0.55, 18, 0.55, 0x26394b)
    box(x, 18, -32, 8, 3, 0.55, 0x27374a)
    for (let i = -3; i <= 3; i++)
      for (let j = 0; j < 2; j++)
        box(x + i, 17.4 + j * 1.2, -31.6, 0.75, 0.8, 0.25, 0xffffdf)
  }
  town.count = n
  group = team
  team.frustumCulled = false
  const ball = new T.Mesh(
    new T.IcosahedronGeometry(0.69, 1),
    new T.MeshStandardMaterial({ color: 0xffffff }),
  )
  scene.add(ball)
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
    n = 0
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
          box(x, 0.105, z, 2, 0.035, 1.1, 0x216348)
          box(x, 1.7, z, 1.25, 1.44, 1.08, shirt)
          box(x, 1.05, z, 1.19, 0.54, 1.06, k ? 0xfff5dc : 0x15243a)
          box(x, 2.76, z, 0.94, 0.92, 0.94, id % 3 ? 0xe8a476 : 0xa45c42)
          box(x, 3.19, z, 1, 0.35, 1, id % 4 ? 0x372636 : 0x814728)
          for (const side of [-1, 1]) {
            box(
              x + side * stride,
              0.56,
              z + side * 0.32,
              0.43,
              0.95,
              0.45,
              0x17283b,
              side * stride,
            )
            box(
              x - side * stride,
              1.79,
              z + side * 0.73,
              0.42,
              1,
              0.4,
              shirt,
              -side * stride,
            )
          }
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
    team.count = n
    team.instanceMatrix.needsUpdate = true
    team.instanceColor.needsUpdate = true
    crest.visible = hero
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
    if (hero) {
      cam.position.set(18 + Math.sin(t * 0.25) * 3, 14, 42)
      cam.lookAt(0, 4, -5)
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
    renderer.render(scene, cam)
  }
  requestAnimationFrame(frame)
}
