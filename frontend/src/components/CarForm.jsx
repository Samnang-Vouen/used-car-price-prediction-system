import { useEffect, useState } from 'react'
import { fetchDefaults, fetchOptions, predictPrice } from '../api'

const NUMERIC_FIELDS = ['vehicle_age', 'km_driven', 'mileage', 'engine', 'max_power', 'seats']

const LABELS = {
  brand: 'Brand',
  model: 'Model',
  seller_type: 'Seller Type',
  fuel_type: 'Fuel Type',
  transmission_type: 'Transmission',
  vehicle_age: 'Vehicle Age (years)',
  km_driven: 'KM Driven',
  mileage: 'Mileage (km/L)',
  engine: 'Engine (CC)',
  max_power: 'Max Power (BHP)',
  seats: 'Seats',
}

export default function CarForm({ onResult, onLoading }) {
  const [options, setOptions] = useState(null)
  const [form, setForm] = useState({
    brand: '', model: '', seller_type: '', fuel_type: '',
    transmission_type: '', vehicle_age: '', km_driven: '',
    mileage: '', engine: '', max_power: '', seats: '',
  })
  const [fieldWarnings, setFieldWarnings] = useState({})
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchOptions()
      .then(setOptions)
      .catch(() => setError('Could not reach the backend. Make sure the API is running.'))
  }, [])

  useEffect(() => {
    if (!form.model) return
    fetchDefaults(form.model)
      .then((d) => {
        if (!d) return
        setForm((prev) => ({
          ...prev,
          mileage:   d.mileage   != null ? String(d.mileage)   : prev.mileage,
          engine:    d.engine    != null ? String(d.engine)    : prev.engine,
          max_power: d.max_power != null ? String(d.max_power) : prev.max_power,
          seats:     d.seats     != null ? String(d.seats)     : prev.seats,
        }))
      })
      .catch(() => {})
  }, [form.model])

  useEffect(() => {
    if (!options) return
    const warns = {}
    for (const f of NUMERIC_FIELDS) {
      const val = parseFloat(form[f])
      if (isNaN(val)) continue
      const limits = options.numeric_limits[f]
      if (!limits) continue
      const [lo, hi] = limits
      if (val < lo || val > hi)
        warns[f] = `Outside training range (${lo}–${hi})`
    }
    setFieldWarnings(warns)
  }, [form, options])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'brand') next.model = ''
      return next
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    onLoading(true)
    try {
      const car = { ...form }
      for (const f of NUMERIC_FIELDS) car[f] = parseFloat(car[f])
      const res = await predictPrice(car)
      onResult(res)
    } catch (err) {
      setError(err.message)
      onResult(null)
    } finally {
      onLoading(false)
    }
  }

  if (!options && !error) {
    return (
      <div className="flex justify-center items-center py-10 md:py-16">
        <div className="animate-spin h-7 w-7 md:h-9 md:w-9 rounded-full border-4 border-gray-400 border-t-transparent" />
        <span className="ml-3 text-sm md:text-base text-gray-400">Loading options…</span>
      </div>
    )
  }

  const models = form.brand ? (options?.models_by_brand[form.brand] ?? []) : []

  return (
    <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4 xl:space-y-5">
      {error && (
        <div className="rounded-xl md:rounded-2xl bg-red-50 border border-red-200
                        px-4 py-3 text-sm md:text-base text-red-600">
          {error}
        </div>
      )}

      {/* Brand + Model */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <Field label={LABELS.brand}>
          <select name="brand" value={form.brand} onChange={handleChange} required
            className="pill-select">
            <option value="">Select brand</option>
            {options?.brands.map((b) => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <Field label={LABELS.model}>
          <select name="model" value={form.model} onChange={handleChange} required
            className="pill-select" disabled={!form.brand}>
            <option value="">Select model</option>
            {models.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Field>
      </div>

      {/* Seller + Fuel */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {['seller_type', 'fuel_type'].map((f) => (
          <Field key={f} label={LABELS[f]}>
            <select name={f} value={form[f]} onChange={handleChange} required
              className="pill-select">
              <option value="">Select</option>
              {options?.[f].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>
        ))}
      </div>

      {/* Transmission – full width */}
      <Field label={LABELS.transmission_type}>
        <select name="transmission_type" value={form.transmission_type} onChange={handleChange} required
          className="pill-select">
          <option value="">Select</option>
          {options?.transmission_type.map((v) => <option key={v}>{v}</option>)}
        </select>
      </Field>

      {/* Numeric fields */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {NUMERIC_FIELDS.map((f) => (
          <Field key={f} label={LABELS[f]} warning={fieldWarnings[f]}>
            <input
              type="number" name={f} value={form[f]} onChange={handleChange}
              required min="0" step="any" placeholder="Enter value"
              className="pill-input"
            />
          </Field>
        ))}
      </div>

      <button
        type="submit"
        className="w-full
                   py-3 text-base
                   md:py-4 md:text-lg
                   xl:py-5 xl:text-xl
                   rounded-full
                   bg-gradient-to-r from-gray-600 to-gray-900
                   hover:from-gray-500 hover:to-gray-800 active:scale-[0.98]
                   text-white font-bold tracking-wide
                   transition-all duration-150 cursor-pointer
                   shadow-md shadow-gray-500/25 mt-1">
        Predict Price
      </button>
    </form>
  )
}

function Field({ label, warning, children }) {
  return (
    <div className="flex flex-col gap-1.5 md:gap-2">
      <label className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-widest pl-1">
        {label}
      </label>
      {children}
      {warning && <p className="text-xs text-amber-600 pl-1">⚠ {warning}</p>}
    </div>
  )
}
