// AI-assisted - see AI-USAGE.md #2
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useWatchedMovies, watchedMovieKey } from './WatchedMoviesContext.jsx'

export default function WatchedButton({ movie }) {
  const { watchedMovies, setMovieWatched, loading, pending } = useWatchedMovies() // AI-assisted - see AI-USAGE.md #3
  const [confirmingRemoval, setConfirmingRemoval] = useState(false)
  const confirmation = useRef(null)
  const titleId = useId()
  const key = watchedMovieKey(movie)
  const isWatched = watchedMovies.some((saved) => watchedMovieKey(saved) === key)

  useLayoutEffect(() => {
    if (confirmingRemoval && !confirmation.current.open) {
      confirmation.current.showModal()
    }
  }, [confirmingRemoval])

  function handleClick(event) {
    if (isWatched) {
      event.currentTarget.focus()
      setConfirmingRemoval(true)
    } else {
      setMovieWatched(movie, true)
    }
  }

  function handleConfirmationClose(event) {
    if (event.target !== event.currentTarget) return
    setConfirmingRemoval(false)
    if (event.currentTarget.returnValue === 'remove') {
      setMovieWatched(movie, false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="watched-toggle"
        aria-label={`Watched: ${movie.title}`}
        aria-pressed={isWatched}
        aria-haspopup={isWatched ? 'dialog' : undefined}
        title={isWatched ? 'Remove from Watched' : 'Mark as watched'}
        disabled={loading || pending} /* AI-assisted - see AI-USAGE.md #3 */
        onClick={handleClick}
      >
        <span className="watched-toggle__icon" aria-hidden="true">{isWatched ? '✓' : '+'}</span>
        Watched
      </button>
      {confirmingRemoval && createPortal(
        <dialog
          ref={confirmation}
          className="watched-confirmation"
          aria-labelledby={titleId}
          onClose={handleConfirmationClose}
        >
          <h2 id={titleId}>Remove “{movie.title}” from Watched?</h2>
          <form method="dialog" className="watched-confirmation__actions">
            <button value="keep">Keep movie</button>
            <button value="remove" className="watched-confirmation__remove">Remove</button>
          </form>
        </dialog>,
        document.body,
      )}
    </>
  )
}
