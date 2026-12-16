// AI-assisted - see AI-USAGE.md #11
import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { getReleaseDecades } from '../data/statistics.js'

// Each decade keeps its own colour no matter which other decades are in the list.
const decadeColors = {
  1920: '#6c6c80',
  1930: '#9494a8',
  1940: '#c4c4d2',
  1950: '#338ced',
  1960: '#e76624',
  1970: '#00a888',
  1980: '#d28e05',
  1990: '#e24d8b',
  2000: '#0aac23',
  2010: '#9887ef',
  2020: '#eb6263',
}
const otherDecadeColor = '#e8e8e8'

export default function ReleaseDecadesChart({ watchedMovies }) {
  const data = getReleaseDecades(watchedMovies)
    .map((entry) => ({ ...entry, fill: decadeColors[entry.decade] ?? otherDecadeColor }))

  if (data.length === 0) {
    return <p>No release years are available for your Watched list.</p>
  }

  return (
    <div role="group" aria-label="Donut chart of watched movies by release decade">
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="label"
            innerRadius="55%"
            outerRadius="90%"
            startAngle={90}
            endAngle={-270}
            stroke="var(--surface-color)"
            strokeWidth={data.length > 1 ? 2 : 0}
          />
          <Tooltip
            formatter={(count, label) => [`${count} ${count === 1 ? 'movie' : 'movies'}`, label]}
            contentStyle={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--text-muted)', color: 'var(--text-color)' }}
            itemStyle={{ color: 'var(--text-color)' }}
          />
          <Legend
            iconType="circle"
            iconSize={10}
            wrapperStyle={{ fontSize: 12 }}
            formatter={(label) => <span style={{ color: 'var(--text-color)' }}>{label}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
