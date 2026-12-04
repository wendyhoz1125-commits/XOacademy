import { Link } from 'react-router-dom'
import { GridMotif, PageContainer, useTitle } from '@/components/shared'
import { buttonVariants } from '@/components/ui/button'

export function NotFound() {
  useTitle('Page not found')
  return (
    <PageContainer className="py-16">
      <GridMotif className="pop mb-6 size-28 text-brand" />
      <h1 className="rise [--i:1] font-heading text-3xl leading-9 tracking-[-0.03em] md:text-[44px] md:leading-[50px]">Page not found</h1>
      <p className="rise [--i:2] mt-3 max-w-[68ch] text-lg text-muted-foreground">This page may have moved. Search from the home page or browse the categories.</p>
      <Link to="/" className={buttonVariants({ className: 'rise [--i:3] mt-6 rounded-full px-5 font-semibold' })}>
        Go to the home page
      </Link>
    </PageContainer>
  )
}
