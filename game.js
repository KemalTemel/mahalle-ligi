import { story, restoreStory, venues } from './story.js'
export const clubs = [
  'Asi Martıları',
  'Defne Ateşi',
  'Köprü Yeli',
  'Turunç Kale',
  'Avlu Yıldızı',
  'Habibin Şafağı',
  'Mozaik Onbir',
  'Kiremit Ay',
]
const elite = [
  'Taş Kemer',
  'Asi Fırtınası',
  'Zeytin Ocağı',
  'Harbiye Bulutu',
  'Nar Kulesi',
  'Çınar Tepesi',
]
export const formations = ['4-4-2', '4-3-3', '5-3-2']
export const tactics = ['Dengeli', 'Yoğun pres', 'Kontra']
const clubKey = (name) => name.toLocaleLowerCase('tr')
export function league(data) {
  if (
    !Array.isArray(data) ||
    data.length !== 8 ||
    !data.every(
      (n) =>
        typeof n === 'string' && /^[\p{L}\d][\p{L}\d -]{1,21}$/u.test(n.trim()),
    )
  )
    throw Error(
      '2–22 karakterli sekiz takım adı gir. Harf, sayı, boşluk ve tire kullan.',
    )
  const names = data.map((n) => n.trim().replace(/ +/g, ' '))
  if (new Set(names.map(clubKey)).size !== 8)
    throw Error('Takım adları farklı olmalı.')
  return names
}
export const schedule = Array.from({ length: 14 }, (_, r) => {
  const a = [7, ...Array.from({ length: 7 }, (_, i) => (i + r) % 7)]
  return a
    .slice(0, 4)
    .map((v, i) => ((r + i) % 2 ? [v, a[7 - i]] : [a[7 - i], v]))
})
export function standings(s) {
  const rows = s.names.map((name, id) => ({ name, id, p: 0, d: 0, g: 0, w: 0 }))
  s.results.forEach((round, r) =>
    round.forEach(([x, y], i) => {
      const [a, b] = schedule[r][i].map((j) => rows[j])
      a.g += x
      b.g += y
      a.d += x - y
      b.d += y - x
      if (x === y) {
        a.p++
        b.p++
      } else {
        const win = x > y ? a : b
        win.p += 3
        win.w++
      }
    }),
  )
  return rows.sort((a, b) => b.p - a.p || b.d - a.d || b.g - a.g || a.id - b.id)
}
export const players =
  'Aras Mavi,Can Koru,Efe Nar,Umut Göl,Ali Yonca,Bora Güneş,Deniz Ay,Emir Kemer,Ozan Yel,Baran Taş,Kerem Dal,Arda Çatı,Mert Defne,Cem Kaya,Eren Ada,Onur Çınar'
    .split(',')
    .map((name, i) => ({
      name,
      pos: 'KDDDDOOOOFFKDDOF'[i],
      skill: [78, 71, 74, 77, 72, 76, 73, 78, 70, 79, 75, 71, 72, 69, 75, 74][
        i
      ],
    }))
export const fresh = (names = clubs, me = 0) => ({
  story: story(),
  names: league(names),
  me,
  year: 1,
  top: false,
  results: [],
  energy: players.map(() => 100),
  order: players.map((_, i) => i),
  form: 0,
  tactic: 0,
  match: null,
})
export function restore(str) {
  try {
    const s = JSON.parse(str)
    try {
      s.names = league(s.names)
    } catch {
      // Repair only the exact roster produced by the old promotion algorithm.
      if (
        s.top !== true ||
        s.year < 2 ||
        ![0, 1].includes(s.me) ||
        !Array.isArray(s.names) ||
        s.names.length !== 8
      )
        return null
      const best = s.names.slice(0, 2)
      const legacy = elite.map((base) => {
        let name = base
        while (best.includes(name)) name += ' II'
        return name
      })
      if (!legacy.every((name, i) => name === s.names[i + 2])) return null
      s.names = promotedLeague(best, legacy)
    }
    if (
      !Number.isInteger(s.me) ||
      !Number.isInteger(s.form) ||
      !Number.isInteger(s.tactic) ||
      !Number.isInteger(s.year) ||
      !s.names[s.me] ||
      !formations[s.form] ||
      !tactics[s.tactic] ||
      !Array.isArray(s.results) ||
      s.results.length > 14 ||
      !s.results.every(
        (row) =>
          row.length === 4 &&
          row.every((p) => p.length === 2 && p.every(Number.isInteger)),
      ) ||
      s.order.length !== 16 ||
      new Set(s.order).size !== 16 ||
      !s.order.every((i) => Number.isInteger(i) && players[i]) ||
      s.energy.length !== 16 ||
      !s.energy.every((n) => Number.isFinite(n) && n >= 0 && n <= 100) ||
      (s.match &&
        (!s.match.plans ||
          !Array.isArray(s.match.goals) ||
          !Array.isArray(s.match.shots) ||
          !Array.isArray(s.match.log) ||
          !Array.isArray(s.match.out) ||
          !Number.isInteger(s.match.tick)))
    )
      return null
    if (!restoreStory(s)) return null
    return s
  } catch {
    return null
  }
}
export function next(s) {
  const pair = schedule[s.results.length]?.find((p) => p.includes(s.me))
  return pair && { id: pair.find((i) => i !== s.me), home: pair[0] === s.me }
}
function promotedLeague(best, opponents = elite) {
  const names = [...best]
  const used = new Set(best.map(clubKey))
  for (const base of opponents) {
    let name = base
    for (let i = 2; used.has(clubKey(name)); i++) {
      const suffix = ' ' + i
      name =
        [...base]
          .slice(0, 22 - suffix.length)
          .join('')
          .trimEnd() + suffix
    }
    used.add(clubKey(name))
    names.push(name)
  }
  return league(names)
}
export function advance(s) {
  if (s.results.length !== 14) return
  if (!s.top) {
    const best = standings(s)
      .slice(0, 2)
      .map((r) => r.name)
    if (best.includes(s.names[s.me])) {
      s.me = best.indexOf(s.names[s.me])
      s.names = promotedLeague(best)
      s.top = true
    }
  }
  s.year++
  s.results = []
  s.energy.fill(100)
  s.report = null
}
export function roles(s) {
  const [d, m, f] = formations[s.form].split('-').map(Number)
  return 'K' + 'D'.repeat(d) + 'O'.repeat(m) + 'F'.repeat(f)
}
export function power(s) {
  const line = s.order.slice(0, 11)
  const avg =
    line.reduce(
      (sum, id, i) =>
        sum +
        (players[id].skill - (players[id].pos === roles(s)[i] ? 0 : 13)) *
          (0.55 + 0.0045 * s.energy[id]),
      0,
    ) / 11
  const attack = [0, 7, -7][s.form] + [0, 8, -4][s.tactic]
  return {
    attack: avg + attack,
    defense: avg + [0, -5, 9][s.form] + [0, -4, 6][s.tactic],
  }
}
export function start(s) {
  if (!s.match && next(s))
    s.match = {
      tick: 0,
      plans: {},
      out: [],
      log: [venues[s.story.venue] + ' • İlk düdük!'],
      goals: [0, 0],
      shots: [0, 0],
      side: 0,
      actor: 5,
      shot: false,
      goal: false,
    }
}
export function swap(s, i, j) {
  const m = s.match
  if (
    i < 0 ||
    i >= 11 ||
    j < 11 ||
    j >= 16 ||
    (m && (m.out.includes(s.order[j]) || m.out.length >= 3))
  )
    return
  const id = s.order[i]
  if (m) {
    m.out.push(id)
    m.log.unshift(
      m.tick * 3 +
        '′ ' +
        players[s.order[j]].name +
        ' girdi, ' +
        players[id].name +
        ' çıktı.',
    )
  }
  s.order[i] = s.order[j]
  s.order[j] = id
}
export function step(s, rng = Math.random) {
  const m = s.match,
    opp = next(s)
  if (!m) return
  const p = power(s),
    rival = 57 + opp.id * 1.45 + (s.top ? 11 : 0) + (opp.home ? -2 : 2)
  m.tick++
  const plan = formations[s.form] + ' ' + tactics[s.tactic]
  const stats = (m.plans[plan] ??= { mins: 0, shots: 0, against: 0 })
  stats.mins += 3
  m.side = rng() < 0.5 + (p.attack - rival) * 0.005 ? 0 : 1
  const k = m.side
  m.actor = 8 + Math.floor(rng() * 3)
  m.shot = rng() < 0.39 + (k ? rival - p.defense : p.attack - rival) * 0.008
  m.goal =
    m.shot && rng() < 0.25 + (k ? rival - p.defense : p.attack - rival) * 0.004
  if (m.shot) stats[k ? 'against' : 'shots']++
  m.shots[k] += +m.shot
  m.goals[k] += +m.goal
  const actor = k ? s.names[opp.id] : players[s.order[m.actor]].name
  m.log.unshift(
    m.tick * 3 +
      '′ ' +
      actor +
      (m.goal
        ? ' • GOL! Ağlar havalandı.'
        : m.shot
          ? ' vurdu, kaleci çıkardı!'
          : [' kanada açıldı.', ' savunmayı zorluyor.', ' ara pasını denedi.'][
              m.tick % 3
            ]),
  )
  s.order
    .slice(0, 11)
    .forEach(
      (id, i) =>
        (s.energy[id] = Math.max(
          0,
          s.energy[id] - [1, 1.52, 0.81][s.tactic] * (i === 0 ? 0.5 : 1),
        )),
    )
  if (m.tick < 30) return
  const [a, b] = m.goals,
    [x, y] = m.shots
  const tired = s.order.slice(0, 11).filter((id) => s.energy[id] < 50).length
  const breakdown = Object.entries(m.plans)
    .map(
      ([name, v]) =>
        name + ' • ' + v.mins + ' dk • şutlar ' + v.shots + ' – ' + v.against,
    )
    .join(' / ')
  s.report = {
    ...m,
    breakdown,
    opponent: s.names[opp.id],
    reason:
      (a === b ? 'Beraberlik. ' : a > b ? 'Kazandın! ' : 'Kaybettin. ') +
      (x === y
        ? 'Şut sayıları eşitti. '
        : x > y
          ? 'Daha çok şut çektin. '
          : 'Rakip daha çok şut çekti. ') +
      'Sen ' +
      x +
      ' şuttan ' +
      a +
      ', rakip ' +
      y +
      ' şuttan ' +
      b +
      ' gol buldu. ' +
      (tired
        ? tired + ' oyuncun %50 enerjinin altına düştü. Rotasyon yap.'
        : 'Takım temposunu korudu.'),
  }
  const sim = () => Math.floor(rng() * 4)
  s.results.push(
    schedule[s.results.length].map((pair) =>
      pair.includes(s.me) ? (opp.home ? [a, b] : [b, a]) : [sim(), sim()],
    ),
  )
  s.energy = s.energy.map((n) => Math.min(100, n + 29))
  if (s.story.intro === 3 && s.story.stage < 3) {
    s.story.played = s.story.stage + 1
  }
  s.match = null
}
export function parseLeague(str) {
  const data = JSON.parse(str)
  if (data?.version !== 1 || Object.keys(data).length !== 2)
    throw Error('Geçersiz sürüm')
  return league(data.clubs)
}
