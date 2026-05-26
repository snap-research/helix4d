/**
 * Geometry (normal map) + Texture (RGB) comparison carousel.
 * Tab toggle shows one comparison type at a time to reduce video loading.
 * Auto-advance every 5 s (paused on interaction).
 * Videos served from public/comparisons/.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { assetUrl } from '../assetUrl'

type ComparisonTab = 'geometry' | 'texture'

/* ── Data ──────────────────────────────────────────────────────── */

const GEOMETRY_OBJECTS = [
  'a306e2ee', 'e1046572', '454e7d8a', '290af2dd', 'bb319089',
  'c2125d08', '80ad7988', '7d7659d5',
  '9c306c7b', '3723615e', 'be7deb26', 'c9340e74',
]

const GEOMETRY_METHODS = [
  { label: 'Input',      folder: 'input' },
  { label: 'Ours',       folder: 'ours',       badge: 'bg-[#FF9A86]/15 text-[#FF9A86]' },
  { label: 'ActionMesh', folder: 'actionmesh',  badge: 'bg-rose-900/50 text-rose-200' },
  { label: 'Motion324',  folder: 'motion324',   badge: 'bg-amber-900/50 text-amber-200' },
  { label: 'Mesh4D',     folder: 'mesh4d',      badge: 'bg-emerald-900/50 text-emerald-200' },
  { label: 'ShapeGen4D', folder: 'shapegen4d',  badge: 'bg-violet-900/50 text-violet-200' },
]

const TEXTURE_OBJECTS = [
  '11', '05',
  '290af2dd', 'a306e2ee', '454e7d8a', 'bb319089', '7d7659d5',
  'c2125d08', 'e1046572', '9c306c7b', 'c9340e74',
]

const TEXTURE_METHODS = [
  { label: 'Input',     folder: 'input' },
  { label: 'Ours',      folder: 'ours_rgb',      badge: 'bg-[#FF9A86]/15 text-[#FF9A86]' },
  { label: 'Motion324', folder: 'motion324_rgb',  badge: 'bg-amber-900/50 text-amber-200' },
  { label: 'Mesh4D',    folder: 'mesh4d_rgb',     badge: 'bg-emerald-900/50 text-emerald-200' },
  { label: 'SS4D',      folder: 'ss4d_rgb',       badge: 'bg-orange-900/50 text-orange-200' },
]

type Method = { label: string; folder: string; badge?: string }

const SLOW_IDS = new Set(['05', '11'])
const AUTO_ADVANCE_MS = 5000

/* ── Carousel for one comparison type ──────────────────────────── */

type SlideDir = 'left' | 'right' | 'none'

function ComparisonCarousel({
  id,
  title,
  subtitle,
  objects,
  methods,
}: {
  id: string
  title: string
  subtitle: string
  objects: string[]
  methods: Method[]
}) {
  const total = objects.length
  const cols = methods.length
  const [active, setActive] = useState(0)
  const [dir, setDir] = useState<SlideDir>('none')
  const [animKey, setAnimKey] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setDir('left')
      setAnimKey((k) => k + 1)
      setActive((i) => (i + 1) % total)
    }, AUTO_ADVANCE_MS)
  }, [total])

  useEffect(() => {
    resetTimer()
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [active, resetTimer])

  const go = useCallback((idx: number, direction: SlideDir) => {
    setDir(direction)
    setAnimKey((k) => k + 1)
    setActive(idx)
    resetTimer()
  }, [resetTimer])

  const goPrev = () => go((active - 1 + total) % total, 'right')
  const goNext = () => go((active + 1) % total, 'left')

  const objId = objects[active]

  const slideClass =
    dir === 'left'
      ? 'animate-slide-in-left'
      : dir === 'right'
        ? 'animate-slide-in-right'
        : ''

  return (
    <div>
      <h3 className="mb-1 text-center text-xl font-semibold tracking-tight text-white md:text-2xl">
        {title}
      </h3>
      <p className="mx-auto mb-6 max-w-2xl text-center text-sm text-zinc-500">
        {subtitle}
      </p>

      {/* Method header */}
      <div
        className="mb-2 hidden gap-2 rounded-lg bg-zinc-950/90 px-1 py-2 md:grid"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {methods.map((m) => (
          <div key={`${id}-h-${m.folder}`} className="text-center">
            <span
              className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                m.badge ?? 'bg-zinc-800 text-zinc-300'
              }`}
            >
              {m.label}
            </span>
          </div>
        ))}
      </div>

      {/* Active row with prev/next arrows */}
      <div className="relative">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous object"
          className="absolute left-0 top-1/2 z-10 hidden -translate-x-full -translate-y-1/2 pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A86] sm:flex md:-translate-x-[calc(100%+0.5rem)]"
        >
          <Chevron dir="left" />
        </button>

        <div className="overflow-hidden">
          <div
            key={`${id}-row-${animKey}`}
            className={`grid gap-2 ${slideClass}`}
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {methods.map((m) => {
              let rate = 1.0
              if (m.folder.includes('mesh4d')) rate = 0.25
              else if (SLOW_IDS.has(objId)) rate = 0.5
              return (
                <ComparisonVideo
                  key={`${id}-${objId}-${m.folder}`}
                  src={assetUrl(`/comparisons/${m.folder}/${objId}.mp4`)}
                  rate={rate}
                  label={m.label}
                />
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next object"
          className="absolute right-0 top-1/2 z-10 hidden translate-x-full -translate-y-1/2 pl-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A86] sm:flex md:translate-x-[calc(100%+0.5rem)]"
        >
          <Chevron dir="right" />
        </button>

        {/* Mobile arrows */}
        <div className="mt-3 flex justify-center gap-4 sm:hidden">
          <button type="button" onClick={goPrev} aria-label="Previous object" className="text-zinc-500">
            <Chevron dir="left" />
          </button>
          <button type="button" onClick={goNext} aria-label="Next object" className="text-zinc-500">
            <Chevron dir="right" />
          </button>
        </div>
      </div>

      {/* Dot indicators */}
      <div className="mt-5 flex flex-wrap justify-center gap-1.5">
        {objects.map((o, idx) => (
          <button
            key={`${id}-dot-${o}`}
            type="button"
            aria-label={`Show object ${idx + 1}`}
            aria-current={idx === active ? true : undefined}
            onClick={() => go(idx, idx > active ? 'left' : 'right')}
            className={`h-2 rounded-full transition ${
              idx === active ? 'w-6 bg-zinc-200' : 'w-2 bg-zinc-700 hover:bg-zinc-500'
            } motion-reduce:transition-none`}
          />
        ))}
      </div>

    </div>
  )
}

/* ── Video cell ────────────────────────────────────────────────── */

function ComparisonVideo({ src, rate, label }: { src: string; rate: number; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: '200px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || !isVisible) return
    el.src = src
    el.playbackRate = rate
    el.load()
    void el.play().catch(() => {})
    return () => {
      el.removeAttribute('src')
      el.load()
    }
  }, [src, rate, isVisible])

  return (
    <div ref={containerRef} className="overflow-hidden rounded-xl bg-zinc-950 ring-1 ring-white/[0.06] transition hover:ring-white/20">
      <span className="block bg-zinc-900/80 px-2 py-1 text-center text-[10px] font-semibold uppercase tracking-wider text-zinc-400 md:hidden">
        {label}
      </span>
      <video
        ref={ref}
        className="aspect-square w-full object-cover"
        muted
        playsInline
        loop
        preload="none"
      />
    </div>
  )
}

/* ── Chevron arrow ─────────────────────────────────────────────── */

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/80 text-white shadow-lg backdrop-blur-sm transition hover:border-white/35 hover:bg-zinc-900 motion-reduce:transition-none">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {dir === 'left' ? (
          <path d="M14 18L8 12L14 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M10 18L16 12L10 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </span>
  )
}

/* ── Main Section ──────────────────────────────────────────────── */

function useLazyMount(rootMargin = '300px') {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setMounted(true); observer.disconnect() } },
      { rootMargin }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [rootMargin])

  return { ref, mounted }
}

const TABS: { key: ComparisonTab; label: string }[] = [
  { key: 'geometry', label: 'Geometry' },
  { key: 'texture', label: 'Texture' },
]

export function ComparisonSection() {
  const [activeTab, setActiveTab] = useState<ComparisonTab>('geometry')
  const { ref: sectionRef, mounted } = useLazyMount()

  return (
    <section id="comparisons" aria-labelledby="comparisons-heading" className="border-t border-white/[0.06] px-5 py-12 md:py-14">
      <style>{`
        @keyframes slide-in-left {
          from { transform: translateX(60px); opacity: 0; }
          to   { transform: translateX(0); opacity: 1; }
        }
        @keyframes slide-in-right {
          from { transform: translateX(-60px); opacity: 0; }
          to   { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in-left {
          animation: slide-in-left 0.35s ease-out both;
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.35s ease-out both;
        }
      `}</style>
      <div ref={sectionRef} className="mx-auto max-w-7xl">
        <h2
          id="comparisons-heading"
          className="mb-1 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#FF9A86]/70"
        >
          Comparisons
        </h2>
        <p className="mb-8 text-center text-2xl font-semibold tracking-tight text-white md:text-3xl">
          Qualitative Results
        </p>

        {mounted ? (
          <>
            {/* Tab toggle */}
            <div className="mb-8 flex justify-center">
              <div className="inline-flex rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                      activeTab === tab.key
                        ? 'bg-[#FF9A86]/15 text-[#FF9A86] shadow-inner shadow-black/30'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                    } motion-reduce:transition-none`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'geometry' && (
              <ComparisonCarousel
                id="geometry"
                title="Geometry Comparison"
                subtitle="Normal map rendered from azimuth 120° to 240° with fixed elevation."
                objects={GEOMETRY_OBJECTS}
                methods={GEOMETRY_METHODS}
              />
            )}

            {activeTab === 'texture' && (
              <ComparisonCarousel
                id="texture"
                title="Texture Comparison"
                subtitle="Rendered from azimuth 120° to 240° with fixed elevation."
                objects={TEXTURE_OBJECTS}
                methods={TEXTURE_METHODS}
              />
            )}
          </>
        ) : (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-[#FF9A86]" />
          </div>
        )}
      </div>
    </section>
  )
}
