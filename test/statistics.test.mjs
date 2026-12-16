// AI-assisted - see AI-USAGE.md #8
import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { createServer } from 'vite'
import { filterWatchedMoviesByDate, summarizeMovies } from '../react-app/src/data/statistics.js'

test('summary excludes missing ratings and breaks genre ties alphabetically', () => {
  const watched = [
    { rating: 7.2, genres: ['Drama', 'Drama'] },
    { rating: null, genres: ['Action'] },
    { rating: 8.8, genres: ['Action', 'Drama'] },
    { genres: [] },
  ]
  assert.deepEqual(summarizeMovies(watched, [{}]), {
    watchedCount: 4,
    favouriteCount: 1,
    averageRating: 8,
    mostWatchedGenre: 'Action',
  })
  assert.deepEqual(summarizeMovies([], []), {
    watchedCount: 0,
    favouriteCount: 0,
    averageRating: null,
    mostWatchedGenre: null,
  })
  assert.equal(summarizeMovies([{ rating: null }, {}], []).averageRating, null)
})

// AI-assisted - see AI-USAGE.md #11
test('date filter includes both selected dates and reports invalid or empty ranges', () => {
  const watched = [
    { id: 'start', watchedOn: '2026-03-01' },
    { id: 'middle', watchedOn: '2026-03-15' },
    { id: 'end', watchedOn: '2026-03-31' },
    { id: 'after', watchedOn: '2026-04-01' },
    { id: 'undated' },
    { id: 'invalid', watchedOn: '2026-02-30' },
  ]

  assert.deepEqual(
    filterWatchedMoviesByDate(watched, '2026-03-01', '2026-03-31').movies.map((movie) => movie.id),
    ['start', 'middle', 'end'],
  )
  assert.equal(filterWatchedMoviesByDate(watched, '2026-03-01', '2026-03-31').noResults, false)

  assert.deepEqual(
    filterWatchedMoviesByDate(watched, '2026-03-15', '').movies.map((movie) => movie.id),
    ['middle', 'end', 'after'],
  )
  assert.deepEqual(
    filterWatchedMoviesByDate(watched, '', '2026-03-01').movies.map((movie) => movie.id),
    ['start'],
  )

  const sameDay = filterWatchedMoviesByDate(watched, '2026-03-15', '2026-03-15')
  assert.deepEqual(sameDay.movies.map((movie) => movie.id), ['middle'])

  const empty = filterWatchedMoviesByDate(watched, '2025-01-01', '2025-01-31')
  assert.deepEqual(empty.movies, [])
  assert.equal(empty.noResults, true)
  assert.equal(empty.invalid, false)

  const invalid = filterWatchedMoviesByDate(watched, '2026-04-02', '2026-04-01')
  assert.equal(invalid.invalid, true)
  assert.equal(invalid.noResults, false)
  assert.equal(invalid.movies, watched)

  const cleared = filterWatchedMoviesByDate(watched, '', '')
  assert.equal(cleared.movies, watched)
  assert.equal(cleared.invalid, false)
  assert.equal(cleared.noResults, false)
})

test('statistics renders loading, guest, empty, and populated dashboard states', async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  t.after(() => vite.close())
  const { StatisticsDashboard } = await vite.ssrLoadModule('/src/pages/Statistics.jsx')
  function render(props) {
    return renderToStaticMarkup(createElement(MemoryRouter, null,
      createElement(StatisticsDashboard, { watchedMovies: [], favouriteMovies: [], ...props })))
  }

  assert.match(render({ loading: true }), /role="status">Loading your statistics/)
  assert.match(render({}), /href="\/login"/)
  assert.match(render({ error: 'Network failure' }), /temporarily unavailable/)
  const empty = render({ account: {} })
  assert.match(empty, /Your Watched list is empty/)
  assert.match(empty, /Total favourites<\/dt><dd>0/)
  const populated = render({
    account: {},
    watchedMovies: [{ rating: 8.5, genres: ['Drama'] }],
    favouriteMovies: [{}],
  })
  for (const label of ['Start date', 'End date', 'Reset', 'Genre distribution',
    'Monthly viewing activity', 'Movies by release decade', '8.5 / 10']) {
    assert.ok(populated.includes(label), label)
  }

  // AI-assisted - see AI-USAGE.md #9
  assert.match(populated, /No watch dates are available/)
  const dated = render({ account: {}, watchedMovies: [{ watchedOn: '2026-12-01' }] })
  assert.match(dated, /recharts-responsive-container/)

  // AI-assisted - see AI-USAGE.md #11
  const { default: DateFilter } = await vite.ssrLoadModule('/src/components/DateFilter.jsx')
  function renderFilter(props) {
    return renderToStaticMarkup(createElement(DateFilter, {
      startDate: '',
      endDate: '',
      onStartDateChange() {},
      onEndDateChange() {},
      onReset() {},
      invalid: false,
      noResults: false,
      ...props,
    }))
  }
  assert.match(renderFilter({ startDate: '2026-05-10', endDate: '2026-05-01', invalid: true }), /start date must be on or before the end date/i)
  assert.match(renderFilter({ startDate: '2026-01-01', endDate: '2026-01-31', noResults: true }), /No watched movies fall in this date range/)
  assert.match(populated, /No release years are available/)
  const released = render({ account: {}, watchedMovies: [{ releaseYear: 1994 }] })
  assert.match(released, /Donut chart of watched movies by release decade/)
})
