/**
 * Carousel + pixel-aligned RGB|Normal split overlay.
 * Videos load from `./website` at build time via Vite glob imports (see showcaseSlides.ts).
 */

import { useEffect, useRef, useState } from 'react'
import { type ShowcaseSlide, SHOWCASE_SLIDES } from '../showcaseSlides'
import { SplitOverlayViewer } from './SplitOverlayViewer'

type ShowcaseSliderProps = {
  slides?: ShowcaseSlide[]
}

export function ShowcaseSlider({ slides = SHOWCASE_SLIDES }: ShowcaseSliderProps) {
  const [active, setActive] = useState(0)
  const scrubRef = useRef<HTMLDivElement>(null)

  const total = slides.length
  const current = total > 0 ? slides[Math.min(active, total - 1)] : undefined
  const hasPair = Boolean(current?.normalSrc)

  const selectSlide = (idx: number) => setActive(idx)
  const goPrev = () => total && selectSlide((active - 1 + total) % total)
  const goNext = () => total && selectSlide((active + 1) % total)

  useEffect(() => {
    const el = scrubRef.current?.querySelector<HTMLElement>(`[data-slide-tab="${active}"]`)
    el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [active])

  if (!total || !current) {
    return (
      <section
        aria-label="Scene preview"
        className="mx-auto max-w-6xl px-5 pb-16 text-center text-sm text-zinc-600"
      >
        No videos found under <code className="text-zinc-400">website/**/rgb</code>. Add clips to{' '}
        <code className="text-zinc-400">./website/</code> to populate this carousel.
      </section>
    )
  }

  return (
    <section aria-labelledby="showcase-heading" className="px-5 pb-20 pt-6 md:pb-28">
      <div className="mx-auto max-w-5xl">
        {/* ── Heading ────────────────────────────────────────────── */}
        <div className="flex flex-col items-center text-center">
          <h2
            id="showcase-heading"
            className="text-xs font-semibold uppercase tracking-[0.35em] text-zinc-500"
          >
            Results preview
          </h2>
          <p className="mt-2 max-w-2xl text-balance text-sm text-zinc-500 md:text-base">
            Drag the slider to compare RGB (left) and Normal (right) renderings.
          </p>
        </div>

        {/* ── Tab strip ──────────────────────────────────────────── */}
        <div ref={scrubRef} className="mt-8 flex justify-center overflow-x-auto pb-2">
          <div
            role="tablist"
            aria-label="Result clips"
            className="flex min-w-min gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1"
          >
            {slides.map((s, idx) => {
              const sel = idx === active
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={sel}
                  data-slide-tab={idx}
                  tabIndex={sel ? 0 : -1}
                  onClick={() => selectSlide(idx)}
                  className={`shrink-0 rounded-full px-3 py-2 text-[11px] font-medium uppercase tracking-wider transition sm:px-4 sm:text-xs ${
                    sel
                      ? 'bg-white/15 text-white shadow-inner shadow-black/40'
                      : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
                  } motion-reduce:transition-none`}
                >
                  {s.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* ── No-pair notice ─────────────────────────────────────── */}
        {!hasPair ? (
          <p className="mt-4 text-center text-xs text-amber-500/90">
            This clip has no matching <code className="text-amber-200/90">normal</code> video — showing RGB only.
          </p>
        ) : null}

        {/* ── Main stage + prev/next ─────────────────────────────── */}
        <div className="relative mx-auto mt-8 max-w-5xl">
          <div className="relative">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous clip"
              className="absolute left-0 top-1/2 z-10 hidden -translate-x-full -translate-y-1/2 pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:flex md:-translate-x-[calc(100%+1.25rem)]"
            >
              <ChevronCircle dir="left" />
            </button>

            {hasPair && current.normalSrc ? (
              <SplitOverlayViewer
                key={current.id}
                rgbSrc={current.rgbSrc}
                normalSrc={current.normalSrc}
                type="video"
                caption="Left: RGB rendering. Right: surface normal rendering."
              />
            ) : (
              <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl shadow-black ring-1 ring-white/10">
                <video
                  key={current.id}
                  className="h-full w-full object-contain"
                  src={current.rgbSrc}
                  muted
                  playsInline
                  loop
                  autoPlay
                  preload="metadata"
                />
              </div>
            )}

            <button
              type="button"
              onClick={goNext}
              aria-label="Next clip"
              className="absolute right-0 top-1/2 z-10 hidden translate-x-full -translate-y-1/2 pl-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:flex md:translate-x-[calc(100%+1.25rem)]"
            >
              <ChevronCircle dir="right" />
            </button>
          </div>

          {/* Mobile prev/next */}
          <div className="mt-4 flex justify-center gap-4 sm:hidden">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous clip"
              className="rounded-full text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ChevronCircle dir="left" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next clip"
              className="rounded-full text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ChevronCircle dir="right" />
            </button>
          </div>
        </div>

        {/* ── Dot indicators ─────────────────────────────────────── */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Show clip ${idx + 1}`}
              aria-current={idx === active ? true : undefined}
              onClick={() => selectSlide(idx)}
              className={`h-2 rounded-full transition ${
                idx === active ? 'w-7 bg-zinc-200' : 'w-2 bg-zinc-700 hover:bg-zinc-500'
              } motion-reduce:transition-none`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function ChevronCircle({ dir }: { dir: 'left' | 'right' }) {
  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/80 text-white shadow-xl backdrop-blur-sm transition hover:border-white/35 hover:bg-zinc-900 motion-reduce:transition-none md:h-12 md:w-12">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {dir === 'left' ? (
          <path d="M14 18L8 12L14 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M10 18L16 12L10 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </span>
  )
}
