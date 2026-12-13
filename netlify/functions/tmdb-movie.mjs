// AI-assisted - see AI-USAGE.md #5
import { mapTmdbMovie } from '../lib/tmdb.mjs'

export default async function movieDetails(request) {
  if (request.method !== 'GET') {
    return Response.json({ error: 'Use GET to load movie details.' }, {
      status: 405,
      headers: { Allow: 'GET' },
    })
  }

  const id = new URL(request.url).pathname.match(/\/([1-9]\d{0,9})\/?$/)?.[1]
  if (!id) return Response.json({ error: 'Invalid movie ID.' }, { status: 400 })

  const token = process.env.TMDB_READ_TOKEN?.trim()
  if (!token) return Response.json({ error: 'Movie details are not configured.' }, { status: 503 })

  const unavailable = 'Movie details are temporarily unavailable.'
  try {
    const response = await fetch(`https://api.themoviedb.org/3/movie/${id}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    })

    if (response.status === 404) return Response.json({ error: 'Movie not found.' }, { status: 404 })
    if (!response.ok) return Response.json({ error: unavailable }, { status: 502 })

    const movie = await response.json()
    if (movie?.id !== Number(id) || !movie.title?.trim()) {
      return Response.json({ error: unavailable }, { status: 502 })
    }

    return Response.json({
      movie: mapTmdbMovie({ ...movie, genre_ids: movie.genres?.map((genre) => genre.id) ?? [] }),
    })
  } catch (error) {
    return Response.json({ error: unavailable }, {
      status: error.name === 'TimeoutError' ? 504 : 502,
    })
  }
}
