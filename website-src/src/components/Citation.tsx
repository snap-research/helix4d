import { useCallback, useState } from 'react'

const BIBTEX = String.raw`@article{helix4d2026,
  title={Helix4D: Complex 4D Mesh Generation},
  author={Yenphraphai, Jiraphon and Chen, Jianqi and Wang, Jian and Qian, Gordon Guocheng and Tulyakov, Sergey and Abdal, Rameen and Yeh, Raymond A. and Wonka, Peter and Wang, Chaoyang},
  journal={arXiv preprint arXiv:2605.26109},
  year={2026}
}`

export function Citation() {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    void navigator.clipboard.writeText(BIBTEX).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [])

  return (
    <section id="citation" aria-labelledby="citation-heading" className="border-t border-white/[0.06] px-5 py-12 md:py-14">
      <div className="mx-auto max-w-3xl">
        <h2 id="citation-heading" className="mb-1 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#FF9A86]/70">
          Citation
        </h2>
        <p className="mb-5 text-center text-2xl font-semibold tracking-tight text-white md:text-3xl">
          BibTeX
        </p>
        <div className="relative">
          <button
            type="button"
            onClick={handleCopy}
            className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5 rounded-md border border-white/10 bg-zinc-900/90 px-2.5 py-1.5 text-[11px] font-medium text-zinc-400 backdrop-blur-sm transition hover:border-white/20 hover:bg-zinc-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A86]"
            aria-label="Copy BibTeX to clipboard"
          >
            {copied ? (
              <>
                <CheckIcon />
                Copied!
              </>
            ) : (
              <>
                <CopyIcon />
                Copy
              </>
            )}
          </button>
          <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-zinc-950/80 p-5 pr-20 text-left text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
            <code className="font-mono">{BIBTEX}</code>
          </pre>
        </div>
      </div>
    </section>
  )
}

function CopyIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}
