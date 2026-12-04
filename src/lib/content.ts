import {
  CircleHelp,
  ClipboardCheck,
  Clock3,
  Compass,
  CalendarDays,
  Lightbulb,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react'
import data from '@/data/content.json'
import { stripEmoji } from '@/lib/article'
import { createSearch } from '@/lib/search'

export type Article = {
  slug: string
  categorySlug: string
  title: string
  excerpt: string
  html: string
  hasVideo: boolean
  minutes: number
  updatedAt: string
  plainText: string
}

export type Category = {
  name: string
  slug: string
  description: string
  order: number
}

const toPlainText = (html: string) =>
  html
    // Dashes typed at the start of list items would otherwise show up in search passages.
    .replace(/(<li[^>]*>\s*(?:<p[^>]*>\s*)?(?:<(?:strong|em)>\s*)?)[-–—]\s+/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// Names chosen for this site instead of the ones in the source. Page addresses keep the original slug.
const CATEGORY_NAMES: Record<string, string> = {
  'understanding-the-big-picture': 'Start here: How XO thinks',
}

// Obvious corrections to source copy, and descriptions rewritten for this site. Everything else is shown as published.
const DESCRIPTION_FIXES: Record<string, string> = {
  'understanding-the-big-picture': 'A one-minute intro to the idea behind XO Scheduler, and why it plans differently.',
  'settings-and-environment': 'Need to adjust fundamentals in the system, such as properties or sets? This is the right place.',
  dailies: 'Learn how to deal with dailies.',
  'frequently-asked-questions': 'Find answers to commonly asked questions and gain clarity on various aspects of XO Scheduler.',
  'get-ready-and-prepare-to-schedule': 'Set up everything you need to get started.',
}

// One format for every title: "Topic: Detail", with the number after the topic in a series
// ("Create a Curriculum 1: Building the Layout"). Questions and plain titles stay as they are.
function formatTitle(raw: string) {
  return stripEmoji(raw)
    .replace(/\s+[–—-]\s+Part\s+(\d+)\s*:\s*/, ' $1: ')
    .replace(/\s+[–—-]\s+/, ': ')
    .replace(/:\s+.*\(Overview\)$/, ': Overview')
}

// References in the source copy that name an article by a title it does not have, and the article they mean.
const CROSS_REFERENCES: Record<string, string> = {
  'How to Import Resources from Excel': 'import-resources-to-xo',
}

function linkReferences(html: string) {
  return Object.entries(CROSS_REFERENCES).reduce((result, [wrongTitle, slug]) => {
    const target = data.articles.find((a) => a.slug === slug)
    // If the article is gone, the sentence is left as published.
    if (!target) return result
    const link = `<a href="${import.meta.env.BASE_URL}articles/${slug}" data-article="${slug}">${formatTitle(target.title)}</a>`
    return result.replaceAll(wrongTitle, link)
  }, html)
}

export const categories: Category[] = data.categories
  .map((c) => ({ ...c, name: CATEGORY_NAMES[c.slug] ?? c.name, description: DESCRIPTION_FIXES[c.slug] ?? c.description }))
  .sort((a, b) => a.order - b.order)

export const articles: Article[] = data.articles.map((a) => {
  const html = linkReferences(a.html)
  const plainText = toPlainText(html)
  return {
    slug: a.slug,
    categorySlug: a.categorySlug,
    title: formatTitle(a.title),
    excerpt: a.excerpt ?? '',
    html,
    hasVideo: html.includes('<iframe'),
    minutes: Math.max(1, Math.ceil(plainText.split(' ').length / 200)),
    updatedAt: a.updatedAt,
    plainText,
  }
})

// Each category's artwork: a soft multi-point gradient plus a line icon. See DESIGN.md.
type Art = { gradient: string; Icon: LucideIcon }

const ART: Record<string, Art> = {
  'understanding-the-big-picture': {
    Icon: Compass,
    gradient:
      'radial-gradient(70% 90% at 0% 0%, #6C8CFF, transparent 62%), radial-gradient(65% 90% at 55% 0%, #8FD3FF, transparent 66%), radial-gradient(60% 80% at 100% 10%, #C6B8FF, transparent 70%), #EEF4FF',
  },
  'get-ready-and-prepare-to-schedule': {
    Icon: ClipboardCheck,
    gradient:
      'radial-gradient(55% 80% at 0% 0%, #FF7A8A, transparent 60%), radial-gradient(55% 80% at 30% 0%, #FFC46B, transparent 62%), radial-gradient(60% 90% at 80% 10%, #7FE3C0, transparent 65%), radial-gradient(50% 80% at 100% 0%, #9FE8F0, transparent 70%), #F4FBF2',
  },
  scheduling: {
    Icon: CalendarDays,
    gradient:
      'radial-gradient(70% 90% at 0% 0%, #2FBFC9, transparent 62%), radial-gradient(60% 90% at 60% 10%, #7FE0E8, transparent 66%), radial-gradient(55% 80% at 100% 0%, #5AA9F0, transparent 70%), #EAFAFB',
  },
  dailies: {
    Icon: Clock3,
    gradient:
      'radial-gradient(60% 90% at 0% 0%, #F2D49B, transparent 62%), radial-gradient(55% 90% at 50% 0%, #F4B5A8, transparent 66%), radial-gradient(55% 90% at 100% 10%, #A9CDF2, transparent 70%), #FBF6F1',
  },
  'settings-and-environment': {
    Icon: SlidersHorizontal,
    gradient:
      'radial-gradient(60% 90% at 0% 0%, #FF8FB8, transparent 62%), radial-gradient(55% 90% at 100% 0%, #FFB27A, transparent 66%), radial-gradient(60% 80% at 55% 35%, #D9A8F5, transparent 70%), #FFF3F3',
  },
  'frequently-asked-questions': {
    Icon: CircleHelp,
    gradient:
      'radial-gradient(65% 90% at 0% 0%, #9BE15D, transparent 62%), radial-gradient(60% 90% at 55% 10%, #4FD18B, transparent 66%), radial-gradient(55% 80% at 100% 0%, #C8F0A0, transparent 70%), #F1FBE9',
  },
  // Not public yet on the live site; ready for when it is published.
  'tips-and-tricks-to-make-life-smoother': {
    Icon: Lightbulb,
    gradient:
      'radial-gradient(60% 90% at 0% 0%, #F2C9A8, transparent 62%), radial-gradient(55% 80% at 40% 0%, #F5E1B0, transparent 65%), radial-gradient(60% 90% at 100% 10%, #D8E8B8, transparent 70%), #FBF8F1',
  },
}

const FALLBACK_ART = ART['frequently-asked-questions']
export const categoryArt = (slug: string): Art => ART[slug] ?? FALLBACK_ART

// Article order is unchanged; each group is defined by how many articles it takes in sequence.
const GROUPS: Record<string, { title: string; count: number }[]> = {
  'get-ready-and-prepare-to-schedule': [
    { title: 'Add your resources', count: 6 },
    { title: 'Qualify resources', count: 2 },
    { title: 'Build a curriculum', count: 5 },
    { title: 'Availability and properties', count: 3 },
  ],
}

// Everyday jobs that the "Popular" searches on the home page do not already cover.
export const COMMON_TASK_SLUGS = [
  'import-resources-to-xo',
  'create-a-curriculum-overview',
  'time-slots-organizing-simulator-availability',
  'how-to-manage-daily-events-and-presets',
]

export const POPULAR_SEARCHES = ['Sick instructor', 'Run the optimizer', 'Work rules', 'Qualifications']

export const getCategory = (slug?: string) => categories.find((c) => c.slug === slug)
export const getArticle = (slug?: string) => articles.find((a) => a.slug === slug)
export const articlesIn = (slug: string) => articles.filter((a) => a.categorySlug === slug)
export const pluralArticles = (n: number) => `${n} ${n === 1 ? 'article' : 'articles'}`
export const categoryNumber = (slug: string) => String(categories.findIndex((c) => c.slug === slug) + 1).padStart(2, '0')

export function groupsFor(slug: string) {
  const list = articlesIn(slug)
  const groups = GROUPS[slug]
  if (!groups) return [{ title: null as string | null, items: list, start: 1 }]
  let index = 0
  return groups.map((g) => {
    const start = index + 1
    const items = list.slice(index, index + g.count)
    index += g.count
    return { title: g.title as string | null, items, start }
  })
}

export function groupOf(article: Article) {
  const groups = groupsFor(article.categorySlug)
  const group = groups.find((g) => g.items.some((a) => a.slug === article.slug)) ?? groups[0]
  const position = group.start + group.items.findIndex((a) => a.slug === article.slug)
  return { group, groups, position }
}

const engine = createSearch(articles)

export const searchArticles = engine.search
export const searchCorrection = engine.correction

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Splits text into plain and matching parts so the UI can bold the query terms.
export function highlight(text: string, query: string) {
  const terms = engine.highlightTerms(query).map(escapeRegExp)
  if (!terms.length) return [{ text, match: false }]
  const pattern = new RegExp(`(${terms.join('|')})`, 'gi')
  return text
    .split(pattern)
    .filter(Boolean)
    .map((part) => ({ text: part, match: terms.some((t) => new RegExp(`^${t}$`, 'i').test(part)) }))
}

// A short passage around the first match, like a search engine snippet.
export function snippet(article: Article, query: string, length = 170) {
  const terms = engine.highlightTerms(query)
  const excerpt = article.excerpt.toLowerCase()
  if (terms.some((term) => excerpt.includes(term))) return article.excerpt
  const body = article.plainText.toLowerCase()
  const at = terms.map((term) => body.indexOf(term)).find((position) => position >= 0) ?? -1
  if (at < 0) return article.excerpt || article.plainText.slice(0, length)
  const start = Math.max(0, at - 60)
  const text = article.plainText.slice(start, start + length).trim()
  return `${start > 0 ? '…' : ''}${text}…`
}
