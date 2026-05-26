const AUTHORS_ROW1 = [
  { name: 'Jiraphon Yenphraphai', aff: '1,2', url: 'https://domejiraphon.github.io/' },
  { name: 'Jianqi Chen', aff: '2,3', url: 'https://windvchen.github.io/' },
  { name: 'Jian Wang', aff: '1', url: 'https://jianwang-cmu.github.io/' },
  { name: 'Gordon Qian', aff: '1', url: 'https://guochengqian.github.io/' },
  { name: 'Sergey Tulyakov', aff: '1', url: 'https://stulyakov.com/' },
]

const AUTHORS_ROW2 = [
  { name: 'Rameen Abdal', aff: '1', url: 'https://rameenabdal.github.io/' },
  { name: 'Raymond A. Yeh', aff: '2', url: 'https://raymond-yeh.com/' },
  { name: 'Peter Wonka', aff: '1,3', url: 'https://peterwonka.net/' },
  { name: 'Chaoyang Wang', aff: '1', url: 'https://mightychaos.github.io/' },
]

const INSTITUTIONS = [
  { key: '1', name: 'Snap' },
  { key: '2', name: 'Purdue University' },
  { key: '3', name: 'KAUST' },
]

function AuthorRow({ authors }: { authors: typeof AUTHORS_ROW1 }) {
  return (
    <div className="flex flex-wrap items-baseline justify-center gap-x-1 gap-y-1.5 text-[14px] leading-relaxed text-zinc-300">
      {authors.map((a, i) => (
        <span key={a.name}>
          <a
            href={a.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-zinc-100 no-underline transition hover:text-[#FF9A86]"
          >
            {a.name}
          </a>
          <sup className="text-[10px] text-[#FF9A86]/70">{a.aff}</sup>
          {i < authors.length - 1 ? <span className="text-zinc-600">,&nbsp;</span> : null}
        </span>
      ))}
    </div>
  )
}

export function Authors() {
  return (
    <section id="authors" className="px-5 py-5 md:py-6">
      <div className="mx-auto max-w-4xl text-center">
        <AuthorRow authors={AUTHORS_ROW1} />
        <AuthorRow authors={AUTHORS_ROW2} />

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-zinc-500">
          {INSTITUTIONS.map((inst) => (
            <span key={inst.key}>
              <sup className="mr-0.5 text-[10px] text-[#FF9A86]/60">{inst.key}</sup>
              {inst.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
