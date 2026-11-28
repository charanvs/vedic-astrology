import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as api from '../../services/api'
import type { KundliReadings, ReadingLanguage } from '../../types/api'
import { ClassicalReadings } from './ClassicalReadings'

const labels = { interpretation: 'Traditional Interpretation', planets_in_houses: 'Planets in the Houses', classical_source: 'Source', general_reading: 'General traditional reading; no classical verse is cited.', classical_reading_note: 'Readings follow Brihat Jataka.', interpretation_intro: 'Intro.', interpretation_disclaimer: 'Matters of belief.' }
const source = (label: string, page: number) => ({ text_id: 'brihat-jataka', label, url: `https://archive.org/details/brihatjataka00varaiala/page/${page}/mode/1up`, refs: [] })
function readings(language: ReadingLanguage): KundliReadings {
  const prefix = language === 'hi' ? 'बृहज्जातक' : 'Brihat Jataka'
  return { language, labels: language === 'hi' ? { ...labels, classical_source: 'स्रोत' } : labels,
    items: [
      { label_key: 'lagna', label: 'Lagna', title: 'Mesha (Aries) Lagna', text: 'General text.', period: null, source: null },
      { label_key: 'moon_rashi', label: 'Moon Rashi', title: 'Moon in Mesha (Aries)', text: 'Moon text.', period: null, source: source(`${prefix} 17.1`, 168) },
    ],
    house_readings: [
      { planet: 'sun', house: 10, title: 'Sun in the 10th house', text: 'Comfort and power.', source: source(`${prefix} 20.3`, 190) },
      { planet: 'rahu', house: 4, title: 'Rahu in the 4th house', text: 'Rahu text.', source: null },
    ] }
}

describe('ClassicalReadings', () => {
  afterEach(() => { vi.restoreAllMocks(); localStorage.clear() })

  it('shows each reading with its Brihat Jataka source or a general-reading note', async () => {
    vi.spyOn(api, 'getKundliReadings').mockImplementation(async (_id, language) => readings(language))
    render(<ClassicalReadings profileId={5} />)
    expect(await screen.findByRole('heading', { name: 'Moon in Mesha (Aries)' })).toBeInTheDocument()
    const verse = screen.getByRole('link', { name: /Brihat Jataka 17\.1/ })
    expect(verse).toHaveAttribute('href', 'https://archive.org/details/brihatjataka00varaiala/page/168/mode/1up')
    expect(verse).toHaveAttribute('rel', 'noreferrer')
    const rahu = screen.getByText('Rahu in the 4th house').closest('li')!
    expect(within(rahu).getByText(/no classical verse is cited/)).toBeInTheDocument()
    expect(api.getKundliReadings).toHaveBeenCalledWith(5, 'en')
  })

  it('switches language and remembers the choice', async () => {
    vi.spyOn(api, 'getKundliReadings').mockImplementation(async (_id, language) => readings(language))
    const user = userEvent.setup()
    render(<ClassicalReadings profileId={5} />)
    await screen.findByRole('heading', { name: 'Moon in Mesha (Aries)' })
    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(await screen.findByRole('link', { name: /बृहज्जातक 17\.1/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'हिन्दी' })).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('vedic-reading-language')).toBe('hi')
  })

  it('reports a loading failure', async () => {
    vi.spyOn(api, 'getKundliReadings').mockRejectedValue(new Error('offline'))
    render(<ClassicalReadings profileId={5} />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Traditional readings could not be loaded')
  })
})
