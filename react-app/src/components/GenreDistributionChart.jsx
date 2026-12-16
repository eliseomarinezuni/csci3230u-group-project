// AI-assisted - see AI-USAGE.md #10
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getGenreDistribution } from '../data/statistics.js'

export default function GenreDistributionChart({ watchedMovies }) {
  const data = getGenreDistribution(watchedMovies)

  if (data.length === 0) {
    return <p>No genres are available for your Watched list.</p>
  }

  return (
    <div
      role="region"
      aria-label="Genre distribution chart. Scroll to see every genre."
      tabIndex={0}
      className="genre-chart-scroll"
    >
      <div role="img" aria-label="Bar chart of watched movies by genre, sorted from most to fewest">
        <ResponsiveContainer width="100%" height={400}>
            <BarChart data={data} layout="vertical" margin={{ top: 24, right: 16, bottom: 4, left: 8 }}>
            <CartesianGrid horizontal={false} stroke="var(--surface-hover)" />
            <XAxis
              type="number"
              orientation="top"
              allowDecimals={false}
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="genre"
              width={80}
              interval={0}
              tick={{ fill: 'var(--text-color)', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: 'var(--surface-hover)' }}
              formatter={(value) => [value, 'Movies']}
              contentStyle={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--text-muted)', color: 'var(--text-color)' }}
              itemStyle={{ color: 'var(--text-color)' }}
            />
            <Bar dataKey="count" name="Movies" fill="var(--accent-hover)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}