export const venues = [
  'Asi kıyısı',
  'Uzun Çarşı avlusu',
  'Habib-i Neccar yamacı',
]
export const chapters = ['İlk düdük', 'Mahalleler buluşuyor', 'Işıklar yanıyor']
export const scenes = [
  [
    'İlk akşam',
    'Depremden sonra Antakya’da arkadaşlarımızı bir arada görmek zorlaştı. Bu akşam Asi kıyısındaki boş alanda buluştuk. Duru çizgiyi çekiyor. “Kaptan, sen de öbür ucundan tut!”',
    'Çizgiyi tamamla',
  ],
  [
    'İki kale, bir file',
    'Narin komşulardan file buldu. Rüzgâr da akşam antrenmanları için lambaları getirdi. Yandaki mahalleden üç kişi daha gelmiş.',
    'Ekibi topla',
  ],
  [
    'Bir lig kuralım',
    '“Her hafta burada olalım. Başka mahalleleri de çağıralım.” Kaptan sensin. İlk maçı sen başlatacaksın.',
    'Mahalle ligini kur',
  ],
]
export function story(opening = false) {
  return { intro: opening ? 0 : 3, stage: 0, played: 0, venue: 0 }
}
export function restoreStory(s) {
  // Version 1 saves have no story. Keep their fixture, lineup and active match.
  if (s.story === undefined) {
    s.story = story()
    return true
  }
  const a = s.story
  return (
    !!a &&
    ['intro', 'stage', 'played', 'venue'].every(
      (k) => Number.isInteger(a[k]) && a[k] >= 0,
    ) &&
    a.intro <= 3 &&
    a.stage <= 3 &&
    a.venue <= Math.min(a.stage, 2) &&
    a.played <= 3 &&
    a.stage <= a.played
  )
}
export function gather(s, skip = false) {
  const a = s.story
  a.intro = skip ? 3 : Math.min(3, a.intro + 1)
}
export function improve(s) {
  const a = s.story
  if (s.match || a.intro !== 3 || a.played <= a.stage || a.stage >= 3) return
  a.stage++
  // New volunteers split the work of setting up the field.
  s.energy = s.energy.map((n) => Math.min(100, n + 5))
  a.venue = Math.min(2, a.stage)
}
export const tasks = [
  [
    'Duru ve Narin’le ilk maçı oynayın. Skor ne olursa olsun, çarşıdaki gençler bir sonraki buluşmaya katılacak.',
    'Fileleri as ve çarşıyı çağır',
  ],
  [
    'Bu hafta dayanışma maçı var. Rüzgâr ve arkadaşları kenarda bekleyenler için bank hazırlıyor.',
    'Bankları kur ve yamaçta buluş',
  ],
  [
    'Yamaçtaki gençlerle maçı tamamla. Komşuların getirdiği ışıklarla akşamları da oynayabileceğiz.',
    'Projektörleri yak',
  ],
  [
    'Üç sahada da fileler, banklar ve ışıklar hazır. Her hafta başka bir mahallede buluşabilirsiniz.',
    '',
  ],
]
