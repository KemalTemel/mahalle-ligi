export const STRIKE = 0.64,
  TOUCH = [0.2, 0.4],
  DURATION = 3600
export const clamp = (x) => Math.min(1, Math.max(0, x))
export function ease(a, b, x) {
  const f = clamp((x - a) / (b - a))
  return f * f * (3 - 2 * f)
}
const mix = (x, y, t) => x + (y - x) * t
const pulse = (a, b, c, t) => ease(a, b, t) * (1 - ease(b, c, t))
export function foot(cycle, k, run, t, shot) {
  // During stance the planted foot travels backwards exactly as fast as the hips.
  const f = (((cycle + (k > 0 ? 0.5 : 0)) % 1) + 1) % 1
  const swing = clamp((f - 0.36) / 0.64)
  let x =
    run * (f < 0.36 ? 0.756 - 4.2 * f : -0.756 * Math.cos(Math.PI * swing))
  let y = 0.159 + run * 0.483 * Math.sin(swing * Math.PI) * (1.3 - 0.8 * swing)
  let pitch = run * -0.49 * Math.sin(swing * Math.PI)
  if (t >= 0) {
    const plant = ease(0.488, 0.562, t) * (1 - ease(0.68, 0.81, t))
    x = mix(x, k < 0 ? 0.29 : -0.21, plant)
    y = mix(y, 0.16, plant)
    if (k > 0) {
      const back = pulse(0.5, 0.578, STRIKE, t)
      const hit = ease(0.58, STRIKE, t) * (1 - ease(0.69, 0.83, t))
      const lift = pulse(STRIKE, 0.696, 0.81, t)
      x += -0.77 * back + 0.82 * hit + 0.34 * lift
      y += 0.68 * back + hit * 0.073 + lift * (shot ? 0.78 : 0.35)
      pitch += -0.47 * back + lift * 0.36
      for (const contact of TOUCH) {
        const tap = pulse(contact - 0.049, contact, contact + 0.044, t)
        x = mix(x, 0.61, tap)
        y = mix(y, 0.225, tap)
      }
    }
  }
  return { x, y, z: k * 0.201, pitch }
}
export function action(m, t) {
  const dir = m.side ? -1 : 1
  const flank = m.tick % 2 ? 1 : -1
  const origin = m.shot ? 17 : ((m.tick % 3) - 1) * 6 - 5
  const lane = flank * (m.shot ? 3.4 : 5)
  const distance = 8.4 * ease(0.01, 0.624, t)
  const x = dir * (origin + distance),
    z = lane
  const endX = dir * (m.shot ? (m.goal ? 41.6 : 38.35) : origin + 20)
  const endZ = m.shot ? flank * (m.goal ? 3.24 : 1.47) : -lane * 0.64
  const takeoff = dir * (origin + 8.4 + 1.17)
  let ballX = x + dir * 1.17,
    ballY = 0.262,
    ballZ = lane + dir * 0.201
  if (t < STRIKE) {
    for (const [a, b] of [
      [0.2, 0.4],
      [0.4, 0.64],
    ]) {
      if (t >= a && t < b) {
        const u = (t - a) / (b - a)
        ballX += dir * 0.97 * 4 * u * (1 - u)
        ballY += 0.084 * Math.sin(Math.PI * u)
      }
    }
  } else {
    const f = clamp((t - STRIKE) / 0.274)
    ballX = mix(takeoff, endX, f)
    ballZ = mix(ballZ, endZ, f)
    ballY +=
      Math.sin(f * Math.PI) * (m.shot ? 1.07 : 0.22) +
      f * (m.shot ? (m.goal ? 1.55 : 0.93) : 0)
    if (m.shot && !m.goal) {
      const rebound = ease(0.914, 1, t)
      ballX -= dir * rebound * 2.5
      ballZ += flank * rebound * 1.9
      ballY -= rebound * 0.83
    }
  }
  return {
    x,
    z,
    distance,
    dir,
    flank,
    endX,
    endZ,
    ballX,
    ballY,
    ballZ,
    run: ease(0.02, 0.18, t) * (1 - ease(0.47, 0.63, t)),
  }
}
