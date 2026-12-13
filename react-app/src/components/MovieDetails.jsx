// AI-assisted - see AI-USAGE.md #2 and #5 (detail dialog and standalone view)
import { useId, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import WatchedButton from './WatchedButton.jsx'
import FavouriteButton from './FavouriteButton.jsx'
import '../styles/MovieDetails.css'

export default function MovieDetails({ movie, message, onClose }) {
  const dialog = useRef(null)
  const pressedBackdrop = useRef(false)
  const titleId = useId()
  const descriptionId = useId()
  const year = movie?.releaseDate?.slice(0, 4) ?? movie?.releaseYear
  const genres = movie?.genres.join(' / ')
  const isOverlay = Boolean(onClose)
  const Heading = isOverlay ? 'h2' : 'h1'

  useLayoutEffect(() => {
    if (isOverlay && !dialog.current.open) dialog.current.showModal()
  }, [isOverlay])

  const content = (
    <div className={movie?.poster ? 'movie-details__layout movie-details__layout--with-poster' : 'movie-details__layout'}>
      {isOverlay && (
        <form method="dialog" className="movie-details__close-form">
          <button type="submit" className="movie-details__close" aria-label="Close movie details">
            <span aria-hidden="true">×</span>
          </button>
        </form>
      )}
      {movie?.poster && <img className="movie-details__poster" src={movie.poster} alt="" />}
      <div className="movie-details__content">
        <Heading id={titleId} className="movie-details__title">{movie?.title ?? 'Movie details'}</Heading>
        {movie && (year || genres || movie.rating != null) && (
          <ul className="movie-details__metadata">
            {year && <li>{year}</li>}
            {genres && <li>{genres}</li>}
            {movie.rating != null && (
              <li className="movie-details__rating">Rating: {movie.rating.toFixed(1)} / 10</li>
            )}
          </ul>
        )}
        {movie ? (
          <>
            <p id={descriptionId}>{movie.description?.trim() || 'Description unavailable.'}</p>
            {movie.mediaType !== 'tv' && <WatchedButton movie={movie} /> && <FavouriteButton movie={movie} />}{/* AI-assisted - see AI-USAGE.md #6 */}
          </>
        ) : <p id={descriptionId} role="status">{message}</p>}
      </div>
    </div>
  )

  if (!isOverlay) {
    return (
      <main className="page-section">
        <div className="movie-details movie-details--page">{content}</div>
      </main>
    )
  }

  return createPortal(
    <dialog
      ref={dialog}
      className="movie-details"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) {
          event.currentTarget.close()
        }
      }}
    >
      {content}
    </dialog>,
    document.body,
  )
}
