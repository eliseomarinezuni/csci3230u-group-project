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
