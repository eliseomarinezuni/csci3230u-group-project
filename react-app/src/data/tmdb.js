// AI-assisted - see AI-USAGE.md #1 (TMDB search request)
// AI-assisted - see AI-USAGE.md #7: accepts filters, and an empty title when filters are set
// Returns { movies, director } - director is the matched person when filtering by director.
export async function searchTmdbMovies(query, { signal, filters = {} } = {}) {
  const params = new URLSearchParams()
  if (query.trim()) params.set('q', query.trim())
  for (const [name, value] of Object.entries(filters)) {
    if (String(value ?? '').trim()) params.set(name, String(value).trim())
  }
  if (!params.size) return { movies: [] }

  const response = await fetch(`/api/movies/search?${params}`, { signal })

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Movie search requires Netlify Dev or a Netlify deployment.')
  }

  const { movies, director, error } = await response.json() // AI-assisted - see AI-USAGE.md #7
  if (!response.ok) throw new Error(error || 'Movie search is temporarily unavailable.')

  return { movies, director } // AI-assisted - see AI-USAGE.md #7
}

// AI-assisted - see AI-USAGE.md #5
export async function getTmdbMovie(id, { signal } = {}) {
  const response = await fetch(`/api/movies/${encodeURIComponent(id)}`, { signal })
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Movie details require Netlify Dev or a Netlify deployment.')
  }

  const { movie, error } = await response.json()
  if (!response.ok) throw new Error(error || 'Movie details are temporarily unavailable.')
  return movie
}
