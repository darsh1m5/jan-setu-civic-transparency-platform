'use client'

import { useState } from 'react'
import { CheckCircle2, ImagePlus, Loader2, MapPin, Upload, X } from 'lucide-react'
import { classify, type ClassificationResult } from '@/lib/classify'
import { findNearestLocality } from '@/lib/data'
import { createComplaint } from '@/app/actions/complaints'

type Location = { lat: number; lng: number; source: 'gps' | 'manual' }

export function Report() {
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null)
  const [analysis, setAnalysis] = useState<ClassificationResult | null>(null)
  const [location, setLocation] = useState<Location | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const runModel = () => setAnalysis(classify(description, !!photo, photo?.name ?? null))

  const onFile = (file: File | null) => {
    if (!file) return
    setPhoto({ url: URL.createObjectURL(file), name: file.name })
  }

  const captureLocation = () => {
    setLocationError(null)
    if (!('geolocation' in navigator)) {
      setLocationError('Geolocation is not available on this device. Enter coordinates manually below.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, source: 'gps' })
        setLocating(false)
      },
      () => {
        setLocationError('Location permission denied. Enter coordinates manually below, or use the Dehradun default.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  const useDefaultDehradun = () => setLocation({ lat: 30.3255, lng: 78.0422, source: 'manual' })

  const submit = async () => {
    if (!location) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const response = await createComplaint({ description, lat: location.lat, lng: location.lng, hasPhoto: !!photo, fileName: photo?.name ?? null })
      if (!response.ok) {
        setSubmitError(response.error)
        return
      }
      setAnalysis(response.data.analysis)
      setSubmitted(true)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not submit the complaint.')
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setSubmitted(false)
    setDescription('')
    setPhoto(null)
    setAnalysis(null)
    setLocation(null)
  }

  const nearest = location ? findNearestLocality(location.lat, location.lng) : null

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">Citizen evidence desk</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Report a civic issue</h1>
      <p className="mt-2 text-[#9ba5b2]">Add a description, photo, and geotag. Rules suggest a category, severity, and department. Your photo stays in your browser and is not uploaded.</p>

      {submitted ? (
        <div className="mt-8 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-8">
          <CheckCircle2 className="text-emerald-300" />
          <h2 className="mt-4 text-2xl font-semibold">Complaint submitted for routing</h2>
          <p className="mt-2 text-[#aab3bf]">Your report has been saved and routed to the suggested department.</p>
          {analysis && <Result analysis={analysis} locality={nearest ? `${nearest.name}, ${nearest.city}` : null} />}
          <button onClick={reset} className="mt-6 rounded-lg bg-[#d8c99d] px-4 py-3 text-sm font-semibold text-[#10151c]">
            Submit another issue
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
            <div className="rounded-xl border border-white/10 bg-[#171d25] p-5">
              <label className="text-sm font-medium">
                What happened?
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Example: Three street lamps are not working near the bus stop..."
                  className="mt-3 min-h-44 w-full resize-none rounded-lg border border-white/10 bg-[#10151c] p-4 leading-6 outline-none placeholder:text-[#66717e] focus:border-[#d8c99d]"
                />
              </label>
              <div className="mt-5 flex flex-wrap gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm hover:border-[#d8c99d]">
                  <Upload size={17} /> Click to add picture
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
                </label>
                <button onClick={runModel} disabled={!description.trim()} className="flex items-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-3 text-sm font-semibold text-[#10151c] disabled:cursor-not-allowed disabled:opacity-40">
                  <ImagePlus size={17} /> Run classification
                </button>
              </div>

              {photo && (
                <div className="relative mt-5 inline-block">
                  {/* A local blob preview: next/image cannot optimise it. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt="Preview of the selected photo" className="h-40 w-56 rounded-lg border border-white/10 object-cover" />
                  <button aria-label="Remove picture" onClick={() => setPhoto(null)} className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-[#10151c] text-white ring-1 ring-white/20 hover:bg-red-500/80">
                    <X size={13} />
                  </button>
                </div>
              )}

              <div className="mt-5 border-t border-white/10 pt-5">
                <p className="text-sm font-medium">Geotag this report</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={captureLocation} disabled={locating} className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm hover:border-[#d8c99d] disabled:opacity-60">
                    {locating ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
                    Use my current location
                  </button>
                  <button type="button" onClick={useDefaultDehradun} className="text-xs text-[#8995a3] underline-offset-4 hover:underline">
                    Use Dehradun Clock Tower (demo)
                  </button>
                </div>
                {location && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-300">
                    <MapPin size={13} /> {location.lat.toFixed(4)}, {location.lng.toFixed(4)} — nearest: {nearest?.name}, {nearest?.city}
                  </p>
                )}
                {locationError && <p className="mt-3 text-xs text-amber-300">{locationError}</p>}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#171d25] p-5">
              <p className="text-sm font-medium">Reporting tips</p>
              <ul className="mt-3 space-y-3 text-sm leading-6 text-[#aab3bf]">
                <li>Mention the exact issue type (e.g. &quot;streetlight&quot;, &quot;pothole&quot;, &quot;drain blocked&quot;, &quot;garbage dump&quot;, &quot;pipe burst&quot;) for the strongest match.</li>
                <li>Add a nearby landmark or locality so staff can find the asset quickly.</li>
                <li>A photo adds a fixed amount to the confidence score. It is not analysed or stored yet.</li>
                <li>A geotag records your coordinates and the nearest configured Dehradun locality.</li>
              </ul>
            </div>
          </div>

          {analysis && (
            <>
              <Result analysis={analysis} locality={nearest ? `${nearest.name}, ${nearest.city}` : null} />
              {submitError && <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-300">{submitError}</p>}
              <button
                onClick={submit}
                disabled={!location || submitting}
                className="mt-6 flex items-center gap-2 rounded-lg bg-[#d8c99d] px-5 py-3 text-sm font-semibold text-[#10151c] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}
                {location ? 'Submit complaint' : 'Add a geotag to submit'}
              </button>
            </>
          )}
        </>
      )}
    </div>
  )
}

function Result({ analysis, locality }: { analysis: ClassificationResult; locality: string | null }) {
  return (
    <div className="mt-6 rounded-xl border border-[#d8c99d]/30 bg-[#d8c99d]/5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#d8c99d]">Classification result</p>
          <h3 className="mt-2 text-xl font-semibold">{analysis.title}</h3>
        </div>
        <span className="rounded-full bg-[#d8c99d] px-3 py-1 text-xs font-semibold text-[#10151c]">{analysis.confidence}% confidence</span>
      </div>
      <p className="mt-4 text-sm leading-6 text-[#aab3bf]">{analysis.rationale}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-xs text-[#8995a3]">Severity</p>
          <p className="mt-1 font-medium">{analysis.severity}</p>
        </div>
        <div>
          <p className="text-xs text-[#8995a3]">Department</p>
          <p className="mt-1 font-medium">{analysis.category?.department ?? 'Pending review'}</p>
        </div>
        <div>
          <p className="text-xs text-[#8995a3]">Location</p>
          <p className="mt-1 font-medium">{locality ?? 'Not yet geotagged'}</p>
        </div>
      </div>
    </div>
  )
}
