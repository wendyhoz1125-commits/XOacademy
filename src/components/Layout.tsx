import { Menu, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { SearchBox } from '@/components/SearchBox'
import { CategoryArticleNav, CategoryNav, GridMotif, PageContainer, XoMark } from '@/components/shared'
import { Button, buttonVariants } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { setVideoConsent, useVideoConsent } from '@/lib/consent'
import { getArticle } from '@/lib/content'
import { cn } from '@/lib/utils'

function Logo() {
  return (
    <Link to="/" aria-label="XO Academy home" className="-mx-1 flex min-h-11 shrink-0 items-center gap-2.5 rounded-md px-1">
      <XoMark className="h-5 w-10" />
      <span className="font-heading text-[22px] tracking-[0.01em]">Academy</span>
    </Link>
  )
}

function SiteHeader() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const showSearch = pathname !== '/' && pathname !== '/search'
  const article = pathname.startsWith('/articles/') ? getArticle(pathname.split('/')[2]) : undefined

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <PageContainer className="flex h-[72px] items-center justify-between gap-4">
        <Logo />
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          {showSearch && <SearchBox key={pathname} variant="header" className="hidden max-w-sm md:block" />}
          {showSearch && (
            <Link to="/search" aria-label="Search articles" className={cn(buttonVariants({ variant: 'outline', size: 'icon' }), 'rounded-full md:hidden')}>
              <Search aria-hidden className="size-5" />
            </Link>
          )}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger render={<Button variant="outline" className="rounded-full lg:hidden" />}>
              <Menu aria-hidden className="size-5" />
              Menu
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(22rem,88vw)] overflow-y-auto bg-background">
              <SheetHeader>
                <SheetTitle className="font-heading text-lg">Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Menu" className="space-y-6 px-2 pb-8">
                {article && (
                  <div>
                    <p className="mb-2 px-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">In this category</p>
                    <CategoryArticleNav article={article} onNavigate={() => setMenuOpen(false)} />
                  </div>
                )}
                <div>
                  <p className="mb-2 px-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">All categories</p>
                  <CategoryNav onNavigate={() => setMenuOpen(false)} currentArticleCategory={article?.categorySlug} />
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </PageContainer>
    </header>
  )
}

// The way back into XO Scheduler, and pages of the main website as linked from its own footer.
const FOOTER_LINKS = [
  // The application itself: someone already signed in lands back in their session, otherwise on its sign-in page.
  { label: 'Back to XO Scheduler', href: 'https://app.xoscheduler.com/' },
  { label: 'Contact & support', href: 'https://www.xoscheduler.com/contact' },
  { label: 'Privacy Policy', href: 'https://www.xoscheduler.com/privacy-policy' },
  { label: 'Terms of Use', href: 'https://www.xoscheduler.com/terms-of-use' },
]

function SiteFooter() {
  const videoConsent = useVideoConsent()
  return (
    <footer className="on-dark relative overflow-hidden bg-primary text-primary-foreground">
      <GridMotif className="absolute right-4 bottom-3 size-[68px] text-white opacity-25 md:right-8" />
      <PageContainer className="relative py-8 md:py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <span className="flex items-center gap-2.5">
            <XoMark className="h-4.5 w-9" />
            <span className="font-heading text-xl">Academy</span>
          </span>
          <nav aria-label="XO Scheduler">
            <ul className="flex flex-col text-sm md:flex-row md:flex-wrap md:gap-x-7 md:pr-20 xl:pr-12">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="inline-flex min-h-11 items-center text-[#e3e8e5] underline-offset-4 hover:text-white hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {/* The right padding matches the links above and keeps clear of the decoration in the corner. */}
        <div className="mt-4 flex flex-col gap-1 border-t border-white/15 pt-2 pr-20 text-xs text-[#c4ccc8] md:flex-row md:items-center md:justify-between xl:pr-12">
          <span className="py-3">© {new Date().getFullYear()} XO Scheduler Ltd.</span>
          {videoConsent && (
            <button type="button" onClick={() => setVideoConsent(false)} className="min-h-11 self-start text-left underline underline-offset-4 hover:text-white md:self-auto">
              Withdraw video consent
            </button>
          )}
        </div>
      </PageContainer>
    </footer>
  )
}

export function Layout() {
  const { pathname, search, hash } = useLocation()
  const navigationType = useNavigationType()
  const main = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // New pages start at the top with focus on the content. Back and forward keep the browser's own scroll position.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    // A short fade tells that the page changed. Opacity only, and not for people who prefer less motion.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      main.current?.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' })
    }
    if (hash || navigationType === 'POP') return
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname, search, hash, navigationType])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-3 font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" ref={main} tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
