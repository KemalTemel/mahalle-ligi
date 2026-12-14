import { squadRig } from './rig.js'
import { action, ease } from './motion.js'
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
  const rig = squadRig(scene)
  const actors = [box, round, rig]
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
  let animationTime = 0
  function person(x, z, id, shirt, stride, sign = 1, work = false) {
    rig.player({
      x,
      z,
      id,
      shirt,
      yaw: sign < 0 ? Math.PI : 0,
      time: animationTime,
      work,
      detail: true,
    })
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
    ball.position.set(0.6, 0.32, -20.6)
    ball.scale.setScalar(0.45)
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
    prev = ''
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function frame(now) {
    requestAnimationFrame(frame)
    const { s, page, low, camera, paused, event, phase: progress } = read(),
      m = s.match
    if (document.hidden || !canvas.clientWidth || now - last < (low ? 31 : 15))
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
      reduce.matches,
      s.form,
      s.tactic,
      s.order,
      camera,
      w,
      h,
      low,
      paused,
    ].join('/')
    if ((reduce.matches || paused) && prev === key) return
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

      prev = key
    }
    const live = m && page === 'live',
      board = page === 'squad',
      hero = !live && !board
    const phase = reduce.matches ? 0.86 : progress
    const t = (animationTime = reduce.matches
      ? 0
      : live
        ? (m.tick + phase) * 3.6
        : now * 0.001)
    const play = live && event ? action(event, phase) : null
    ball.position.set(play?.ballX ?? 0, play?.ballY ?? 0.262, play?.ballZ ?? 0)
    actors.forEach((a) => a.reset())
    ball.scale.setScalar(0.38)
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
            const shirt = l ? colors[k ? (next(s)?.id ?? 1) : s.me] : 0xff5e85
            let yaw = k ? Math.PI : 0,
              run = 0,
              distance = 0,
              dive = 0,
              sideStep = 0
            const attack = play && event.side === k && i === event.actor
            if (play) {
              const { dir, flank } = play
              const seed = i * 2.91 + k * 4.19
              const progress = ease(0.01 + 0.08 * Math.sin(seed), 0.94, phase)
              const travel = progress * (4 + pace * 3 + Math.sin(seed))
              if (attack) {
                x = play.x
                z = play.z
                run = play.run
                distance = play.distance
              } else if (!l) {
                if (k !== event.side && event.shot) {
                  const reaction = ease(0.69, 0.92, phase)
                  dive = flank * sign * reaction * (event.goal ? -0.76 : 0.72)
                  z = flank * reaction * (event.goal ? -1.1 : 0.54)
                }
              } else if (k === event.side && i === 5) {
                x = play.endX + dir * 0.94 - dir * (1 - progress) * 5
                z = play.endZ + (1 - progress) * 4
                if (event.shot) {
                  x -= dir * 13
                  z -= flank * 10
                }
                yaw += Math.PI * ease(0.49, 0.92, phase)
                run = 0.8 * ease(0, 0.19, phase) * (1 - ease(0.61, 0.94, phase))
                distance = progress * 6.4
              } else if (k !== event.side && i === 2) {
                x = play.x + dir * (3.6 - 6 * progress)
                z = play.z - 1.95 + Math.sin(phase * 5) * 0.8
                yaw += 0.4 * Math.sin(phase * 4)
                sideStep = 0.55
                distance = progress * 3
                run = 0.55
              } else {
                x +=
                  dir * (event.shot ? 11 : 0) +
                  sign * (travel - 2.9) +
                  (k ? 0 : [0, 4, -4][s.tactic])
                x = Math.min(35, Math.max(-35, x))
                z += Math.sin(seed + phase * 2) * 2
                if (Math.abs(z - play.z) < 2.6) z = play.z - 3.7 - 0.6 * i
                yaw += Math.atan2(Math.cos(seed + phase * 2) * 3, 6) * sign
                distance = travel
                run =
                  (0.6 + 0.32 * Math.sin(seed)) *
                  ease(0, 0.24, phase) *
                  (1 - ease(0.72, 0.99, phase))
              }
            }
            if (camera === 0 && play && !attack && l) {
              // Keep foreground bodies outside the travelling lens.
              const dz = z - play.ballZ
              if (
                dz > 1.15 &&
                dz < 10 &&
                Math.abs(x - play.ballX) < dz * 0.75 + 2.5
              )
                continue
            }
            rig.player({
              x,
              z,
              id: id + 16 * k,
              number: i + 1,
              shirt,
              yaw,
              time: t,
              run,
              distance,
              phase,
              attack,
              shot: event?.shot,
              keeper: !l,
              dive,
              sideStep,
              detail: !low || attack || Math.abs(x - ball.position.x) < 10,
            })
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
    } else if (board || camera === 2) {
      cam.position.set(0, 72 * zoom, 26 * zoom)
      cam.lookAt(0, 0, 0)
    } else {
      if (camera === 0 && play) {
        const fly = ease(0.62, 0.93, phase),
          d = play.dir
        const x = play.x + (play.ballX - play.x) * fly
        const z = play.z + (play.ballZ - play.z) * fly
        const near = cam.aspect < 1.6 ? 6.7 : 5.84
        cam.position.set(
          x + d * (2.67 - fly * 8.5),
          2.11 + fly * 2.1,
          z + near + fly * 3.6,
        )
        cam.lookAt(x + d * 0.78, 1.51 - 0.25 * fly, z)
      } else {
        const x = ball.position.x
        cam.position.set(x * 0.69, 31 * zoom, 43 * zoom)
        cam.lookAt(x * 0.78, 0, ball.position.z * 0.55)
      }
    }
    ball.rotation.set(ball.position.z * 1.4, 0.22, -ball.position.x * 1.4)
    sky.position.copy(cam.position)
    if (live && event) {
      const fade = reduce.matches
        ? 1
        : Math.min(1, 0.55 + phase * 14, 0.55 + (1 - phase) * 14)
      canvas.style.opacity = String(fade)
    } else canvas.style.opacity = '1'
    renderer.render(scene, cam)
  }
  requestAnimationFrame(frame)
}
