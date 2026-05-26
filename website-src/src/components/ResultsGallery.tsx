/**
 * REPLACE video paths below if your filenames differ.
 * SOURCE VIDEOS: copy from `./website/` into `public/assets/results/` (rename to match filenames below).
 */

import { VideoCard } from './VideoCard'

const RESULTS = [
  { label: 'Morphing', src: '/assets/results/morphing.mp4' },
  { label: 'Shattering', src: '/assets/results/shattering.mp4' },
  { label: 'Melting', src: '/assets/results/melting.mp4' },
  { label: 'Transparent Object', src: '/assets/results/transparent.mp4' },
  { label: 'Thin Structures', src: '/assets/results/thin.mp4' },
  { label: 'Emerging Object', src: '/assets/results/emerging.mp4' },
]

export function ResultsGallery() {
  return (
    <section id="results" aria-labelledby="results-heading" className="scroll-mt-16 px-5 py-20 md:py-24">
      <div className="mx-auto max-w-7xl">
        <h2 id="results-heading" className="mb-3 text-center text-3xl font-semibold tracking-tight text-white md:text-4xl">
          Results
        </h2>
        <p className="mx-auto mb-12 max-w-2xl text-center text-slate-400">
          Qualitative highlights from dynamic mesh generation across diverse phenomena.
        </p>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          {RESULTS.map((item) => (
            <VideoCard key={item.label} src={item.src} label={item.label} />
          ))}
        </div>
      </div>
    </section>
  )
}
