// AI-assisted - see AI-USAGE.md #8
export function summarizeMovies(watchedMovies, favouriteMovies) {
  let ratingTotal = 0
  let ratedMovies = 0
  const genreCounts = new Map()

  for (const movie of watchedMovies) {
    if (Number.isFinite(movie.rating) && movie.rating >= 0 && movie.rating <= 10) {
      ratingTotal += movie.rating
      ratedMovies++
    }

    for (const genre of new Set(movie.genres ?? [])) {
      genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1)
    }
  }

  let mostWatchedGenre = null
  let highestCount = 0
  for (const [genre, count] of genreCounts) {
    if (count > highestCount || (count === highestCount && genre.localeCompare(mostWatchedGenre, 'en') < 0)) {
      mostWatchedGenre = genre
      highestCount = count
    }
  }

  return {
    watchedCount: watchedMovies.length,
    favouriteCount: favouriteMovies.length,
    averageRating: ratedMovies ? ratingTotal / ratedMovies : null,
    mostWatchedGenre,
  }
}

// AI-assisted - see AI-USAGE.md #11
function isWatchedOnDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function filterWatchedMoviesByDate(watchedMovies, startDate = '', endDate = '') {
  const start = startDate || ''
  const end = endDate || ''
  const invalid = Boolean(start && end && start > end)

  if (invalid || (!start && !end)) {
    return { movies: watchedMovies, invalid, noResults: false }
  }

  const movies = watchedMovies.filter((movie) => {
    const watchedOn = movie?.watchedOn
    if (!isWatchedOnDate(watchedOn)) return false
    if (start && watchedOn < start) return false
    if (end && watchedOn > end) return false
    return true
  })

  return { movies, invalid: false, noResults: movies.length === 0 }
}

// AI-assisted - see AI-USAGE.md #9
export function getMonthlyViewingActivity(watchedMovies) {
  const countsByMonth = new Map()

  for (const { watchedOn } of watchedMovies) {
    if (typeof watchedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(watchedOn)) continue

    const date = new Date(watchedOn)
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== watchedOn) continue

    const month = watchedOn.slice(0, 7)
    countsByMonth.set(month, (countsByMonth.get(month) ?? 0) + 1)
  }

  if (countsByMonth.size === 0) return []

  const months = [...countsByMonth.keys()].sort()
  const firstMonth = new Date(`${months[0]}-01`)
  const lastMonth = new Date(`${months.at(-1)}-01`)
  const activity = []

  for (const date = firstMonth; date <= lastMonth; date.setUTCMonth(date.getUTCMonth() + 1)) {
    const month = date.toISOString().slice(0, 7)
    activity.push({ month, count: countsByMonth.get(month) ?? 0 })
  }

  return activity
}

// AI-assisted - see AI-USAGE.md #10
export function getGenreDistribution(watchedMovies) {
  const countsByGenre = new Map()

  for (const movie of watchedMovies ?? []) {
    const genres = Array.isArray(movie?.genres) ? movie.genres : []
    const names = genres
      .filter((genre) => typeof genre === 'string')
      .map((genre) => genre.trim())
      .filter((genre) => genre !== '')

    for (const genre of new Set(names)) { //if movie has same genre
      countsByGenre.set(genre, (countsByGenre.get(genre) ?? 0) + 1)
    }
  }

  return [...countsByGenre]
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre, 'en'))
}

// AI-assisted - see AI-USAGE.md #11
function getReleaseYear(movie) {
  // Read the year from the text: a Date would shift January 1 into the previous year in our time zone.
  if (/^\d{4}-\d{2}-\d{2}$/.test(movie?.releaseDate ?? '')) return Number(movie.releaseDate.slice(0, 4))
  return Number.isInteger(movie?.releaseYear) ? movie.releaseYear : null
}

export function getReleaseDecades(watchedMovies) {
  const countsByDecade = new Map()

  for (const movie of watchedMovies ?? []) {
    const year = getReleaseYear(movie)
    if (year === null) continue

    const decade = Math.floor(year / 10) * 10
    countsByDecade.set(decade, (countsByDecade.get(decade) ?? 0) + 1)
  }

  return [...countsByDecade]
    .sort(([a], [b]) => a - b)
    .map(([decade, count]) => ({ decade, label: `${decade}s`, count }))
}
