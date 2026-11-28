import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { coverage, nakshatraDifferences } from '../constants/classicalStudy'
import { classicalTexts } from '../constants/classicalTexts'
import { ClassicalTextsPage } from './ClassicalTextsPage'

const ALLOWED_HOSTS = ['archive.org', 'wellcomecollection.org', 'biostor.org']

function renderPage(path = '/classical-texts') {
  return render(<MemoryRouter initialEntries={[path]}><ClassicalTextsPage /></MemoryRouter>)
}

describe('ClassicalTextsPage', () => {
  it('lists all ten texts with the copyright policy', () => {
    renderPage()
    expect(screen.getAllByRole('heading', { level: 2 }).filter((h) => h.id !== 'copyright-heading')).toHaveLength(10)
    expect(screen.getByRole('heading', { name: 'How we choose links' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Brihat Parashara Hora Shastra' })).toBeInTheDocument()
  })

  it('links only to public-domain copies held by libraries and archives', () => {
    for (const text of classicalTexts) {
      for (const copy of text.freeCopies) {
        const url = new URL(copy.url)
        expect(url.protocol).toBe('https:')
        expect(ALLOWED_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))).toBe(true)
        expect(copy.basis).toMatch(/Published (18\d\d|19[0-2]\d|1930)/)
      }
      if (text.freeCopies.length === 0) expect(text.note).toBeTruthy()
    }
    renderPage()
    for (const link of screen.getAllByRole('link').filter((a) => a.getAttribute('target') === '_blank')) {
      expect(link).toHaveAttribute('rel', 'noreferrer')
    }
  })

  it('filters by subject', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Astronomy' }))
    const names = classicalTexts.filter((t) => t.category === 'Astronomy').map((t) => t.name)
    expect(screen.getAllByRole('heading', { level: 2 }).filter((h) => h.id !== 'copyright-heading').map((h) => h.textContent)).toEqual(names)
    expect(screen.getByRole('button', { name: 'Astronomy' })).toHaveAttribute('aria-pressed', 'true')
    const bphs = classicalTexts.find((t) => t.id === 'bphs')!
    expect(screen.queryByRole('heading', { name: bphs.name })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'All' }))
    const card = screen.getByRole('heading', { name: bphs.name }).closest('div')!
    expect(within(card).getByText('No free copy linked')).toBeInTheDocument()
  })

  it('explains what the app includes and leaves out', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('tab', { name: 'In this app' }))
    expect(screen.getByRole('tab', { name: 'In this app' })).toHaveAttribute('aria-selected', 'true')
    for (const row of coverage) expect(screen.getByRole('heading', { name: row.reading })).toBeInTheDocument()
    expect(screen.getAllByText('Cited verse').length).toBe(coverage.filter((r) => r.status === 'cited').length)
    expect(screen.getByRole('heading', { name: /Cited in readings \(2\)/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Not cited \(8\)/ })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Length of life and early death' })).toBeInTheDocument()
    for (const link of screen.getAllByRole('link').filter((a) => a.getAttribute('target') === '_blank')) {
      expect(new URL(link.getAttribute('href')!).hostname).toMatch(/(^|\.)(archive\.org|wellcomecollection\.org)$/)
    }
  })

  it('opens the comparison tab from the address and supports arrow keys', async () => {
    const user = userEvent.setup()
    renderPage('/classical-texts?tab=compare')
    expect(screen.getByRole('heading', { name: 'One chapter in two books: the Nakshatras' })).toBeInTheDocument()
    expect(screen.getAllByRole('rowheader').some((cell) => cell.textContent === nakshatraDifferences[0].nakshatra)).toBe(true)
    expect(screen.getByRole('table', { name: 'Brihat Jataka dashas compared with Vimshottari' })).toBeInTheDocument()
    screen.getByRole('tab', { name: 'Compare' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Books' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Books' })).toHaveFocus()
  })
})
