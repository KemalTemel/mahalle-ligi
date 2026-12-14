import test from 'node:test'
import assert from 'node:assert/strict'
import { action, foot, TOUCH, STRIKE } from './motion.js'
import { fresh, start, step, restore, advance, clubs } from './game.js'
import { improve, gather, story } from './story.js'
test('boot reaches ball at both touches and release in each direction', () => {
  for (const side of [0, 1])
    for (const shot of [true, false]) {
      const play = { side, tick: 1, shot, goal: false }
      for (const t of [...TOUCH, STRIKE]) {
        const a = action(play, t),
          b = foot(a.distance / 4.2, 1, a.run, t, shot)
        const gap = Math.hypot(
          a.ballX - a.x - a.dir * (b.x + 0.34),
          a.ballZ - a.z - a.dir * b.z,
          a.ballY - b.y,
        )
        assert.ok(gap < 0.28, String(gap))
      }
      const before = action(play, STRIKE),
        after = action(play, STRIKE + 0.01)
      assert.ok((after.ballX - before.ballX) * before.dir > 0.25)
      assert.ok(Math.abs(action(play, 0.914).ballX - before.endX) < 0.001)
    }
})
test('save and goal have different paths, planted boot stays on ground', () => {
  const shot = { tick: 2, side: 1, shot: true }
  assert.ok(action({ ...shot, goal: true }, 1).ballX < -40)
  assert.ok(action(shot, 1).ballX > -38)
  const a = foot(0.1, -1, 1, -1, false),
    b = foot(0.2, -1, 1, -1, false)
  assert.ok(Math.abs(a.x - b.x - 0.42) < 1e-6)
  assert.equal(a.y, b.y)
})
test('story, save and custom promotion work across seasons', () => {
  const s = fresh(['taş kemer', 'TAŞ KEMER 2', ...clubs.slice(2)])
  s.story = story(true)
  gather(s, true)
  for (let i = 0; i < 14; i++) {
    start(s)
    let n = 0
    for (let j = 0; j < 30; j++) step(s, () => (++n <= 90 ? 0.99 : 0))
    improve(s)
  }
  advance(s)
  assert.equal(s.top, true)
  assert.equal(s.story.stage, 3)
  assert.deepEqual(restore(JSON.stringify(s)), s)
  start(s)
  step(s, () => 0.5)
  assert.deepEqual(restore(JSON.stringify(s)), s)
})
