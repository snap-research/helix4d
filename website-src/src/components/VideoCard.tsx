export type VideoCardProps = {
  src: string
  label: string
  caption?: string
  className?: string
}

/**
 * REPLACE `src` with your clip path under public/ → served from site root).
 * Playback: autoplay loop muted playsInline — required for autoplay on most browsers.
 */
export function VideoCard({ src, label, caption, className = '' }: VideoCardProps) {
  return (
    <figure className={`flex flex-col gap-2 ${className}`}>
      <figcaption className="text-center text-sm font-medium text-zinc-200">{label}</figcaption>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-zinc-950 shadow-black/70 shadow-xl ring-1 ring-white/10 transition">
        <video
          src={src}
          className="h-full w-full object-contain"
          muted
          playsInline
          loop
          autoPlay
          preload="metadata"
        />
      </div>
      {caption ? <p className="text-center text-xs text-zinc-400">{caption}</p> : null}
    </figure>
  )
}
