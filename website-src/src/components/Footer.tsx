const FOOTER_LINKS = {
  arxiv: 'https://arxiv.org/abs/2605.26109',
  contact: 'mailto:TBD@example.edu', /* REPLACE with lab / PI email */
}

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] px-5 py-5">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-xs text-zinc-600">&copy; {new Date().getFullYear()} Helix4D</p>
        <nav aria-label="Footer" className="flex items-center gap-5">
          <a
            href={FOOTER_LINKS.arxiv}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-zinc-500 transition hover:text-[#FF9A86]"
          >
            arXiv
          </a>
          <a href={FOOTER_LINKS.contact} className="text-xs font-medium text-zinc-500 transition hover:text-[#FF9A86]">
            Contact
          </a>
        </nav>
      </div>
    </footer>
  )
}
