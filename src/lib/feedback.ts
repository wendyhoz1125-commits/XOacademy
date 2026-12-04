// "Was this helpful?" answers. They are remembered in this browser and, when the address of the
// administration platform is configured (VITE_FEEDBACK_URL), sent there. See docs/feedback-api.md.
export type Vote = 'up' | 'down'

const KEY = 'xo-article-feedback'
// Used when the browser blocks storage: answers then last until the page is closed.
let remembered: Record<string, Vote> = {}

function read(): Record<string, Vote> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
  } catch {
    return remembered
  }
}

export const getVote = (slug: string): Vote | null => read()[slug] ?? null

export function saveVote(slug: string, vote: Vote | null) {
  const votes = { ...read() }
  if (vote) votes[slug] = vote
  else delete votes[slug]
  remembered = votes
  try {
    localStorage.setItem(KEY, JSON.stringify(votes))
  } catch {
    // Storage is unavailable; the in-memory value above still applies.
  }
}

// What a reader wrote after answering "No".
const COMMENTS_KEY = 'xo-article-comments'
let rememberedComments: Record<string, string> = {}

function readComments(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(COMMENTS_KEY) ?? '{}') ?? {}
  } catch {
    return rememberedComments
  }
}

export const getComment = (slug: string) => readComments()[slug] ?? ''

export function saveComment(slug: string, comment: string) {
  const comments = { ...readComments() }
  if (comment) comments[slug] = comment
  else delete comments[slug]
  rememberedComments = comments
  try {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments))
  } catch {
    // Storage is unavailable; the in-memory value above still applies.
  }
}

const FEEDBACK_URL: string = import.meta.env.VITE_FEEDBACK_URL ?? ''

export const canSendFeedback = FEEDBACK_URL !== ''

// A random id for one reader's answer to one article, so that the platform can replace it when it
// changes. It is not shared between articles and says nothing about the reader.
function answerId(slug: string) {
  const key = `xo-article-answer:${slug}`
  try {
    const saved = localStorage.getItem(key)
    if (saved) return saved
    const id = crypto.randomUUID()
    localStorage.setItem(key, id)
    return id
  } catch {
    return crypto.randomUUID()
  }
}

// Resolves to true when the platform accepted the answer.
export async function sendFeedback(article: string, vote: Vote | null, comment: string) {
  if (!canSendFeedback) return false
  try {
    const response = await fetch(FEEDBACK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: answerId(article), article, vote, comment, sentAt: new Date().toISOString() }),
      keepalive: true,
    })
    return response.ok
  } catch {
    return false
  }
}
