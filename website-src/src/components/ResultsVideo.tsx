import { assetUrl } from '../assetUrl'

export function ResultsVideo() {
  return (
    <section id="results" className="px-5 pb-10 pt-4 md:pb-12">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-xl shadow-2xl shadow-black/60 ring-1 ring-white/[0.08]">
          <video
            src={assetUrl('/result.mp4')}
            className="block w-full object-contain"
            muted
            playsInline
            loop
            autoPlay
            preload="metadata"
          />
        </div>
      </div>
    </section>
  )
}
