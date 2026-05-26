import { Hero } from './components/Hero'
import { Authors } from './components/Authors'
import { ResultsVideo } from './components/ResultsVideo'
import { ModelViewerSection } from './components/ModelViewerSection'
import { MethodSection } from './components/MethodSection'
import { ComparisonSection } from './components/ComparisonSection'
import { Citation } from './components/Citation'

export default function App() {
  return (
    <div className="min-h-svh bg-black text-zinc-100">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-cyan-600 focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <main id="main">
        <Hero />
        <Authors />
        <ResultsVideo />
        <ModelViewerSection />
        <MethodSection />
        <ComparisonSection />
        <Citation />
      </main>
    </div>
  )
}
