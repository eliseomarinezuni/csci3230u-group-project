// AI-assisted - see AI-USAGE.md #5
import assert from 'node:assert/strict'
import test from 'node:test'
import movieDetails from '../netlify/functions/tmdb-movie.mjs'

function useTestToken(t, value) {
  const original = process.env.TMDB_READ_TOKEN
  if (value) process.env.TMDB_READ_TOKEN = value
  else delete process.env.TMDB_READ_TOKEN
  t.after(() => {
    if (original === undefined) delete process.env.TMDB_READ_TOKEN
    else process.env.TMDB_READ_TOKEN = original
  })
}

test('movie details fetch a TMDB movie by ID and return the shared movie shape', async (t) => {
  useTestToken(t, 'test-token')
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.themoviedb.org/3/movie/550')
    assert.equal(options.headers.Authorization, 'Bearer test-token')
    return Response.json({
      id: 550,
      title: 'Fight Club',
      overview: 'A test description.',
      release_date: '1999-10-15',
      poster_path: '/poster.jpg',
      vote_count: 1,
      vote_average: 8.4,
      genres: [{ id: 18, name: 'Drama' }],
    })
  })

  for (const path of ['/api/movies/550', '/.netlify/functions/tmdb-movie/550']) {
    const response = await movieDetails(new Request(`https://notflix.example${path}`))
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), {
      movie: {
        id: 550,
        title: 'Fight Club',
        description: 'A test description.',
        releaseDate: '1999-10-15',
        poster: 'https://image.tmdb.org/t/p/w342/poster.jpg',
        rating: 8.4,
        genreIds: [18],
      },
    })
  }
})

test('movie details reject unsupported methods, invalid IDs, and missing configuration', async (t) => {
  useTestToken(t)
  const fetchMock = t.mock.method(globalThis, 'fetch', () => {
    throw new Error('Unexpected upstream request.')
  })
  const url = 'https://notflix.example/api/movies/'
  assert.equal((await movieDetails(new Request(url + '550', { method: 'POST' }))).status, 405)
  assert.equal((await movieDetails(new Request(url + 'abc'))).status, 400)
  assert.equal((await movieDetails(new Request(url + '550'))).status, 503)
  assert.equal(fetchMock.mock.callCount(), 0)
})

test('movie details return controlled errors for missing movies and upstream failures', async (t) => {
  useTestToken(t, 'test-token')
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 }))
  const request = new Request('https://notflix.example/api/movies/550')
  let response = await movieDetails(request)
  assert.equal(response.status, 404)
  assert.deepEqual(await response.json(), { error: 'Movie not found.' })

  globalThis.fetch.mock.mockImplementation(async () => new Response('test-token', { status: 401 }))
  response = await movieDetails(request)
  assert.equal(response.status, 502)
  assert.deepEqual(await response.json(), { error: 'Movie details are temporarily unavailable.' })
})
