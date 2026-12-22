const INR_TO_USD = 83
const USD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function fmt(n) { return USD.format(Math.round(n / INR_TO_USD)) }

function EffectBar({ pct }) {
  const positive = pct >= 0
  const width = Math.min(Math.abs(pct), 50) * 2
  return (
    <div className="flex items-center gap-2 md:gap-3 shrink-0">
      <div className="w-20 md:w-28 xl:w-36 h-2 md:h-2.5 bg-gray-100 rounded-full overflow-hidden flex">
        {positive
          ? <div className="ml-auto h-full bg-gray-600 rounded-full transition-all" style={{ width: `${width}%` }} />
          : <div className="h-full bg-gray-400 rounded-full transition-all" style={{ width: `${width}%` }} />}
      </div>
      <span className={`text-xs md:text-sm font-bold w-12 md:w-14 text-right ${
        positive ? 'text-gray-700' : 'text-gray-500'
      }`}>
        {positive ? '+' : ''}{pct.toFixed(1)}%
      </span>
    </div>
  )
}

export default function ResultCard({ result }) {
  const { price, range, factors, warnings } = result

  return (
    <div className="space-y-3 md:space-y-5 animate-fade-in">

      {warnings.length > 0 && (
        <div className="rounded-xl md:rounded-2xl bg-amber-50 border border-amber-200
                        px-4 py-3 md:px-5 md:py-4 space-y-1">
          {warnings.map((w, i) => (
            <p key={i} className="text-xs md:text-sm text-amber-700">⚠ {w}</p>
          ))}
        </div>
      )}

      {/* Price hero */}
      <div className="rounded-2xl md:rounded-[1.5rem] xl:rounded-[1.75rem]
                      bg-gradient-to-br from-gray-700 to-gray-900
                      text-white
                      px-5 py-6
                      md:px-7 md:py-8
                      xl:px-9 xl:py-10
                      text-center shadow-lg">
        <p className="text-xs md:text-sm font-semibold uppercase tracking-widest text-gray-300
                      mb-2 md:mb-3">
          Predicted Selling Price
        </p>
        <p className="text-3xl md:text-5xl xl:text-6xl font-extrabold tracking-tight break-words leading-tight">
          {fmt(price)}
        </p>
        <div className="mt-3 md:mt-5 inline-flex flex-wrap justify-center items-center gap-2
                        bg-white/10 rounded-full px-4 py-1.5 md:px-6 md:py-2">
          <span className="text-xs md:text-sm text-gray-300">90% range:</span>
          <span className="text-xs md:text-sm font-bold">{fmt(range[0])} – {fmt(range[1])}</span>
        </div>
      </div>

      {/* SHAP factors */}
      <div className="bg-gray-50 rounded-xl md:rounded-2xl xl:rounded-[1.5rem]
                      border border-gray-200
                      px-4 py-4
                      md:px-6 md:py-5
                      xl:px-7 xl:py-6">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest
                       mb-3 md:mb-4">
          What drove this price
        </h3>
        <div className="space-y-2.5 md:space-y-4">
          {factors.map(({ feature, value, effect_pct }) => (
            <div key={feature} className="flex items-center justify-between gap-2 md:gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-sm md:text-base font-semibold text-gray-700 capitalize">
                  {feature.replace(/_/g, ' ')}
                </span>
                <span className="ml-1.5 text-xs md:text-sm text-gray-400">
                  {typeof value === 'number' ? value.toLocaleString() : value}
                </span>
              </div>
              <EffectBar pct={effect_pct} />
            </div>
          ))}
        </div>
        <p className="mt-3 md:mt-4 text-xs text-gray-400">
          % vs an average car (~{fmt(585000)}). Dark = pricier · Light = cheaper. (1 USD ≈ ₹83)
        </p>
      </div>
    </div>
  )
}
