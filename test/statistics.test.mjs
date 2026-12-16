// AI-assisted - see AI-USAGE.md #8
import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { createServer } from 'vite'
import { summarizeMovies } from '../react-app/src/data/statistics.js'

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
  for (const label of ['Date-range filter placeholder', 'Genre distribution',
    'Monthly viewing activity', 'Movies by release decade', '8.5 / 10']) {
    assert.ok(populated.includes(label), label)
  }

  // AI-assisted - see AI-USAGE.md #9
  assert.match(populated, /No watch dates are available/)
  const dated = render({ account: {}, watchedMovies: [{ watchedOn: '2026-12-01' }] })
  assert.match(dated, /recharts-responsive-container/)

  // AI-assisted - see AI-USAGE.md #11
  assert.match(populated, /No release years are available/)
  const released = render({ account: {}, watchedMovies: [{ releaseYear: 1994 }] })
  assert.match(released, /Donut chart of watched movies by release decade/)
})
