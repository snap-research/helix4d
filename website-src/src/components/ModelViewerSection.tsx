import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { assetUrl } from '../assetUrl'

const GlbViewer = lazy(() => import('./GlbViewer'))

const OBJECTS: {
  id: string
  frames: number
  forceAlpha?: boolean
  glbFrameIndices?: number[]
  lightBoost?: number
}[] = [
  { id: 'a306', frames: 16 },
  { id: '290', frames: 16 },
  {
    id: '11',
    frames: 8,
    forceAlpha: true,
    glbFrameIndices: [0, 2, 4, 6, 8, 10, 12, 14],
  },
  { id: '454', frames: 16 },
  { id: 'e10', frames: 16 },
  { id: 'c21', frames: 16, lightBoost: 1.55 },
  { id: 'bb3', frames: 16, lightBoost: 1.55 },
  { id: '267', frames: 16 },
]
const FLIPBOOK_INTERVAL_MS = 125

function pad3(n: number): string {
  return String(n).padStart(3, '0')
}

function previewVideoPath(id: string): string {
  return assetUrl(`/simplify/${id}/preview.mp4`)
}

function glbPath(id: string, frame: number): string {
  return assetUrl(`/simplify/${id}/glbs/${pad3(frame)}.glb`)
}

function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 0 && window.innerWidth < 1024)
}

export function ModelViewerSection() {
  const [activeViewerId, setActiveViewerId] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const transitionRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mobile = useMemo(() => isMobileDevice(), [])

  const activate = useCallback((id: string) => {
    if (activeViewerId && activeViewerId !== id) {
      setActiveViewerId(null)
      setPendingId(id)
    } else {
      setActiveViewerId(id)
    }
  }, [activeViewerId])

  useEffect(() => {
    if (pendingId && activeViewerId === null) {
      transitionRef.current = setTimeout(() => {
        setActiveViewerId(pendingId)
        setPendingId(null)
      }, 300)
    }
    return () => {
      if (transitionRef.current) clearTimeout(transitionRef.current)
    }
  }, [pendingId, activeViewerId])

  const deactivate = useCallback(() => {
    setActiveViewerId(null)
    setPendingId(null)
  }, [])

  return (
    <section id="models" className="border-t border-white/[0.06] px-5 py-12 md:py-14">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-1 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#FF9A86]/70">
          Interactive
        </h2>
        <p className="mb-3 text-center text-2xl font-semibold tracking-tight text-white md:text-3xl">
          4D Model Viewer
        </p>
        <p className="mx-auto mb-8 max-w-2xl text-center text-sm text-zinc-500">
          {mobile
            ? 'Note that we simplify the meshes for visualization. On mobile we also use fewer animation frames to improve performance.'
            : 'Note that we simplify the meshes for visualization.'}
        </p>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OBJECTS.map((obj) => (
            <ModelCard
              key={obj.id}
              id={obj.id}
              frameCount={obj.frames}
              glbFrameIndices={obj.glbFrameIndices}
              lightBoost={obj.lightBoost}
              forceAlpha={obj.forceAlpha}
              isActive={activeViewerId === obj.id}
              isLoading={pendingId === obj.id}
              onActivate={() => activate(obj.id)}
              onDeactivate={deactivate}
              mobile={mobile}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function ModelCard({
  id,
  frameCount,
  glbFrameIndices,
  lightBoost,
  forceAlpha,
  isActive,
  isLoading,
  onActivate,
  onDeactivate,
  mobile,
}: {
  id: string
  frameCount: number
  glbFrameIndices?: number[]
  lightBoost?: number
  forceAlpha?: boolean
  isActive: boolean
  isLoading?: boolean
  onActivate: () => void
  onDeactivate: () => void
  mobile: boolean
}) {
  const [showNormals, setShowNormals] = useState(false)

  const glbPaths = useMemo(() => {
    let indices: number[]
    if (glbFrameIndices) {
      indices = glbFrameIndices
    } else {
      indices = Array.from({ length: frameCount }, (_, i) => i)
    }

    if (mobile && id !== '11' && indices.length > 1) {
      indices = indices.filter((_, i) => i % 2 === 0)
    }

    return indices.map((f) => glbPath(id, f))
  }, [id, frameCount, glbFrameIndices, mobile])

  const handleClose = () => {
    setShowNormals(false)
    onDeactivate()
  }

  return (
    <div className="relative overflow-hidden rounded-xl bg-zinc-950 ring-1 ring-white/[0.06]">
      <div className="aspect-square">
        {!isActive ? (
          isLoading ? (
            <LoadingFallback />
          ) : (
            <VideoPreview id={id} onLoad={onActivate} />
          )
        ) : (
          <Suspense fallback={<LoadingFallback />}>
            <GlbViewer
              paths={glbPaths}
              intervalMs={
                mobile && id !== '11' ? FLIPBOOK_INTERVAL_MS * 2 : FLIPBOOK_INTERVAL_MS
              }
              showNormals={showNormals}
              forceAlpha={forceAlpha}
              lightBoost={lightBoost}
              mobile={mobile}
            />
          </Suspense>
        )}
      </div>
      {isActive && (
        <div className="absolute right-2 top-2 z-10 flex gap-1.5">
          <button
            type="button"
            onClick={() => setShowNormals((v) => !v)}
            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm transition ${
              showNormals
                ? 'border-[#FF9A86] bg-[#FF9A86] text-black'
                : 'border-[#FF9A86]/40 bg-black/70 text-[#FF9A86] hover:border-[#FF9A86]/70 hover:bg-[#FF9A86]/10'
            }`}
          >
            Normal
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-6 w-6 items-center justify-center rounded-md bg-black/70 text-zinc-400 backdrop-blur-sm transition hover:bg-black hover:text-white"
            aria-label="Close viewer"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}

function VideoPreview({ id, onLoad }: { id: string; onLoad: () => void }) {
  return (
    <div className="relative h-full w-full bg-black">
      <video
        src={previewVideoPath(id)}
        className="h-full w-full object-contain"
        muted
        playsInline
        loop
        autoPlay
        preload="metadata"
      />
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-black/80 to-transparent p-3 pt-8">
        <button
          type="button"
          onClick={onLoad}
          className="flex items-center gap-1.5 rounded-full bg-[#FF9A86] px-4 py-2 text-xs font-semibold text-black shadow-lg shadow-[#FF9A86]/20 transition hover:bg-[#ffb3a3]"
        >
          <CubeIcon />
          Load 4D Model
        </button>
      </div>
    </div>
  )
}

function LoadingFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-zinc-950">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-[#FF9A86]" />
    </div>
  )
}

function CubeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  )
}
