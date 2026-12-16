// AI-assisted - see AI-USAGE.md #10
import assert from 'node:assert/strict'
import test from 'node:test'
import { getGenreDistribution } from '../react-app/src/data/statistics.js'

test('genre distribution counts each movie once per genre and sorts by count', () => {
  assert.deepEqual(getGenreDistribution([
    { genres: ['Drama', 'Comedy'] },
    { genres: ['Drama'] },
    { genres: ['Action', 'Drama'] },
    { genres: ['Comedy'] },
  ]), [
    { genre: 'Drama', count: 3 },
    { genre: 'Comedy', count: 2 },
    { genre: 'Action', count: 1 },
  ])
})

test('genre distribution ignores duplicate genres within one movie', () => {
  assert.deepEqual(getGenreDistribution([
    { genres: ['Horror', 'Horror', ' Horror '] },
  ]), [{ genre: 'Horror', count: 1 }])
})

test('genre distribution skips missing, empty, and invalid genres', () => {
  assert.deepEqual(getGenreDistribution([
    {},
    { genres: null },
    { genres: [] },
    { genres: ['', '   ', null, 42] },
    { genres: ['Sci-Fi'] },
  ]), [{ genre: 'Sci-Fi', count: 1 }])
  assert.deepEqual(getGenreDistribution(undefined), [])
})

test('genre distribution breaks ties alphabetically', () => {
  assert.deepEqual(getGenreDistribution([
    { genres: ['Western'] },
    { genres: ['Action'] },
  ]), [
    { genre: 'Action', count: 1 },
    { genre: 'Western', count: 1 },
  ])
})