// AI-assisted - see AI-USAGE.md #8
import { useState } from 'react'
import { Link } from 'react-router'
import MonthlyViewingChart from '../components/MonthlyViewingChart.jsx'
import { useWatchedMovies } from '../components/WatchedMoviesContext.jsx'
import { filterWatchedMoviesByDate, summarizeMovies } from '../data/statistics.js'
import GenreDistributionChart from '../components/GenreDistributionChart.jsx'
import DateFilter from '../components/DateFilter.jsx' // AI-assisted - see AI-USAGE.md #11
import ReleaseDecadesChart from '../components/ReleaseDecadesChart.jsx'
import '../styles/Statistics.css'

const chartSlots = [
  { id: 'genre-distribution', title: 'Genre distribution', Chart: GenreDistributionChart }, 
  { id: 'monthly-viewing', title: 'Monthly viewing activity', Chart: MonthlyViewingChart }, // AI-assisted - see AI-USAGE.md #9
  { id: 'release-decades', title: 'Movies by release decade', Chart: ReleaseDecadesChart }, // AI-assisted - see AI-USAGE.md #11
]

export function StatisticsDashboard({ account, loading, error, watchedMovies, favouriteMovies }) {
  const [startDate, setStartDate] = useState('') // AI-assisted - see AI-USAGE.md #11
  const [endDate, setEndDate] = useState('')
  const { watchedCount, favouriteCount, averageRating, mostWatchedGenre } =
    summarizeMovies(watchedMovies, favouriteMovies)
  const { movies: chartMovies, invalid, noResults } = filterWatchedMoviesByDate(watchedMovies, startDate, endDate)

  return (
    <main className="page-section statistics-page" aria-labelledby="statistics-title">
      <h1 id="statistics-title">Statistics</h1>
      <p className="section-subtitle">A snapshot of your Watched and Favourites lists.</p>

      {loading ? (
        <p role="status">Loading your statistics…</p>
      ) : !account ? (
        <p>{error ? 'Your statistics are temporarily unavailable.' : <><Link to="/login">Log in</Link> to see your statistics.</>}</p>
      ) : (
        <>
          <dl className="statistics-summary">
            <div><dt>Total watched</dt><dd>{watchedCount}</dd></div>
            <div><dt>Total favourites</dt><dd>{favouriteCount}</dd></div>
            <div><dt>Average TMDB rating</dt><dd>{averageRating === null ? 'Unavailable' : `${averageRating.toFixed(1)} / 10`}</dd></div>
            <div><dt>Most watched genre</dt><dd>{mostWatchedGenre ?? 'Unavailable'}</dd></div>
          </dl>

          {watchedCount === 0 ? (
            <p>Your Watched list is empty. <Link to="/recommended">Browse movies</Link> to add your first one.</p>
          ) : (
            <>
              <section className="statistics-panel statistics-filters" aria-labelledby="statistics-filters-title">
                <h2 id="statistics-filters-title">Date range</h2>
                <DateFilter
                  startDate={startDate}
                  endDate={endDate}
                  onStartDateChange={setStartDate}
                  onEndDateChange={setEndDate}
                  onReset={() => {
                    setStartDate('')
                    setEndDate('')
                  }}
                  invalid={invalid}
                  noResults={noResults}
                />
              </section>
              <div className="statistics-charts">
                {chartSlots.map(({ id, title, Chart }) => (
                  <section className="statistics-panel" aria-labelledby={id} key={id}>
                    <h2 id={id}>{title}</h2>
                    {Chart ? <Chart watchedMovies={chartMovies} /> : (
                      <p className="statistics-chart-placeholder">Chart placeholder</p>
                    )}
                  </section>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </main>
  )
}

export default function Statistics() {
  const { account, loading, error, watchedMovies, favouriteMovies } = useWatchedMovies()
  return <StatisticsDashboard {...{ account, loading, error, watchedMovies, favouriteMovies }} />
}
