// AI-assisted - see AI-USAGE.md #9
import assert from 'node:assert/strict'
import test from 'node:test'
import { getMonthlyViewingActivity } from '../react-app/src/data/statistics.js'

test('monthly activity counts unsorted dates and fills months with zero views', () => {
  assert.deepEqual(getMonthlyViewingActivity([
    { watchedOn: '2026-04-01' },
    { watchedOn: '2026-02-28' },
    { watchedOn: '2026-02-01' },
  ]), [
    { month: '2026-02', count: 2 },
    { month: '2026-03', count: 0 },
    { month: '2026-04', count: 1 },
  ])
})

test('monthly activity orders December before January and keeps years distinct', () => {
  const activity = getMonthlyViewingActivity([
    { watchedOn: '2027-01-01' },
    { watchedOn: '2026-12-31' },
    { watchedOn: '2026-01-01' },
  ])

  assert.equal(activity.length, 13)
  assert.deepEqual(activity[0], { month: '2026-01', count: 1 })
  assert.deepEqual(activity.slice(-2), [
    { month: '2026-12', count: 1 },
    { month: '2027-01', count: 1 },
  ])
})

test('monthly activity skips missing and invalid dates', () => {
  const undatedMovies = [{}, { watchedOn: null }, { watchedOn: '' }, { watchedOn: '2026-02-30' }]

  assert.deepEqual(getMonthlyViewingActivity(undatedMovies), [])
  assert.deepEqual(getMonthlyViewingActivity([...undatedMovies, { watchedOn: '2026-01-01' }]), [
    { month: '2026-01', count: 1 },
  ])
})
