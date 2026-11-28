import { BookOpenText, ExternalLink, ScrollText } from 'lucide-react'
import { useEffect, useState } from 'react'
import { apiErrorMessage, getKundliReadings } from '../../services/api'
import type { ClassicalSource, KundliReadings, ReadingLanguage } from '../../types/api'
import { AppCard } from '../common/AppCard'

const LANGUAGES: { id: ReadingLanguage; label: string }[] = [{ id: 'en', label: 'English' }, { id: 'hi', label: 'हिन्दी' }, { id: 'pa', label: 'ਪੰਜਾਬੀ' }]
const STORAGE_KEY = 'vedic-reading-language'
const coverageUrl = `${import.meta.env.BASE_URL}classical-texts?tab=coverage`

function savedLanguage(): ReadingLanguage {
  try { const value = localStorage.getItem(STORAGE_KEY); if (value === 'en' || value === 'hi' || value === 'pa') return value } catch { /* storage unavailable */ }
  return 'en'
}

function SourceLine({ source, sourceLabel, generalLabel }: { source: ClassicalSource | null; sourceLabel: string; generalLabel: string }) {
  if (!source) return <p className="mt-2 text-xs italic text-[var(--muted)]">{generalLabel}</p>
  return <p className="mt-2 text-xs">
    <span className="font-semibold text-[var(--muted)]">{sourceLabel}: </span>
    <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-md bg-[var(--primary-soft)] px-1.5 py-0.5 font-semibold text-[var(--primary-strong)] hover:underline">
      {source.label}<ExternalLink className="size-3" aria-hidden="true" /><span className="sr-only">(opens the verse in a new tab)</span>
    </a>
  </p>
}

export function ClassicalReadings({ profileId }: { profileId: number }) {
  const [language, setLanguage] = useState<ReadingLanguage>(savedLanguage)
  // The latest response, tagged with the request it answers, so a stale one is never shown.
  const [result, setResult] = useState<{ key: string; data?: KundliReadings; error?: string }>()
  const key = `${profileId}:${language}`

  useEffect(() => {
    let active = true
    const requestKey = `${profileId}:${language}`
    getKundliReadings(profileId, language)
      .then((data) => { if (active) setResult({ key: requestKey, data }) })
      .catch((reason) => { if (active) setResult({ key: requestKey, error: apiErrorMessage(reason, 'Traditional readings could not be loaded.') }) })
    return () => { active = false }
  }, [profileId, language])

  const choose = (value: ReadingLanguage) => {
    setLanguage(value)
    try { localStorage.setItem(STORAGE_KEY, value) } catch { /* storage unavailable */ }
  }
  const current = result?.key === key ? result : undefined
  const loaded = current?.data, error = current?.error ?? ''
  const t = loaded?.labels

  return <AppCard className="p-5 sm:p-6" aria-labelledby="readings-heading">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <h2 id="readings-heading" className="flex items-center gap-2 text-xl font-bold"><ScrollText className="size-5 text-[var(--primary-strong)]" aria-hidden="true" />{t?.interpretation ?? 'Traditional Interpretation'}</h2>
      <div role="group" aria-label="Reading language" className="flex gap-1 rounded-xl border border-[var(--border)] p-1">
        {LANGUAGES.map((item) => <button key={item.id} type="button" aria-pressed={language === item.id} onClick={() => choose(item.id)} className={`min-h-9 rounded-lg px-3 text-sm font-semibold ${language === item.id ? 'bg-[var(--primary)] text-white' : 'text-[var(--muted)] hover:bg-[var(--soft)]'}`}>{item.label}</button>)}
      </div>
    </div>

    {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-4 text-rose-800 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
    {!error && !loaded && <p role="status" className="mt-4 text-[var(--muted)]">Loading traditional readings…</p>}
    {loaded && t && <div lang={language}>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{t.interpretation_intro}</p>
      <div className="mt-4 flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--soft)] p-4 text-sm leading-6">
        <BookOpenText className="mt-0.5 size-5 shrink-0 text-[var(--primary-strong)]" aria-hidden="true" />
        <p>{t.classical_reading_note} <a href={coverageUrl} className="font-semibold text-[var(--primary-strong)] underline" lang="en">What is included and why</a></p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">{loaded.items.map((item) => <article key={item.label_key} className="rounded-2xl border border-[var(--border)] p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{item.label}{item.period && ` · ${item.period[0]} – ${item.period[1]}`}</p>
        <h3 className="mt-1 text-lg font-bold">{item.title}</h3>
        <p className="mt-2 text-sm leading-6">{item.text}</p>
        <SourceLine source={item.source} sourceLabel={t.classical_source} generalLabel={t.general_reading} />
      </article>)}</div>

      <h3 className="mt-7 text-lg font-bold">{t.planets_in_houses}</h3>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">{loaded.house_readings.map((item) => <li key={item.planet} className="rounded-xl bg-[var(--soft)] p-4">
        <p className="font-semibold">{item.title}</p>
        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{item.text}</p>
        <SourceLine source={item.source} sourceLabel={t.classical_source} generalLabel={t.general_reading} />
      </li>)}</ul>

      <p className="mt-6 rounded-xl border border-amber-300/70 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">{t.interpretation_disclaimer}</p>
    </div>}
  </AppCard>
}
