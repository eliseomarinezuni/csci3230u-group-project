// AI-assisted - see AI-USAGE.md #11
import assert from 'node:assert/strict'
import test from 'node:test'
import { getReleaseDecades } from '../react-app/src/data/statistics.js'

test('release decades split on the first and last day of a decade', () => {
  assert.deepEqual(getReleaseDecades([
    { releaseDate: '2000-01-01' },
    { releaseDate: '1994-09-23' },
    { releaseDate: '1989-12-31' },
    { releaseDate: '1999-12-31' },
    { releaseDate: '1990-01-01' },
  ]), [
    { decade: 1980, label: '1980s', count: 1 },
    { decade: 1990, label: '1990s', count: 3 },
    { decade: 2000, label: '2000s', count: 1 },
  ])
})

test('release decades use releaseYear when releaseDate is missing or invalid', () => {
  assert.deepEqual(getReleaseDecades([
    { releaseYear: 2010 },
    { releaseDate: null, releaseYear: 2019 },
    { releaseDate: '', releaseYear: 2020 },
    { releaseDate: 'unknown', releaseYear: 2009 },
  ]), [
    { decade: 2000, label: '2000s', count: 1 },
    { decade: 2010, label: '2010s', count: 2 },
    { decade: 2020, label: '2020s', count: 1 },
  ])
})

test('release decades prefer releaseDate over releaseYear', () => {
  assert.deepEqual(getReleaseDecades([{ releaseDate: '1999-12-31', releaseYear: 2000 }]), [
    { decade: 1990, label: '1990s', count: 1 },
  ])
})

test('release decades skip movies with no usable release year', () => {
  const undatedMovies = [{}, { releaseDate: null, releaseYear: null }, { releaseYear: '1994' }, { releaseYear: NaN }]

  assert.deepEqual(getReleaseDecades(undatedMovies), [])
  assert.deepEqual(getReleaseDecades(undefined), [])
  assert.deepEqual(getReleaseDecades([...undatedMovies, { releaseYear: 1994 }]), [
    { decade: 1990, label: '1990s', count: 1 },
  ])
})
