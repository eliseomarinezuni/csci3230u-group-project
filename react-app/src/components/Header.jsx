// AI-assisted - see AI-USAGE.md #5 (navigation links)
import { Link } from 'react-router'
import SearchBar from './SearchBar.jsx'
import { useWatchedMovies } from './WatchedMoviesContext.jsx' // AI-assisted - see AI-USAGE.md #3

export default function Header({ page, searchQuery, searchFilters }) { // AI-assisted - see AI-USAGE.md #7
  const { account, loading, pending, error, submit } = useWatchedMovies() // AI-assisted - see AI-USAGE.md #3
  const onAccountPage = page === 'login' || page === 'signup'
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="logo" aria-label="Notflix Home">
          NOTFLIX
        </Link>

        <nav aria-label="Main navigation">
          <ul className="nav-list">
            <li>
              <Link
                to="/"
                className={`nav-link${page === 'home' ? ' active' : ''}`}
                aria-current={page === 'home' ? 'page' : undefined}
              >
                Home
              </Link>
            </li>

            <li>
              <Link
                to="/recommended"
                className={`nav-link${page === 'recommended' ? ' active' : ''}`}
                aria-current={page === 'recommended' ? 'page' : undefined}
              >
                Recommended
              </Link>
            </li>

            <li>
              <Link
                to="/watched"
                className={`nav-link${page === 'watched' ? ' active' : ''}`}
                aria-current={page === 'watched' ? 'page' : undefined}
              >
                Watched
              </Link>
            </li>

            <li>
              <Link /* //AI ASSISTED */
                to="/favourites" /* //AI ASSISTED */
                className={`nav-link${page === 'favourites' ? ' active' : ''}`}
                aria-current={page === 'favourites' ? 'page' : undefined}
              >
                Favourites
              </Link>{/* //AI ASSISTED */}
            </li>

            {/* AI-assisted - see AI-USAGE.md #8 */}
            <li>
              <Link
                to="/statistics"
                className={`nav-link${page === 'statistics' ? ' active' : ''}`}
                aria-current={page === 'statistics' ? 'page' : undefined}
              >
                Statistics
              </Link>
            </li>

            <li>
              <Link to="/genre"
              className={`nav-link${page === 'genre' ? ' active' : ''}`}
              aria-current={page === 'genre' ? 'page' : undefined}
              >
                Genre
              </Link>
            </li>
          </ul>
        </nav>

        {/* AI-assisted - see AI-USAGE.md #7: on the Search page, a new title keeps the chosen filters */}
        <SearchBar key={searchQuery} initialQuery={searchQuery} filters={searchFilters} />
        {/* AI-assisted - see AI-USAGE.md #3 */}
        {account ? (
          <div className="account-nav">
            <span>{account.username}</span>
            <button type="button" className="watched-toggle" disabled={pending} onClick={() => submit('logout')}>
              Log Out
            </button>
          </div>
        ) : !loading && (
          <div className="account-nav">
            <Link className="nav-link" to="/login" aria-current={page === 'login' ? 'page' : undefined}>Log In</Link>
            <Link className="nav-link" to="/signup" aria-current={page === 'signup' ? 'page' : undefined}>Sign Up</Link>
          </div>
        )}
      </div>
      {error && !onAccountPage && <p className="account-error" role="alert">{error}</p>}
    </header>
  )
}
