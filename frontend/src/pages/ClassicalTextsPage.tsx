import { BookLock, BookOpen, Check, ExternalLink, Minus, Scale } from 'lucide-react'
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AppCard } from '../components/common/AppCard'
import { PageHeader } from '../components/common/PageHeader'
import { classicalTexts, type ClassicalText, type TextCategory } from '../constants/classicalTexts'
import {
  BJ_SCAN, BS_SCAN, astronomyComparison, bjPage, bsCanvas, coverage, dashaComparison, nakshatraDifferences, omissions, schoolComparison,
  transitCheck, transitSummary, transitTiming, writingRules, type CompareRow, type CoverageStatus,
} from '../constants/classicalStudy'

const categories: TextCategory[] = ['Astronomy', 'Natal astrology', 'Mundane astrology', 'Jaimini system']
const words = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
const TABS = [{ id: 'books', label: 'Books' }, { id: 'coverage', label: 'In this app' }, { id: 'compare', label: 'Compare' }] as const
type TabId = typeof TABS[number]['id']

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[var(--primary-strong)] underline underline-offset-2">{children}<ExternalLink className="size-3.5 shrink-0" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></a>
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return <AppCard className="p-5 sm:p-6" aria-labelledby={id}>
    <h2 id={id} className="text-lg font-bold">{title}</h2>
    {intro && <div className="mt-2 text-sm leading-6 text-[var(--muted)]">{intro}</div>}
    <div className="mt-4">{children}</div>
  </AppCard>
}

function CompareTable({ caption, left, right, rows }: { caption: string; left: string; right: string; rows: CompareRow[] }) {
  return <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
    <table className="w-full min-w-[640px] text-left text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead className="bg-[var(--soft)]"><tr><th scope="col" className="w-44 px-4 py-3"> </th><th scope="col" className="px-4 py-3">{left}</th><th scope="col" className="px-4 py-3">{right}</th></tr></thead>
      <tbody className="divide-y divide-[var(--border)]">{rows.map((row) => <tr key={row.aspect} className="align-top">
        <th scope="row" className="px-4 py-3 font-semibold">{row.aspect}</th><td className="px-4 py-3 leading-6">{row.left}</td><td className="px-4 py-3 leading-6">{row.right}</td>
      </tr>)}</tbody>
    </table>
  </div>
}

function TextCard({ text }: { text: ClassicalText }) {
  const free = text.freeCopies.length > 0
  return <AppCard className="flex h-full scroll-mt-24 flex-col p-5 sm:p-6" id={text.id}>
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-[var(--soft)] px-2.5 py-1 text-xs font-semibold text-[var(--muted)]">{text.category}</span>
      {free
        ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"><BookOpen className="size-3.5" aria-hidden="true" />Free to read</span>
        : <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200"><BookLock className="size-3.5" aria-hidden="true" />No free copy linked</span>}
    </div>
    <h2 className="mt-4 text-xl font-bold">{text.name}</h2>
    <p className="mt-0.5 text-lg text-[var(--primary-strong)]" lang="sa">{text.sanskrit}</p>
    <dl className="mt-3 grid gap-1 text-sm">
      <div className="flex gap-2"><dt className="font-semibold">Author:</dt><dd className="text-[var(--muted)]">{text.author}</dd></div>
      <div className="flex gap-2"><dt className="font-semibold">Period:</dt><dd className="text-[var(--muted)]">{text.period}</dd></div>
    </dl>
    <p className="mt-4 leading-7">{text.summary}</p>
    <h3 className="mt-4 text-sm font-bold">Main topics</h3>
    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm leading-6 text-[var(--muted)]">{text.topics.map((t) => <li key={t}>{t}</li>)}</ul>

    <div className="mt-auto pt-5">
      {free && <div className="space-y-3">{text.freeCopies.map((c) => <div key={c.url} className="rounded-xl border border-emerald-300/60 bg-emerald-50/60 p-3 dark:border-emerald-800 dark:bg-emerald-950/30">
        <a href={c.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 font-semibold text-emerald-900 underline decoration-emerald-400 underline-offset-2 hover:decoration-2 dark:text-emerald-200">{c.title}<ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></a>
        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{c.detail}</p>
        <p className="mt-1 text-xs leading-5 text-[var(--muted)]"><span className="font-semibold text-[var(--text)]">{c.library}</span> · {c.basis}</p>
      </div>)}</div>}
      {text.note && <p className={`${free ? 'mt-3' : ''} rounded-xl bg-[var(--soft)] p-3 text-sm leading-6 text-[var(--muted)]`}>{text.note}</p>}
      {text.modernTranslations.length > 0 && <p className="mt-3 text-sm leading-6 text-[var(--muted)]"><span className="font-semibold text-[var(--text)]">Modern translations (in copyright, buy or borrow):</span> {text.modernTranslations.join('; ')}.</p>}
      {text.related && <p className="mt-3 flex flex-wrap items-center gap-2 text-sm"><span className="font-semibold">In this app:</span>{text.related.map((r) => <Link key={r.path} to={r.path} className="rounded-lg bg-[var(--primary-soft)] px-2.5 py-1 font-semibold text-[var(--primary-strong)] hover:underline">{r.label}</Link>)}</p>}
    </div>
  </AppCard>
}

function BooksTab() {
  const [filter, setFilter] = useState<TextCategory | 'All'>('All')
  const shown = filter === 'All' ? classicalTexts : classicalTexts.filter((t) => t.category === filter)
  const chip = (active: boolean) => `min-h-10 rounded-full border px-4 text-sm font-semibold transition ${active ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--primary)] hover:text-[var(--text)]'}`
  return <div className="space-y-8">
    <AppCard className="p-5 sm:p-6" aria-labelledby="copyright-heading">
      <h2 id="copyright-heading" className="flex items-center gap-2 text-lg font-bold"><Scale className="size-5 text-[var(--primary)]" aria-hidden="true" />How we choose links</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-[var(--muted)]">
        <li>The original Sanskrit works are centuries old and free of copyright. Translations, commentaries and modern editions are new works with their own copyright.</li>
        <li>We link a translation only if it was published in <strong className="text-[var(--text)]">1930 or earlier</strong> and its translator <strong className="text-[var(--text)]">died more than 60 years ago</strong> (the term in India), or the library that holds the scan marks it public domain.</li>
        <li>Links go only to libraries and archives: the Internet Archive (including the Digital Library of India), the Wellcome Collection and BioStor. We never link to uploaded copies of modern translations, even where they are easy to find.</li>
        <li>The summaries on this page are written for this site. No translated text is reproduced here.</li>
        <li>This is our good-faith reading of copyright rules, not legal advice. If a rights holder raises a concern about a link, we will remove it.</li>
      </ul>
    </AppCard>
    <div role="group" aria-label="Filter by subject" className="flex flex-wrap gap-2">
      {(['All', ...categories] as const).map((c) => <button key={c} type="button" aria-pressed={filter === c} className={chip(filter === c)} onClick={() => setFilter(c)}>{c}</button>)}
    </div>
    <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">{shown.map((t) => <TextCard key={t.id} text={t} />)}</div>
  </div>
}

const STATUS: Record<CoverageStatus, { label: string; className: string }> = {
  cited: { label: 'Cited verse', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' },
  general: { label: 'General reading', className: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' },
  calculated: { label: 'Calculation', className: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200' },
}

function CoverageTab() {
  const cited = classicalTexts.filter((t) => t.inApp.used), unused = classicalTexts.filter((t) => !t.inApp.used)
  return <div className="space-y-6">
    <Section id="coverage-readings" title="What each reading is based on" intro={<p>Every reading the app shows, where it appears, and its source. A <strong className="text-[var(--text)]">cited verse</strong> means the reading was written from that verse and links to it; a <strong className="text-[var(--text)]">general reading</strong> is traditional wording with no classical verse behind it.</p>}>
      <ul className="grid gap-3 lg:grid-cols-2">{coverage.map((row) => <li key={row.reading} className="rounded-xl border border-[var(--border)] p-4">
        <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS[row.status].className}`}>{STATUS[row.status].label}</span><span className="text-xs text-[var(--muted)]">{row.where}</span></div>
        <h3 className="mt-2 font-bold">{row.reading}</h3>
        {row.source !== '—' && <p className="mt-1 text-sm">{row.link ? <ExtLink href={row.link}>{row.source}</ExtLink> : <span className="font-semibold">{row.source}</span>}</p>}
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{row.note}</p>
      </li>)}</ul>
    </Section>

    <Section id="coverage-books" title="Which books are used, and why the others are not">
      <div className="grid gap-4 md:grid-cols-2">
        <div><h3 className="flex items-center gap-2 font-bold"><Check className="size-4 text-emerald-600" aria-hidden="true" />Cited in readings ({cited.length})</h3>
          <ul className="mt-2 space-y-2 text-sm leading-6">{cited.map((t) => <li key={t.id}><span className="font-semibold">{t.name}</span> <span className="text-[var(--muted)]">— {t.inApp.detail}</span></li>)}</ul></div>
        <div><h3 className="flex items-center gap-2 font-bold"><Minus className="size-4 text-amber-600" aria-hidden="true" />Not cited ({unused.length})</h3>
          <ul className="mt-2 space-y-2 text-sm leading-6">{unused.map((t) => <li key={t.id}><span className="font-semibold">{t.name}</span> <span className="text-[var(--muted)]">— {t.inApp.detail}</span></li>)}</ul></div>
      </div>
    </Section>

    <Section id="coverage-omitted" title="Parts of the classical texts left out, and why">
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]"><table className="w-full min-w-[640px] text-left text-sm">
        <caption className="sr-only">Topics not used by the app</caption>
        <thead className="bg-[var(--soft)]"><tr><th scope="col" className="px-4 py-3">Topic</th><th scope="col" className="px-4 py-3">Where</th><th scope="col" className="px-4 py-3">Why not</th></tr></thead>
        <tbody className="divide-y divide-[var(--border)]">{omissions.map((o) => <tr key={o.topic} className="align-top"><th scope="row" className="px-4 py-3 font-semibold">{o.topic}</th><td className="px-4 py-3 text-[var(--muted)]">{o.source}</td><td className="px-4 py-3 leading-6">{o.reason}</td></tr>)}</tbody>
      </table></div>
    </Section>

    <Section id="coverage-rules" title="How the readings are written">
      <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6">{writingRules.map((r) => <li key={r}>{r}</li>)}</ul>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Verse numbers follow N. Chidambaram Iyer’s translations: <ExtLink href={BJ_SCAN}>Brihat Jataka (1905)</ExtLink> and <ExtLink href={BS_SCAN}>Brihat Samhita (1884–85)</ExtLink>. Click any citation in a reading to open the page it comes from.</p>
    </Section>
  </div>
}

function CompareTab() {
  return <div className="space-y-6">
    <Section id="compare-books" title="The ten books at a glance">
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]"><table className="w-full min-w-[760px] text-left text-sm">
        <caption className="sr-only">The ten classical books compared</caption>
        <thead className="bg-[var(--soft)]"><tr>{['Book', 'Author', 'Period', 'Subject', 'Free English copy', 'Used in this app'].map((h) => <th key={h} scope="col" className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-[var(--border)]">{classicalTexts.map((t) => <tr key={t.id} className="align-top">
          <th scope="row" className="px-4 py-3 font-semibold">{t.name}<span className="block font-normal text-[var(--primary-strong)]" lang="sa">{t.sanskrit}</span></th>
          <td className="px-4 py-3">{t.author}</td><td className="px-4 py-3 text-[var(--muted)]">{t.period}</td><td className="px-4 py-3">{t.category}</td>
          <td className="px-4 py-3">{t.freeCopies.length ? 'Yes' : 'No'}</td><td className="px-4 py-3">{t.inApp.used ? 'Yes' : 'No'}</td>
        </tr>)}</tbody>
      </table></div>
    </Section>

    <Section id="compare-nakshatra" title="One chapter in two books: the Nakshatras" intro={<p>Varahamihira gives the same 27 Nakshatra descriptions twice: in <ExtLink href={bjPage(164)}>Brihat Jataka ch. 16</ExtLink> and in <ExtLink href={bsCanvas(469)}>Brihat Samhita ch. 101</ExtLink>, whose translator notes the repeat. The verse numbers match. Most descriptions are word for word the same; these are the differences in Iyer’s translations. Several of the extra words in Brihat Samhita are the very “other readings” that the Brihat Jataka translator records in footnotes, which shows how manuscripts of one author can differ. The app’s readings follow Brihat Jataka.</p>}>
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]"><table className="w-full min-w-[640px] text-left text-sm">
        <caption className="sr-only">Differences between Brihat Jataka 16 and Brihat Samhita 101</caption>
        <thead className="bg-[var(--soft)]"><tr><th scope="col" className="px-4 py-3">Nakshatra</th><th scope="col" className="px-4 py-3">Brihat Jataka 16</th><th scope="col" className="px-4 py-3">Brihat Samhita 101</th></tr></thead>
        <tbody className="divide-y divide-[var(--border)]">{nakshatraDifferences.map((d) => <tr key={d.nakshatra} className="align-top"><th scope="row" className="px-4 py-3 font-semibold">{d.nakshatra}</th><td className="px-4 py-3">{d.jataka}</td><td className="px-4 py-3">{d.samhita}</td></tr>)}</tbody>
      </table></div>
    </Section>

    <Section id="compare-dasha" title="Two dasha systems" intro={<p>The app takes its period <em>dates</em> from Vimshottari but the <em>results</em> of the Sun-to-Saturn periods from Brihat Jataka ch. 8, which describes a different way of dividing life into periods. Both include a 120-year scheme.</p>}>
      <CompareTable caption="Brihat Jataka dashas compared with Vimshottari" {...dashaComparison} />
    </Section>

    <Section id="compare-transit" title="Transits: the summary verse and the detailed verses" intro={<p>Brihat Samhita 104.4 lists the houses from the natal Moon where each planet’s transit is good, and every planet is good in the 11th. Verses 5–45 then describe each house in detail. Comparing the two is a useful check.</p>}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <div className="overflow-x-auto rounded-xl border border-[var(--border)]"><table className="w-full text-left text-sm">
          <caption className="sr-only">Favourable transit houses in Brihat Samhita 104.4</caption>
          <thead className="bg-[var(--soft)]"><tr><th scope="col" className="px-4 py-3">Planet</th><th scope="col" className="px-4 py-3">Good in houses (104.4)</th></tr></thead>
          <tbody className="divide-y divide-[var(--border)]">{transitSummary.map((r) => <tr key={r.planet}><th scope="row" className="px-4 py-2.5 font-semibold">{r.planet}</th><td className="px-4 py-2.5">{r.favourable}</td></tr>)}</tbody>
        </table></div>
        <div className="min-w-0 space-y-3"><CompareTable caption="Summary verse checked against the detailed verses" left="Summary verse (104.4)" right="Detailed verses used in this app" rows={transitCheck} />
          <p className="text-sm leading-6 text-[var(--muted)]">{transitTiming}</p></div>
      </div>
    </Section>

    <Section id="compare-astronomy" title="Classical and modern astronomy" intro={<p>Why the app’s positions and Panchang can differ from a traditional almanac.</p>}>
      <CompareTable caption="Surya Siddhanta compared with this app" {...astronomyComparison} />
    </Section>

    <Section id="compare-schools" title="Two schools of Jyotish" intro={<p>Most of the ten books belong to the Parashari approach; the Jaimini Sutras set out a separate system.</p>}>
      <CompareTable caption="Parashari and Jaimini approaches compared" {...schoolComparison} />
    </Section>
  </div>
}

export function ClassicalTextsPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab')
  const tab: TabId = TABS.some((t) => t.id === requested) ? requested as TabId : 'books'
  const freeCount = classicalTexts.filter((t) => t.freeCopies.length > 0).length
  const choose = (id: TabId) => setParams(id === 'books' ? {} : { tab: id }, { replace: true })
  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = TABS.findIndex((t) => t.id === tab)
    const next = event.key === 'ArrowRight' ? index + 1 : event.key === 'ArrowLeft' ? index - 1 : null
    if (next === null) return
    event.preventDefault()
    const id = TABS[(next + TABS.length) % TABS.length].id
    choose(id); document.getElementById(`tab-${id}`)?.focus()
  }

  return <div className="space-y-6">
    <PageHeader eyebrow="Library" title="Classical Texts" description={`Ten foundational works of Jyotish, listed roughly from oldest to newest. ${words[freeCount] ?? freeCount} have an English translation you can read free from a library or archive. See what this app takes from them, and how they compare.`} />
    <div role="tablist" aria-label="Classical texts sections" className="flex gap-1 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1">
      {TABS.map((t) => <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} tabIndex={tab === t.id ? 0 : -1}
        onClick={() => choose(t.id)} onKeyDown={onKey}
        className={`min-h-11 flex-1 whitespace-nowrap rounded-xl px-4 text-sm font-bold transition ${tab === t.id ? 'bg-[var(--primary)] text-white' : 'text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)]'}`}>{t.label}</button>)}
    </div>
    <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
      {tab === 'books' && <BooksTab />}
      {tab === 'coverage' && <CoverageTab />}
      {tab === 'compare' && <CompareTab />}
    </div>
  </div>
}
