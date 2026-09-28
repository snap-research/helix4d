import { assetUrl } from '../assetUrl'

const ARXIV_LINK = 'https://arxiv.org/abs/2605.26109'

const TEASER_VIDEO_SRC = assetUrl('/teaser.mp4')

export function Hero() {
  return (
    <header className="relative px-5 pt-4 md:pt-6">
      <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-[1fr_1fr] md:gap-10 lg:gap-14">
        <div className="flex flex-col text-center md:text-left">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#FF9A86]/80">
            Video-to-4D Generation
          </p>
          <h1 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-[3.25rem] md:leading-[1.1] lg:text-[3.5rem]">
            Helix4D: Complex 4D Mesh Generation
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-zinc-400 md:max-w-none md:text-base">
            Helix4D can model challenging 4D scenarios, including topology changes, deformation, shattering, melting,
            transparency, and thin structures.
          </p>
          <p className="mt-6 text-lg font-semibold text-white md:text-xl">
            NeurIPS 2026 (Oral)
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <a
              href={ARXIV_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#FF9A86] px-6 py-2.5 text-sm font-semibold text-black shadow-lg shadow-[#FF9A86]/20 transition hover:bg-[#ffb3a3] hover:shadow-[#FF9A86]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A86] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <ArxivIcon />
              arXiv
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl md:self-stretch">
          <video
            src={TEASER_VIDEO_SRC}
            className="block h-full w-full origin-center scale-125 object-cover"
            muted
            playsInline
            loop
            autoPlay
            preload="metadata"
            aria-label="Helix4D teaser video"
          />
        </div>
      </div>
    </header>
  )
}

function ArxivIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  )
}
