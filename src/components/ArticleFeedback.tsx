import { useState, type FormEvent } from 'react'
import { Check, ThumbsDown, ThumbsUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { canSendFeedback, getComment, getVote, saveComment, saveVote, sendFeedback, type Vote } from '@/lib/feedback'
import { cn } from '@/lib/utils'

const OPTIONS = [
  { vote: 'up', label: 'Yes', name: 'Yes, this article was helpful', Icon: ThumbsUp },
  { vote: 'down', label: 'No', name: 'No, this article was not helpful', Icon: ThumbsDown },
] as const

const MAX_LENGTH = 500

function CommentForm({ slug }: { slug: string }) {
  const [text, setText] = useState(() => getComment(slug))
  const [state, setState] = useState<'editing' | 'sending' | 'done' | 'failed'>('editing')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const comment = text.trim()
    saveComment(slug, comment)
    setText(comment)
    if (!canSendFeedback) return setState(comment ? 'done' : 'editing')
    setState('sending')
    setState((await sendFeedback(slug, 'down', comment)) ? 'done' : 'failed')
  }

  return (
    <form onSubmit={submit} className="appear mt-4 border-t pt-4">
      <label htmlFor="feedback-comment" className="block font-medium">
        What was missing or unclear? <span className="font-normal text-muted-foreground">(optional)</span>
      </label>
      <p id="feedback-comment-hint" className="mt-1 text-sm text-muted-foreground">
        Please don’t include personal information.
      </p>
      <Textarea
        id="feedback-comment"
        aria-describedby="feedback-comment-hint"
        maxLength={MAX_LENGTH}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setState('editing')
        }}
        className="mt-3 bg-background"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground tabular-nums">
          {text.length} / {MAX_LENGTH}
        </span>
        <Button type="submit" className="rounded-full px-5" disabled={state === 'sending' || (!text.trim() && !getComment(slug))}>
          {canSendFeedback ? (state === 'sending' ? 'Sending…' : 'Send comment') : 'Save comment'}
        </Button>
      </div>
      <p role="status" className={cn('text-sm text-muted-foreground', (state === 'done' || state === 'failed') && 'mt-3')}>
        {state === 'done' && (canSendFeedback ? 'Comment sent. Thank you!' : 'Comment saved on this device.')}
        {state === 'failed' && 'Your comment couldn’t be sent. Check your connection and try again.'}
      </p>
    </form>
  )
}

// Render with key={slug} so that each article starts from its own saved answer.
export function ArticleFeedback({ slug }: { slug: string }) {
  const [vote, setVote] = useState<Vote | null>(() => getVote(slug))

  const choose = (next: Vote) => {
    const value = vote === next ? null : next
    saveVote(slug, value)
    // A comment explains a "No"; it goes away if the reader changes to "Yes".
    if (value === 'up') saveComment(slug, '')
    setVote(value)
    // A vote is sent in the background; the reader's choice stands even if the platform is unreachable.
    void sendFeedback(slug, value, value === 'down' ? getComment(slug) : '')
  }

  return (
    <section aria-labelledby="feedback-title" className="mt-10 rounded-2xl border bg-card p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="feedback-title" className="font-heading text-xl font-medium">
          Was this helpful?
        </h2>
        <div className="flex gap-3">
          {OPTIONS.map(({ vote: option, label, name, Icon }) => (
            <Button
              key={option}
              variant="outline"
              aria-pressed={vote === option}
              aria-label={name}
              onClick={() => choose(option)}
              className={cn(
                'min-w-24 rounded-full',
                // A light tint with a check mark: the answer given, not a button asking to be pressed.
                vote === option && 'border-brand bg-brand/8 text-brand hover:bg-brand/12 hover:text-brand',
              )}
            >
              <Icon aria-hidden data-icon="inline-start" />
              {label}
              {vote === option && <Check aria-hidden data-icon="inline-end" className="pop" />}
            </Button>
          ))}
        </div>
      </div>
      <p role="status" className={cn('text-sm text-muted-foreground', vote && 'mt-3')}>
        {vote === 'up' && 'Thanks! Glad it helped.'}
        {vote === 'down' && 'Thanks for letting us know.'}
      </p>
      {vote === 'down' && <CommentForm slug={slug} />}
    </section>
  )
}
