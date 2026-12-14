import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh,
  schedule,
  standings,
  advance,
  step,
  start,
  swap,
  power,
  restore,
  parseLeague,
  clubs,
} from './game.js'
test('14 weeks, every ordered pair once', () => {
  assert.equal(schedule.length, 14)
  assert.equal(new Set(schedule.flat().map(String)).size, 56)
  for (const round of schedule) assert.equal(new Set(round.flat()).size, 8)
})
test('points, difference, scored and stable seed', () => {
  const s = fresh()
  assert.deepEqual(
    standings(s).map((a) => a.id),
    [0, 1, 2, 3, 4, 5, 6, 7],
  )
  s.results.push([
    [1, 0],
    [2, 1],
    [3, 0],
    [0, 0],
  ])
  assert.deepEqual(
    standings(s)
      .slice(0, 3)
      .map((a) => a.id),
    [4, 0, 6],
  )
})
test('season and top two promotion', () => {
  for (const me of [0, 1, 2]) {
    const s = fresh(clubs, me)
    for (let i = 0; i < 14; i++) {
      start(s)
      let calls = 0
      const noShots = () => (++calls <= 90 ? 0.99 : 0)
      for (let j = 0; j < 30; j++) step(s, noShots)
    }
    assert.equal(s.results.flat().length, 56)
    assert.ok(standings(s).every((a) => a.p === 14))
    advance(s)
    assert.equal(s.top, me < 2)
    assert.equal(s.year, 2)
    assert.equal(s.names[s.me], clubs[me])
  }
})
test('press trades energy and defense for attack', () => {
  const s = fresh(),
    p = power(s)
  s.tactic = 1
  assert.ok(power(s).attack > p.attack && power(s).defense < p.defense)
  start(s)
  for (let i = 0; i < 20; i++) step(s)
  assert.ok(s.energy[1] < 70 && power(s).attack < p.attack)
  s.form = 2
  assert.ok(power(s).defense > power(s).attack)
})
test('live save, substitutions and corruption', () => {
  const s = fresh()
  start(s)
  step(s)
  swap(s, 1, 12)
  swap(s, 1, 12)
  assert.equal(s.order[1], 12)
  swap(s, 2, 13)
  swap(s, 5, 14)
  swap(s, 10, 15)
  assert.equal(s.order[10], 10)
  assert.deepEqual(restore(JSON.stringify(s)), s)
  assert.equal(restore('{'), null)
  assert.equal(restore('{}'), null)
})
test('versioned league validation', () => {
  const valid = { version: 1, clubs }
  assert.deepEqual(parseLeague(JSON.stringify(valid)), clubs)
  for (const data of [
    { ...valid, version: 2 },
    { ...valid, clubs: clubs.slice(1) },
    { ...valid, clubs: Array(8).fill('aa') },
    { ...valid, clubs: ['<img>', ...clubs.slice(1)] },
  ])
    assert.throws(() => parseLeague(JSON.stringify(data)))
})
