import { Dialog } from '@base-ui/react/dialog'
import { Minus, Plus, X } from 'lucide-react'
import { useState, type RefObject } from 'react'

const LEVELS = [1, 1.5, 2, 3]

export type ViewerImage = { src: string; alt: string }

const control = 'grid size-11 place-items-center rounded-full border border-white/35 hover:bg-white/15 disabled:opacity-40'

// Full-screen view of an article screenshot, with zoom. Scroll or drag to move around when zoomed in.
export function ImageViewer({
  image,
  open,
  onClose,
  returnFocus,
}: {
  image: ViewerImage
  open: boolean
  onClose: () => void
  returnFocus: RefObject<HTMLElement | null>
}) {
  const [level, setLevel] = useState(0)
  const zoom = LEVELS[level]

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#050706]/85" />
        <Dialog.Popup finalFocus={returnFocus} className="on-dark fixed inset-0 z-50 flex h-dvh flex-col text-white outline-none">
          <div className="flex items-center gap-2 border-b border-white/15 bg-[#050706]/85 px-4 py-3">
            <Dialog.Title className="mr-auto min-w-0 truncate text-sm font-medium">{image.alt}</Dialog.Title>
            <button type="button" aria-label="Zoom out" disabled={level === 0} onClick={() => setLevel(level - 1)} className={control}>
              <Minus aria-hidden className="size-5" />
            </button>
            <span aria-live="polite" className="hidden w-12 text-center text-sm tabular-nums sm:block">
              {zoom * 100}%
            </span>
            <button type="button" aria-label="Zoom in" disabled={level === LEVELS.length - 1} onClick={() => setLevel(level + 1)} className={control}>
              <Plus aria-hidden className="size-5" />
            </button>
            <Dialog.Close aria-label="Close image" className={control}>
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-3 md:p-6">
            <div className="flex min-h-full" style={{ width: `${zoom * 100}%` }}>
              {/* Clicking the picture is a shortcut; the zoom buttons do the same for keyboard users. */}
              <img
                src={image.src}
                alt={image.alt}
                onClick={() => setLevel(level === 0 ? 2 : 0)}
                className={zoom === 1 ? 'm-auto max-h-[calc(100dvh-7.5rem)] max-w-full cursor-zoom-in object-contain' : 'm-auto h-auto w-full cursor-zoom-out'}
              />
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
