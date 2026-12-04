// Search that forgives typing mistakes ("instrutor"), British and American spellings ("optimise")
// and joined or split words ("timeslot"). A word spelled as it appears in the articles is matched
// as written; only words that match nothing are corrected.

type Document = { title: string; excerpt: string; plainText: string }

type Word = { raw: string; canonical: string; display: string; joined: boolean; count: number }

type Match = { exact: boolean; words: Map<string, number> }

const WEIGHTS = { title: 10, excerpt: 4, body: 1 }
const FUZZY_QUALITY = 0.4

// How well a title answers one word of the query.
const TITLE_QUALITY = { word: 1, corrected: 0.9, related: 0.8, inside: 0.3 }

// Words that say nothing about the subject. They are ignored unless the query has nothing else.
const STOP_WORDS = new Set('a an and are can do does for how i in is it my of on or the to what with'.split(' '))

// Adding something is covered by the "New Resource – …" articles.
const RELATED: Record<string, string[]> = { add: ['new'], adding: ['new'], create: ['new'], creating: ['new'] }

const singular = (token: string) => (token.length > 3 && token.endsWith('s') && !token.endsWith('ss') ? token.slice(0, -1) : null)

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const tokenize = (text: string) => normalize(text).split(/[^a-z0-9]+/).filter(Boolean)

function subjectWords(query: string) {
  const tokens = tokenize(query)
  const subject = tokens.filter((token) => !STOP_WORDS.has(token))
  return subject.length ? subject : tokens
}

// One spelling for both variants. Applied to queries and articles alike.
function canonical(word: string) {
  let w = word
  if (w.length >= 6) w = w.replace(/isation(s?)$/, 'ization$1').replace(/is(e|ed|er|ers|es|ing)$/, 'iz$1').replace(/ys(e|ed|er|es|ing)$/, 'yz$1')
  if (w.length >= 5) w = w.replace(/our(s|ed|ing)?$/, 'or$1').replace(/tre(s?)$/, 'ter$1')
  if (w.length >= 7) w = w.replace(/ll(ed|ing|er|ers|ation|ations)$/, 'l$1')
  return w
}

// Edits needed to turn one word into the other, counting two swapped letters as one. Stops past `max`.
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let before: number[] = []
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      let value = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, before[j - 2] + 1)
      row.push(value)
      best = Math.min(best, value)
    }
    if (best > max) return max + 1
    before = previous
    previous = row
  }
  return previous[b.length]
}

const allowedMistakes = (token: string) => (token.length < 3 || /\d/.test(token) ? 0 : token.length < 8 ? 1 : 2)

export function createSearch<T extends Document>(documents: T[]) {
  const vocabulary = new Map<string, Word>()

  const add = (raw: string, display: string, joined: boolean) => {
    const key = joined ? `+${raw}` : raw
    const word = vocabulary.get(key)
    if (word) word.count++
    else vocabulary.set(key, { raw, canonical: canonical(raw), display, joined, count: 1 })
    return key
  }

  const index = (text: string) => {
    const words = tokenize(text)
    const keys = new Set<string>()
    words.forEach((word, i) => {
      keys.add(add(word, word, false))
      // Neighbouring words are also stored joined, so "timeslot" finds "time slot".
      const next = words[i + 1]
      if (next && word.length > 1 && next.length > 1) keys.add(add(word + next, `${word} ${next}`, true))
    })
    return keys
  }

  const entries = documents.map((document) => ({
    document,
    title: index(document.title),
    titleLength: tokenize(document.title).length,
    excerpt: index(document.excerpt),
    body: index(document.plainText),
  }))

  const cache = new Map<string, Match>()

  function matchToken(token: string): Match {
    const cached = cache.get(token)
    if (cached) return cached
    const wanted = canonical(token)
    const one = singular(token)
    const words = new Map<string, number>()

    for (const [key, word] of vocabulary) {
      // A joined pair counts only when what was typed reaches into the second word.
      const hit = word.joined
        ? token.length > word.display.indexOf(' ') + 1 && (word.raw.startsWith(token) || word.canonical.startsWith(wanted))
        : word.raw.includes(token) || word.canonical.includes(wanted) || word.raw === one
      if (hit) words.set(key, 0)
    }
    const exact = words.size > 0

    const max = allowedMistakes(token)
    if (!exact && max > 0) {
      let closest = max + 1
      for (const [key, word] of vocabulary) {
        // Short words must at least start right, otherwise almost anything is one letter away.
        if (token.length < 5 && word.canonical[0] !== wanted[0]) continue
        // With three letters only a missing one is forgiven ("sik" for "sick").
        if (token.length === 3 && word.canonical.length !== 4) continue
        // Joined pairs are corrected only for long words, where a chance resemblance is unlikely.
        if (word.joined && token.length < 8) continue
        let d = distance(wanted, word.canonical, max)
        // Still typing: compare with the beginning of longer words.
        if (token.length >= 5 && !word.joined && word.canonical.length > wanted.length) {
          d = Math.min(d, distance(wanted, word.canonical.slice(0, wanted.length), 1) + 0.5)
        }
        if (d > max || d > closest + 0.5) continue
        closest = Math.min(closest, d)
        words.set(key, d)
      }
      for (const [key, d] of words) if (d > closest + 0.5) words.delete(key)
    }

    const match = { exact, words }
    cache.set(token, match)
    return match
  }

  const matches = (keys: Set<string>, words: Map<string, number>) => {
    for (const key of keys) if (words.has(key)) return true
    return false
  }

  function titleQuality(title: Set<string>, token: string, { exact, words }: Match) {
    let quality = 0
    for (const key of title) {
      if (!words.has(key)) continue
      const word = vocabulary.get(key)!
      const fromStart = word.raw.startsWith(token) || word.canonical.startsWith(canonical(token)) || word.raw === singular(token)
      quality = Math.max(quality, !exact ? TITLE_QUALITY.corrected : fromStart ? TITLE_QUALITY.word : TITLE_QUALITY.inside)
    }
    if (RELATED[token]?.some((word) => title.has(word))) quality = Math.max(quality, TITLE_QUALITY.related)
    return quality
  }

  // Titles come first: an article whose title answers more of the query always ranks above one that
  // only mentions it in the text. The text decides between titles that answer it equally well.
  function search(query: string): T[] {
    const found = subjectWords(query).map((token) => ({ token, match: matchToken(token) }))
    if (!found.length) return []
    return entries
      .flatMap((entry) => {
        let inTitle = 0
        let score = 0
        for (const { token, match } of found) {
          const title = titleQuality(entry.title, token, match)
          const points =
            title * WEIGHTS.title +
            (matches(entry.excerpt, match.words) ? WEIGHTS.excerpt : 0) +
            (matches(entry.body, match.words) ? WEIGHTS.body : 0)
          if (!points) return []
          inTitle += title
          score += points * (match.exact ? 1 : FUZZY_QUALITY)
        }
        return [{ document: entry.document, inTitle: Math.round(inTitle * 10), score, focus: inTitle / (entry.titleLength || 1) }]
      })
      .sort((a, b) => b.inTitle - a.inTitle || b.score - a.score || b.focus - a.focus)
      .map((result) => result.document)
  }

  // The query as it was understood, when something in it had to be corrected; otherwise null.
  function correction(query: string): string | null {
    const results = search(query)
    if (!results.length) return null
    // Among equally close words, suggest the one the first results actually talk about.
    const titles = new Set(results.slice(0, 3).flatMap((result) => tokenize(result.title)))
    let changed = false
    const fixed = tokenize(query).map((token) => {
      const { exact, words } = matchToken(token)
      const candidates = [...words].map(([key, d]) => ({ ...vocabulary.get(key)!, d }))
      if (!candidates.length || candidates.some((word) => !word.joined && (word.raw.includes(token) || word.raw === singular(token)))) return token
      // A different spelling or a joined word counts as a correction too.
      candidates.sort(
        (a, b) =>
          a.d - b.d ||
          Number(a.joined) - Number(b.joined) ||
          (exact ? a.raw.length - b.raw.length : Number(titles.has(b.raw)) - Number(titles.has(a.raw))) ||
          b.count - a.count,
      )
      changed = true
      return candidates[0].display
    })
    return changed ? fixed.join(' ') : null
  }

  // The words to mark in titles and passages, including the corrected ones.
  function highlightTerms(query: string): string[] {
    const terms = new Set<string>()
    for (const token of subjectWords(query)) {
      const { exact, words } = matchToken(token)
      if (exact) terms.add(token)
      for (const key of words.keys()) {
        const word = vocabulary.get(key)!
        if (!exact || !word.raw.includes(token)) terms.add(word.display)
      }
    }
    return [...terms].sort((a, b) => b.length - a.length).slice(0, 40)
  }

  return { search, correction, highlightTerms }
}
