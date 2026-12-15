// AI-assisted - see AI-USAGE.md #2 and #5 (Watched provider and routing)
import { useEffect } from 'react'
import { matchPath, Navigate, Route, Routes, useLocation } from 'react-router'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import { WatchedMoviesProvider } from './components/WatchedMoviesContext.jsx'
import Home from './pages/Home.jsx'
import Recommended from './pages/Recommended.jsx'
import Watched from './pages/Watched.jsx'
import Genre from './pages/Genre.jsx'
import Search from './pages/Search.jsx'
import Account from './pages/Account.jsx' // AI-assisted - see AI-USAGE.md #3
import MoviePage from './pages/MoviePage.jsx'
import Favourites from './pages/Favourites.jsx'
import Statistics from './pages/Statistics.jsx'
import NotFound from './pages/NotFound.jsx'
import TvPage from './pages/TvPage.jsx' // AI-assisted - see AI-USAGE.md #6
import { getSearchFilters, getSearchQuery } from './data/searchMovies.js' // AI-assisted - see AI-USAGE.md #7

const pageTitles = {
  home: 'Notflix - Home',
  recommended: 'Notflix - Recommended',
  watched: 'Notflix - Watched',
  favourites: 'Notflix - Favourites',
  statistics: 'Notflix - Statistics',
  genre: 'Notflix - Genre',
  search: 'Notflix - Search',
  login: 'Notflix - Log In', // AI-assisted - see AI-USAGE.md #3
  signup: 'Notflix - Sign Up',
  movie: 'Notflix - Movie Details',
}

export default function App() {
  const location = useLocation()
  const isMovieRoute = Boolean( // AI-assisted - see AI-USAGE.md #6 (TV details open as a pop-up too)
    matchPath('/movies/:id', location.pathname) || matchPath('/tv/:id', location.pathname),
  )
  const background = isMovieRoute ? location.state?.background : null
  const pageLocation = background ?? location
  const section = pageLocation.pathname.split('/')[1]
  const page = Object.hasOwn(pageTitles, section) ? section : 'home'
  const searchQuery = page === 'search' ? getSearchQuery(pageLocation.search) : ''
  const searchFilters = page === 'search' ? getSearchFilters(pageLocation.search) : undefined // AI-assisted - see AI-USAGE.md #7

  useEffect(() => {
    document.title = isMovieRoute ? pageTitles.movie : pageTitles[page]
  }, [isMovieRoute, page])

  if (location.pathname === '/' && /^#\/(?:recommended|watched|genre|search|login|signup)?(?:\?|$)/.test(location.hash)) {
    return <Navigate to={location.hash.slice(1)} replace />
  }

  return (
    <WatchedMoviesProvider>
      <Header page={isMovieRoute && !background ? 'movie' : page} searchQuery={searchQuery} searchFilters={searchFilters} />{/* AI-assisted - see AI-USAGE.md #7 */}

      <Routes location={pageLocation}>
        <Route path="*" element={<NotFound />} />
        <Route path="/" element={<Home />} />
        <Route path="/recommended" element={<Recommended />} />
        <Route path="/watched" element={<Watched />} />
        <Route path="/favourites" element={<Favourites />} />//AI ASSISTED
        {/* AI-assisted - see AI-USAGE.md #8 */}
        <Route path="/statistics" element={<Statistics />} />
        {/* AI-assisted - see AI-USAGE.md #6: /genre opens all movies */}
        <Route path="/genre" element={<Navigate to="/genre/movie/all" replace />} />
        <Route path="/genre/:mediaType/:genreSlug" element={<Genre />} />

        <Route path="/search" element={<Search query={searchQuery} search={pageLocation.search} />} />{/* AI-assisted - see AI-USAGE.md #7 */}
        {/* AI-assisted - see AI-USAGE.md #3 */}
        <Route path="/login" element={<Account key="login" mode="login" />} />
        <Route path="/signup" element={<Account key="signup" mode="signup" />} />
        <Route path="/movies/:id" element={<MoviePage />} />
        <Route path="/tv/:id" element={<TvPage />} />{/* AI-assisted - see AI-USAGE.md #6 */}
        <Route path="*" element={<Home />} />
      </Routes>
      {background && (
        <Routes>
          <Route path="/movies/:id" element={<MoviePage overlay />} />
          <Route path="/tv/:id" element={<TvPage overlay />} />{/* AI-assisted - see AI-USAGE.md #6 */}
        </Routes>
      )}

      <Footer />
    </WatchedMoviesProvider>
  )
}
