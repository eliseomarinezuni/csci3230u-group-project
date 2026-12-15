// AI-assisted - see AI-USAGE.md #9
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getMonthlyViewingActivity } from '../data/statistics.js'

const axisMonth = new Intl.DateTimeFormat('en-CA', { month: 'short', year: '2-digit', timeZone: 'UTC' })
const tooltipMonth = new Intl.DateTimeFormat('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function MonthlyViewingChart({ watchedMovies }) {
  const activity = getMonthlyViewingActivity(watchedMovies)

  if (activity.length === 0) {
    return <p>No watch dates are available for your Watched list.</p>
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={activity} margin={{ top: 12, right: 12, bottom: 4 }}>
        <CartesianGrid vertical={false} stroke="var(--surface-hover)" />
        <XAxis
          dataKey="month"
          tickFormatter={(month) => axisMonth.format(new Date(`${month}-01`))}
          tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
          tickMargin={8}
          minTickGap={12}
          interval="preserveStartEnd"
        />
        <YAxis allowDecimals={false} width={36} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
        <Tooltip
          labelFormatter={(month) => tooltipMonth.format(new Date(`${month}-01`))}
          contentStyle={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--text-muted)', color: 'var(--text-color)' }}
          itemStyle={{ color: 'var(--text-color)' }}
        />
        <Line dataKey="count" name="Movies watched" stroke="var(--accent-hover)" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
