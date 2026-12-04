import { useEffect, useState } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import type { Heading } from '@/lib/article'
import { cn } from '@/lib/utils'

// An article is long enough for a step list from this many sections.
export const TOC_MIN_SECTIONS = 3

// The section being read: the last one whose title has passed under the header.
function useActiveSection(headings: Heading[]) {
  const [active, setActive] = useState(headings[0]?.id)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let current = headings[0]?.id
      for (const { id } of headings) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= 180) current = id
      }
      setActive(atEnd ? headings[headings.length - 1]?.id : current)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    // A link shared with a section address opens at that section.
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [headings])
  return active
}

function Steps({ headings, active, onNavigate }: { headings: Heading[]; active?: string; onNavigate?: (event: React.MouseEvent, id: string) => void }) {
  return (
    <ol className="space-y-0.5">
      {headings.map((heading, index) => {
        const current = heading.id === active
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              onClick={(event) => onNavigate?.(event, heading.id)}
              aria-current={current ? 'location' : undefined}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-xl px-2.5 py-2 text-sm leading-5 text-[#434b47] !no-underline hover:bg-muted',
                current && 'bg-brand/12 font-semibold text-foreground hover:bg-brand/12',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full border bg-card text-xs font-extrabold text-brand tabular-nums transition duration-300 motion-reduce:transition-none',
                  current && 'scale-110 border-primary bg-primary text-primary-foreground',
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0">{heading.text}</span>
            </a>
          </li>
        )
      })}
    </ol>
  )
}

// Fixed beside the article on wide screens.
export function TocSidebar({ headings }: { headings: Heading[] }) {
  const active = useActiveSection(headings)
  return (
    <aside className="hidden xl:block">
      <nav aria-labelledby="on-this-page" className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pb-6">
        <p id="on-this-page" className="mb-2 px-2.5 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
          On this page
        </p>
        <Steps headings={headings} active={active} />
      </nav>
    </aside>
  )
}

// On narrower screens the same list folds away above the article.
export function TocAccordion({ headings, className }: { headings: Heading[]; className?: string }) {
  const [open, setOpen] = useState<string[]>([])

  // The list folds first and the page scrolls afterwards, so the folding does not move the target away.
  const goTo = (event: React.MouseEvent, id: string) => {
    event.preventDefault()
    setOpen([])
    window.setTimeout(() => {
      window.history.replaceState(window.history.state, '', `#${id}`)
      document.getElementById(id)?.scrollIntoView()
    }, 300)
  }
  return (
    <nav aria-label="On this page" className={cn('rounded-2xl border bg-card px-3 xl:hidden', className)}>
      <Accordion value={open} onValueChange={(value) => setOpen(value as string[])}>
        <AccordionItem value="toc" className="border-0">
          <AccordionTrigger heading="none" className="min-h-12 items-center px-1 text-[15px] font-semibold hover:no-underline">
            On this page · {headings.length} sections
          </AccordionTrigger>
          <AccordionContent>
            <Steps headings={headings} onNavigate={goTo} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </nav>
  )
}
