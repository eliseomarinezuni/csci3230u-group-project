// AI-assisted - see AI-USAGE.md #2 and #5 (Watched cards and sign-in link)
import { Link } from 'react-router'
import MovieCard from '../components/MovieCard.jsx'
import { useWatchedMovies, watchedMovieKey } from '../components/WatchedMoviesContext.jsx'
import '../styles/Watchedstyles.css'

export default function Watched() {
  const { account, watchedMovies, loading } = useWatchedMovies() // AI-assisted - see AI-USAGE.md #3

  return (
    <main className="watched-page">
      <section className="page-section" aria-labelledby="watched-heading">
        <h1 id="watched-heading">Watched Movies</h1>
        <p className="section-subtitle">
          Movies you have already watched.
        </p>

        {loading && <p role="status">Loading your watched movies…</p>}{/* AI-assisted - see AI-USAGE.md #3 */}
        {!loading && !account && <p><Link to="/login">Log in</Link> to see your watched movies.</p>}
        {account && watchedMovies.length === 0 && (
          <p>Use the Watched button on any movie to add it here.</p>
        )}
        <div className="movie-grid">
          {watchedMovies.map((movie) => (
            <MovieCard key={watchedMovieKey(movie)} movie={movie} />
          ))}
        </div>
      </section>
    </main>
  )
}
