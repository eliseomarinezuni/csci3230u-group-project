// AI-assisted - see AI-USAGE.md #5
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import MovieDetails from '../components/MovieDetails.jsx'
import { withGenreNames } from '../data/searchMovies.js'
import { getTmdbMovie } from '../data/tmdb.js'

export default function MoviePage({ overlay = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const validId = /^[1-9]\d{0,9}$/.test(id)
  const current = result?.id === id ? result : null

  useEffect(() => {
    if (!validId) return

    const controller = new AbortController()
    getTmdbMovie(id, { signal: controller.signal })
      .then((movie) => {
        if (!controller.signal.aborted) setResult({ id, movie: withGenreNames(movie) })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ id, error: error.message })
      })
    return () => controller.abort()
  }, [id, validId])

  return (
    <MovieDetails
      movie={current?.movie}
      message={validId ? current?.error ?? 'Loading movie details…' : 'Invalid movie ID.'}
      onClose={overlay ? () => navigate(-1) : undefined}
    />
  )
}
