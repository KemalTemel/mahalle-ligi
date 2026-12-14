import { DURATION, STRIKE } from './motion.js'
import {
  story,
  chapters,
  venues,
  scenes,
  tasks,
  gather,
  improve,
} from './story.js'
import {
  fresh,
  restore,
  standings,
  schedule,
  formations,
  tactics,
  roles,
  power,
  players,
  start,
  next,
  step,
  swap,
  advance,
  league,
  parseLeague,
} from './game.js'
import { stadium, colors } from './stadium.js'
const $ = (q) => document.querySelector(q),
  key = 'mahalle-ligi-antakya-v2-v1'
let protectSave = true
let s,
  low = innerWidth < 700
try {
  const raw = localStorage.getItem(key)
  s = restore(raw)
  if (s && JSON.stringify(s.names) !== JSON.stringify(JSON.parse(raw).names)) {
    const backup = key + '-before-repair'
    if (localStorage.getItem(backup) === null) localStorage.setItem(backup, raw)
    protectSave = localStorage.getItem(backup) !== raw
  } else {
    protectSave = raw !== null && !s
  }
  low = JSON.parse(localStorage.getItem(key + '-low')) ?? low
} catch {}
if (!s) {
  s = fresh()
  s.story = story(!protectSave)
}
let page = s.match ? 'live' : 'home',
  speed = 1,
  camera = 0,
  paused = !!s.match,
  pending = null,
  event = null,
  elapsed = 0,
  stamp = 0
// Hold the engine result until the ball arrives. Never expose the result in the HUD first.
function prepare() {
  if (pending) return
  pending = structuredClone(s)
  event = pending.match
  // A camera change or substitution cannot roll a different chance.
  let seed = (s.match.actionSeed ??= Math.floor(Math.random() * 4294967296))
  step(pending, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  })
  delete event.actionSeed
  elapsed = 0
  stamp = performance.now()
}
function clock(now) {
  requestAnimationFrame(clock)
  if (page !== 'live' || paused || !pending || document.hidden) {
    stamp = now
    return
  }
  elapsed += Math.max(0, now - stamp) * speed
  stamp = now
  if (event) {
    const phase = elapsed / DURATION
    const tag = document.querySelector('#place')
    const actor = event.side
      ? s.names[next(s).id]
      : players[s.order[event.actor]].name
    const label =
      event.tick * 3 +
      '′ ' +
      actor +
      ' · ' +
      (phase < STRIKE
        ? 'Top sürüyor'
        : phase < 0.914
          ? event.shot
            ? 'Şut'
            : 'Pas'
          : event.shot
            ? event.goal
              ? 'GOL!'
              : 'Kurtarış'
            : 'Pas ulaştı')
    if (tag.textContent !== label) tag.textContent = label
  }
  if (elapsed >= DURATION) {
    s = pending
    pending = null
    event = null
    elapsed = 0
    if (!s.match) {
      page = 'home'
      scrollTo(0, 0)
    }
    draw()
  }
}
requestAnimationFrame(clock)
const btn = (id, label, style = '') =>
  `<button id="${id}" class="${style}">${label}</button>`
const select = (id, label, list, n) =>
  `<label>${label}<select id="${id}">${list.map((v, i) => `<option value="${i}" ${i === n ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`
const club = (i) =>
  `<b style="--c:#${colors[i].toString(16).padStart(6, '0')}">${s.names[i]}</b>`
function table() {
  return `<h2>Puan durumu</h2><table><thead><tr><th>Kulüp</th><th>O</th><th>G</th><th>AV</th><th>P</th></tr></thead><tbody>${standings(
    s,
  )
    .map(
      ({ id, p, d, w }, i) =>
        `<tr class="${id === s.me ? 'me' : ''}"><td>${i + 1}　${club(id)}</td><td>${s.results.length}</td><td>${w}</td><td>${d}</td><td>${p}</td></tr>`,
    )
    .join(
      '',
    )}</tbody></table><p>${s.top ? 'Şampiyonluk yarışı' : 'İlk iki takım üst lige çıkar.'} Eşitlikte averaj, atılan gol, ardından kayıt sırası.</p>`
}
function squad() {
  const p = power(s)
  const entry = (id, i) =>
    `${players[id].pos} · ${players[id].name} / ${players[id].skill} / %${Math.round(s.energy[id])}${i < 11 && players[id].pos !== roles(s)[i] ? ' ⚠' : ''}`
  const subs = s.order.slice(11).filter((id) => !s.match?.out.includes(id))
  return `<h2>Oyun planı</h2><div class="row">${select('form', 'Diziliş', formations, s.form)}${select('tactic', 'Taktik', tactics, s.tactic)}</div>
  <p>${['Hatlar dengede.', 'Önde baskı, daha hızlı enerji kaybı.', 'Derinde savunma, daha az enerji kaybı.'][s.tactic]}</p>
  <h3>Hücum ${Math.round(p.attack)}　 Savunma ${Math.round(p.defense)}</h3>
  <p>Mevki / Güç / Enerji　⚠ Mevki dışı</p>
  ${select('off', 'İlk 11 · Çıkacak', s.order.slice(0, 11).map(entry), 0)}
  ${select(
    'on',
    'Yedek · Girecek',
    subs.map((id) => entry(id, 11)),
    0,
  )}
  ${s.match?.out.length === 3 ? 'Değişiklik hakkı bitti' : btn('swap', 'Oyuncu değiştir' + (s.match ? ' · ' + (3 - s.match.out.length) + ' hak' : ''))}
  <p>K kaleci · D defans · O orta saha · F forvet</p>`
}
function editor() {
  return `<h2>Lig atölyesi</h2><p>8 hayalî kulüp oluştur. Renk noktalarının yanından yönetmek istediğin takımı seç.</p>
  ${s.names.map((v, i) => `<div class="row"><input type="radio" aria-label="${i + 1}. kulübü yönet" name="mine" ${i === s.me ? 'checked' : ''} value="${i}"><input aria-label="${i + 1}. kulüp" type="text" maxlength="22" value="${v}" style="border-left:6px solid #${colors[i].toString(16).padStart(6, '0')}"></div>`).join('')}
  <label>JSON içe aktar<input id="file" type="file" accept=".json"></label><p id="msg" role="alert"></p>${btn('export', 'JSON indir')}${btn('new', 'Yeni lig başlat', 'primary')}`
}
function draw() {
  const focus = document.activeElement?.id
  const r = s.results.length,
    o = next(s),
    m = s.match,
    rank = standings(s).findIndex((a) => a.id === s.me) + 1
  const season = `<small>${s.top ? 'USTALAR' : 'MAHALLE'} LİGİ　 /　 SEZON ${s.year}</small>`
  const kickoff = btn(
    'play',
    m ? 'Maça dön →' : o ? 'Maça başla →' : 'Yeni sezon →',
    'primary',
  )
  $('nav').innerHTML = Object.entries(
    m
      ? { live: 'Canlı maç', squad: 'Kadro ve taktik' }
      : {
          home: 'Kulübüm',
          squad: 'Kadro ve taktik',
          fixtures: 'Fikstür',
          edit: 'Lig kur',
        },
  )
    .map(([k, v]) => btn(k, v, page === k ? 'active' : ''))
    .join('')
  $('#quality').textContent = '3D · ' + (low ? 'Düşük' : 'Yüksek')
  $('#score').innerHTML =
    page === 'live'
      ? `<div class="score">${club(s.me)}<strong>${m.goals.join(' – ')}</strong>${club(o.id)}</div>`
      : season + `<h1>${s.names[s.me]}</h1>`
  let controls = '',
    panel = table()
  if (page === 'home') {
    controls = o
      ? `<small>${r + 1}. HAFTA　 /　 ${o.home ? 'İÇ SAHA' : 'DEPLASMAN'}</small><h2>Rakip　${club(o.id)}</h2>${kickoff}`
      : `<h2>Sezon sonu · ${rank}. sıra</h2>${rank <= 2 && !s.top ? 'Üst lige çıktın!' : rank === 1 ? 'Şampiyonsun!' : 'Sezon tamamlandı.'} ${kickoff}`
    if (s.story.stage === 1)
      controls = '<small>DAYANIŞMA MAÇI</small><br>' + controls
    if (s.report)
      controls += `<article><small>MAÇ SONU　 /　 ${s.report.opponent}</small><h2>${s.report.goals.join(' – ')}</h2>${s.report.reason}<p>${s.report.breakdown}</p><details><summary>Maç günlüğü</summary>${s.report.log.map((v) => '<p>' + v + '</p>').join('')}</details></article>`
  }
  if (page === 'fixtures')
    controls =
      '<h2>Sezon fikstürü</h2>' +
      schedule
        .map(
          (a, i) =>
            `<details ${i === r ? 'open' : ''}><summary>${i + 1}. hafta</summary>${a.map(([x, y], j) => `<p>${club(x)}　${s.results[i]?.[j].join(' – ') ?? '•'}　${club(y)}</p>`).join('')}</details>`,
        )
        .join('')
  if (page === 'edit') {
    panel = editor()
    controls = '<small>YENİ SEZON　 /　 8 KULÜP</small>'
  }
  if (page === 'squad') {
    panel = squad() + kickoff
    controls = '<small>ENERJİ ÇUBUKLARI　 /　 HÜCUM →</small>'
  }
  if (page === 'live') {
    controls = `<div role="status" class="call">${m.log[0]}</div><div class="row">${btn('pause', paused ? 'Devam' : 'Duraklat')}${btn('speed', speed + '×')}${btn('camera', ['Takip', 'Geniş', 'Yakın'][camera])}${btn('manage', 'Taktik', 'primary')}</div>`
    panel = `<small>CANLI　 /　 ${m.tick * 3}′　 /　 ${formations[s.form]}</small><h2>${tactics[s.tactic]} · Şut ${m.shots.join(' – ')}</h2>${m.log
      .slice(0, 8)
      .map((v) => '<p>' + v + '</p>')
      .join('')}`
    if (!paused) prepare()
  }

  const a = s.story
  const opening = a.intro < 3 && !m
  document.body.classList.toggle('opening', opening)
  document.body.dataset.page = page
  $('#place').textContent = venues[a.venue]
  if (opening) {
    const [title, text, action] = scenes[a.intro]
    $('nav').innerHTML = ''
    $('#score').innerHTML = '<small>ANTAKYA　 /　 ASİ KIYISI</small>'
    controls = `<div><small>0${a.intro + 1}　/　03　 •　 BİRLİKTE</small><h1>${title}</h1><p>${text}</p></div><div>${btn('gather', action + ' →', 'primary')}${btn('skip', 'Girişi atla')}</div>`
    panel = ''
  } else if (page === 'home') {
    const ready = a.played > a.stage
    const [hint, action] = tasks[a.stage]
    const options = venues.slice(0, Math.min(3, a.stage + 1))
    const diary = `<div class="chapter"><small>MAHALLE GÜNLÜĞÜ　 /　 ${a.stage} / 3</small><h2>${chapters[Math.min(2, a.stage)]}</h2><p>${ready ? ['İlk buluşma tamam. Yeni fileleri birlikte asalım.', 'Dayanışma maçı bitti. Gençler bankları taşımaya hazır.', 'Yamaç ekibi de aramızda. Işıkları birlikte açalım.'][a.stage] : hint}</p>${ready ? btn('improve', action + ' · +5 enerji', 'gold') : ''}</div>`
    if (ready) controls = diary + controls
    else panel = diary + panel
    if (options.length > 1)
      panel = select('venue', 'Maç sahası', options, a.venue) + panel
  } else if (page === 'live' && a.stage === 1)
    panel = '<small>DAYANIŞMA MAÇI</small><br>' + panel
  $('#controls').innerHTML = controls
  $('aside').innerHTML = panel
  if (focus)
    (document.getElementById(focus) || $('#play'))?.focus({
      preventScroll: true,
    })
  try {
    if (protectSave) {
      $('#status').textContent = 'Eski kayıt korundu. Bu oturum kaydedilmiyor.'
      return
    }
    localStorage.setItem(key, JSON.stringify(s))
    localStorage.setItem(key + '-low', JSON.stringify(low))
    $('#status').textContent = '✓ Cihazda kayıtlı'
  } catch {
    $('#status').textContent = 'Kayıt yapılamadı'
  }
}
document.addEventListener('click', (e) => {
  const id = e.target.id
  if (e.target.tagName !== 'BUTTON') return
  if (['home', 'squad', 'fixtures', 'edit', 'live', 'manage'].includes(id)) {
    page = id === 'manage' ? 'squad' : id
    paused = page === 'squad'
    window.scrollTo(0, 0)
  }
  if (id === 'quality') {
    low = !low
    if (page === 'edit') {
      $('#quality').textContent = '3D · ' + (low ? 'Düşük' : 'Yüksek')
      return
    }
  }
  if (id === 'gather' || id === 'skip') {
    gather(s, id === 'skip')
    page = 'home'
  }
  if (id === 'improve') {
    improve(s)
    scrollTo(0, 0)
  }
  if (id === 'play') {
    if (next(s)) {
      start(s)
      page = 'live'
      paused = false
    } else {
      advance(s)
      page = 'home'
    }
    window.scrollTo(0, 0)
  }
  if (id === 'speed') speed = speed === 4 ? 1 : speed * 2
  if (id === 'camera') camera = (camera + 1) % 3
  if (id === 'pause') paused = !paused
  if (id === 'swap') {
    const subs = s.order.slice(11).filter((i) => !s.match?.out.includes(i))
    pending = null
    event = null
    elapsed = 0
    swap(s, +$('#off').value, s.order.indexOf(subs[+$('#on').value]))
  }
  if (id === 'export' || id === 'new') {
    try {
      const names = league(
        [...document.querySelectorAll('[type=text]')].map((v) => v.value),
      )
      if (id === 'export') {
        const a = document.createElement('a')
        a.href =
          'data:application/json;charset=utf-8,' +
          encodeURIComponent(
            JSON.stringify({ version: 1, clubs: names }, null, 2),
          )
        a.download = 'lig.json'
        a.click()
        return
      }
      if (!confirm('Mevcut kayıt yeni ligle değiştirilsin mi?')) return
      protectSave = false
      s = fresh(names, +$('[name=mine]:checked').value)
      page = 'home'
      scrollTo(0, 0)
    } catch (err) {
      $('#msg').textContent = err.message
      return
    }
  }
  draw()
})
document.addEventListener('change', async (e) => {
  const el = e.target
  if (el.id === 'venue' && !s.match) {
    s.story.venue = +el.value
    draw()
  }
  if (el.id === 'file') {
    try {
      if (el.files[0].size > 8192) throw Error()
      const names = parseLeague(await el.files[0].text())
      document
        .querySelectorAll('[type=text]')
        .forEach((v, i) => (v.value = names[i]))
      $('#msg').textContent = 'Lig hazır. Başlatmadan önce kulübünü seç.'
    } catch {
      $('#msg').textContent =
        'Geçersiz lig. Sürüm 1, sekiz benzersiz ad ve en çok 8 KB gerekir.'
    }
    el.value = ''
  }
  if (['form', 'tactic'].includes(el.id)) {
    pending = null
    event = null
    elapsed = 0
    s[el.id] = +el.value
    draw()
  }
})
draw()
try {
  stadium($('canvas'), () => ({
    s,
    page,
    low,
    camera,
    paused,
    event,
    phase: elapsed / DURATION,
  }))
} catch {
  $('canvas').hidden = true
  $('#error').textContent =
    '3D saha için WebGL 2 ve donanım hızlandırma destekli bir tarayıcı gerekli.'
}
