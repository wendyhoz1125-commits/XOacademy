import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ArticleBody } from '@/components/shared'
import { buttonVariants } from '@/components/ui/button'
import { categoryArt, getArticle } from '@/lib/content'
import { cn } from '@/lib/utils'

const INTRO_SLUG = 'why-an-optimizer'

// The closing banner of the home page: the introduction video, played in place, and a way to its article.
export function IntroVideo() {
  const article = getArticle(INTRO_SLUG)
  const player = article?.html.match(/<iframe[^>]*>(?:<\/iframe>)?/)?.[0]
  // If the source drops the article or its video, the page simply ends without the banner.
  if (!article || !player) return null

  return (
    <section
      aria-labelledby="intro-title"
      className="reveal on-dark relative grid items-center gap-6 overflow-hidden rounded-3xl bg-hero p-4 text-white md:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-10"
      style={{
        backgroundImage:
          'radial-gradient(60% 120% at 100% 0%, rgb(79 127 116 / 0.6), transparent 65%), radial-gradient(50% 120% at 0% 100%, rgb(47 93 83 / 0.7), transparent 70%)',
      }}
    >
      <div className="px-2 pt-3 lg:pt-0 lg:pl-4">
        <h2 id="intro-title" className="font-heading text-2xl leading-8 tracking-[-0.02em] md:text-[32px] md:leading-10">
          New to XO? Watch the 1-minute intro
        </h2>
        <p className="mt-3 text-base text-hero-muted">{article.excerpt}</p>
        <Link
          to={`/articles/${article.slug}`}
          className={cn(buttonVariants({ variant: 'outline' }), 'mt-5 rounded-full border-white/40 bg-transparent px-5 text-white hover:bg-white/10 hover:text-white')}
        >
          Read the article
          <ArrowRight aria-hidden data-icon="inline-end" />
        </Link>
      </div>
      <div className="intro-video w-full min-w-0 max-w-[30rem] lg:justify-self-end">
        <ArticleBody html={player} title={article.title} gradient={categoryArt(article.categorySlug).gradient} />
      </div>
    </section>
  )
}
