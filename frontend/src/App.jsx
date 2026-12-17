import { useState } from 'react'
import CarForm from './components/CarForm'
import Logo from './components/Logo'
import ResultCard from './components/ResultCard'
import WaitingPanel from './components/WaitingPanel'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  return (
    <div className="min-h-screen bg-gray-200 flex flex-col
                    gap-3 px-3 py-3
                    md:gap-5 md:px-6 md:py-5
                    xl:gap-6 xl:px-10 xl:py-6">

      {/* ── Header ── */}
      <header className="bg-white
                        rounded-2xl md:rounded-[1.75rem] xl:rounded-[2rem]
                        shadow-sm md:shadow-md shadow-gray-300/50
                        px-4 py-3
                        md:px-7 md:py-4
                        xl:px-10 xl:py-5
                        flex items-center gap-3 md:gap-5 xl:gap-6">
        <Logo className="h-9 w-9 md:h-14 md:w-14 xl:h-16 xl:w-16 shrink-0" />
        <div>
          <h1 className="text-lg md:text-2xl xl:text-3xl font-bold text-gray-800 leading-tight tracking-tight">
            Used Car Price Predictor
          </h1>
          <p className="mt-0.5 text-xs md:text-sm xl:text-base text-gray-400">
            AI-powered estimate · Indian market
          </p>
        </div>
      </header>

      {/* ── Two-panel body ── */}
      <main className="flex-1 flex flex-col xl:flex-row
                       gap-3 md:gap-5 xl:gap-6
                       items-stretch">

        {/* LEFT — form */}
        <section className="w-full xl:w-[48%] bg-white
                            rounded-2xl md:rounded-[1.75rem] xl:rounded-[2rem]
                            shadow-sm md:shadow-md shadow-gray-300/50
                            px-4 py-4
                            md:px-7 md:py-6
                            xl:px-10 xl:py-8">
          <h2 className="text-base md:text-xl xl:text-2xl font-bold text-gray-700
                         mb-4 md:mb-6 xl:mb-7 tracking-tight">
            Car Details
          </h2>
          <CarForm onResult={setResult} onLoading={setLoading} />
        </section>

        {/* RIGHT — result */}
        <section className="w-full xl:w-[52%] bg-white
                            rounded-2xl md:rounded-[1.75rem] xl:rounded-[2rem]
                            shadow-sm md:shadow-md shadow-gray-300/50
                            px-4 py-4
                            md:px-7 md:py-6
                            xl:px-10 xl:py-8
                            flex flex-col
                            min-h-[320px] md:min-h-[480px] xl:min-h-[560px]">
          {loading ? (
            <WaitingPanel />
          ) : result ? (
            <ResultCard result={result} />
          ) : (
            <WaitingPanel idle />
          )}
        </section>

      </main>

      <footer className="text-center text-xs md:text-sm text-gray-400 pb-1 md:pb-2">
        Team 7 · Fundamental of Machine Learning · Indian used car market data
      </footer>
    </div>
  )
}
