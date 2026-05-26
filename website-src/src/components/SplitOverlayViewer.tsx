/**
 * Pixel-aligned split-view overlay viewer for comparing RGB vs Normal renderings.
 *
 * Both media layers occupy the exact same position/size via absolute positioning
 * and are revealed with `clip-path: inset(…)` so every pixel lines up perfectly.
 * The RGB video is the master clock; normal is synced to it within ~30 ms.
 *
 * Interaction inspired by the XY aliasing comparison on https://jonbarron.info/zipnerf/
 */

import { useCallback, useEffect, useRef, useState } from 'react'

export type SplitOverlayViewerProps = {
  rgbSrc: string
  normalSrc: string
  type: 'video' | 'image'
  caption?: string
}

const SYNC_THRESHOLD_S = 0.03

export function SplitOverlayViewer({
  rgbSrc,
  normalSrc,
  type,
  caption,
}: SplitOverlayViewerProps) {
  const [splitPct, setSplitPct] = useState(50)
  const containerRef = useRef<HTMLDivElement>(null)
  const rgbVideoRef = useRef<HTMLVideoElement>(null)
  const normalVideoRef = useRef<HTMLVideoElement>(null)
  const draggingRef = useRef(false)

  /* ── Pointer → split position ─────────────────────────────────── */

  const pctFromPointer = useCallback((clientX: number) => {
    const el = containerRef.current
    if (!el) return
    const { left, width } = el.getBoundingClientRect()
    const clamped = Math.max(0, Math.min(width, clientX - left))
    setSplitPct((clamped / width) * 100)
  }, [])

  const onHandlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault()
      e.stopPropagation()
      draggingRef.current = true
      const btn = e.currentTarget
      btn.setPointerCapture(e.pointerId)
      pctFromPointer(e.clientX)

      const onMove = (ev: PointerEvent) => {
        if (draggingRef.current) pctFromPointer(ev.clientX)
      }
      const onUp = (ev: PointerEvent) => {
        draggingRef.current = false
        try { btn.releasePointerCapture(ev.pointerId) } catch { /* ok */ }
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onUp)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
    },
    [pctFromPointer],
  )

  const onTrackClick = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0) return
      if ((e.target as HTMLElement).closest('[data-split-handle]')) return
      pctFromPointer(e.clientX)
    },
    [pctFromPointer],
  )

  /* ── Video synchronisation (RGB = master) ──────────────────────── */

  useEffect(() => {
    if (type !== 'video') return
    const master = rgbVideoRef.current
    const follower = normalVideoRef.current
    if (!master || !follower) return

    const sync = () => {
      if (Math.abs(follower.currentTime - master.currentTime) > SYNC_THRESHOLD_S) {
        follower.currentTime = master.currentTime
      }
    }
    const onPlay = () => { void follower.play().catch(() => {}) }
    const onPause = () => follower.pause()

    master.addEventListener('timeupdate', sync)
    master.addEventListener('seeking', sync)
    master.addEventListener('play', onPlay)
    master.addEventListener('pause', onPause)

    return () => {
      master.removeEventListener('timeupdate', sync)
      master.removeEventListener('seeking', sync)
      master.removeEventListener('play', onPlay)
      master.removeEventListener('pause', onPause)
    }
  }, [type, rgbSrc, normalSrc])

  /* ── Clip-path values ──────────────────────────────────────────── */

  const rgbClip = `inset(0 ${100 - splitPct}% 0 0)`
  const normalClip = `inset(0 0 0 ${splitPct}%)`

  /* ── Shared media classes ──────────────────────────────────────── */

  const mediaClass = 'pointer-events-none absolute inset-0 h-full w-full object-contain'

  return (
    <figure className="w-full">
      <div
        ref={containerRef}
        className="relative aspect-video w-full cursor-ew-resize select-none overflow-hidden rounded-2xl bg-black shadow-2xl shadow-black/80 ring-1 ring-white/10"
        onPointerDown={onTrackClick}
        role="presentation"
      >
        {/* ── Normal layer (right half revealed) ──────────────────── */}
        {type === 'video' ? (
          <video
            ref={normalVideoRef}
            src={normalSrc}
            className={mediaClass}
            style={{ clipPath: normalClip }}
            muted
            playsInline
            loop
            autoPlay
            preload="metadata"
          />
        ) : (
          <img
            src={normalSrc}
            alt="Normal rendering"
            className={mediaClass}
            style={{ clipPath: normalClip }}
          />
        )}

        {/* ── RGB layer (left half revealed, on top) ──────────────── */}
        {type === 'video' ? (
          <video
            ref={rgbVideoRef}
            src={rgbSrc}
            className={`${mediaClass} z-[1]`}
            style={{ clipPath: rgbClip }}
            muted
            playsInline
            loop
            autoPlay
            preload="metadata"
          />
        ) : (
          <img
            src={rgbSrc}
            alt="RGB rendering"
            className={`${mediaClass} z-[1]`}
            style={{ clipPath: rgbClip }}
          />
        )}

        {/* ── Divider line ────────────────────────────────────────── */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-px bg-white/90 shadow-[0_0_8px_rgba(0,0,0,.8)]"
          style={{ left: `${splitPct}%`, transform: 'translateX(-50%)' }}
          aria-hidden="true"
        />

        {/* ── Drag handle ─────────────────────────────────────────── */}
        <button
          type="button"
          data-split-handle
          aria-label="Drag to adjust RGB / Normal split"
          role="slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(splitPct)}
          className="absolute inset-y-0 z-20 flex w-10 -translate-x-1/2 cursor-ew-resize touch-none items-center justify-center bg-transparent"
          style={{ left: `${splitPct}%` }}
          onPointerDown={onHandlePointerDown}
        >
          <span className="flex h-12 w-6 items-center justify-center rounded-full bg-white/90 shadow-lg ring-1 ring-black/30">
            <svg width="10" height="24" viewBox="0 0 10 24" fill="none" aria-hidden="true">
              <line x1="3" y1="7" x2="3" y2="17" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="7" y1="7" x2="7" y2="17" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
        </button>

        {/* ── Labels ──────────────────────────────────────────────── */}
        <span className="pointer-events-none absolute left-3 top-3 z-20 rounded bg-black/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm sm:text-xs">
          RGB
        </span>
        <span className="pointer-events-none absolute right-3 top-3 z-20 rounded bg-black/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm sm:text-xs">
          Normal
        </span>
      </div>

      {caption ? (
        <figcaption className="mt-3 text-center text-xs leading-relaxed text-zinc-500">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
