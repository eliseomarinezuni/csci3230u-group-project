// AI-assisted - see AI-USAGE.md #1, #2 and #5 (movie metadata, Watched controls and detail links)
import { Link, useLocation } from 'react-router'
import WatchedButton from './WatchedButton.jsx'
import FavouriteButton from './FavouriteButton.jsx'

function formatWatchedDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function MovieCard({ movie }) {
  const location = useLocation()
  const tmdbId = movie.tmdbId ?? movie.id
  const isTv = movie.mediaType === 'tv' //AI-assisted - see AI-USAGE.md #6 (TV shows open /tv/:id)
  const poster = movie.poster && <img src={movie.poster} alt="" />
  const movieInfo = (
    <>
      <span className="movie-card__title">{movie.title}</span>
      <span className="movie-card__genres">{movie.genres.join(' / ')}</span>
      <span className="movie-card__rating">
        {movie.rating == null ? 'Rating unavailable' : `Rating: ${movie.rating.toFixed(1)} / 10`}
      </span>
    </>
  )

  return (
    <div className="movie-card" data-genre={movie.genres.join(' ')}>
      <Link
        to={isTv ? `/tv/${tmdbId}` : `/movies/${tmdbId}`} /* AI-assisted - see AI-USAGE.md #6 */
        state={{ background: location }}
        className="movie-card__toggle"
        aria-haspopup="dialog"
      >
        {movie.watchedOn ? (
          <>
            {poster}
            <span className="watched-body">
              {movieInfo}
              <span className="watched-date">
                Watched on{' '}
                <time dateTime={movie.watchedOn}>{formatWatchedDate(movie.watchedOn)}</time>
              </span>
            </span>
          </>
        ) : (
          <>
            {poster}
            {movieInfo}
          </>
        )}
      </Link>
      {!isTv && ( /* AI-assisted - see AI-USAGE.md #6: Watched is for movies only */
        <div className="movie-card__actions">
          <FavouriteButton movie={movie} />
          <WatchedButton movie={movie} />
        </div>
      )}
    </div>
  )
}
