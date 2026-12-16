// AI-assisted - see AI-USAGE.md #11
import { useId } from 'react'

export default function DateFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onReset,
  invalid,
  noResults,
}) {
  const id = useId()
  const messageId = `${id}-message`
  const message = invalid
    ? 'The start date must be on or before the end date.'
    : noResults
      ? 'No watched movies fall in this date range.'
      : ''

  return (
    <form className="statistics-date-filter" onSubmit={(event) => event.preventDefault()}>
      <div className="statistics-date-filter__field">
        <label htmlFor={`${id}-start`}>Start date</label>
        <input
          id={`${id}-start`}
          type="date"
          value={startDate}
          onChange={(event) => onStartDateChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={message ? messageId : undefined}
        />
      </div>
      <div className="statistics-date-filter__field">
        <label htmlFor={`${id}-end`}>End date</label>
        <input
          id={`${id}-end`}
          type="date"
          value={endDate}
          onChange={(event) => onEndDateChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={message ? messageId : undefined}
        />
      </div>
      <button type="button" onClick={onReset} disabled={!startDate && !endDate}>
        Reset
      </button>
      {message ? (
        <p
          id={messageId}
          className={invalid ? 'statistics-date-filter__message statistics-date-filter__message--invalid' : 'statistics-date-filter__message'}
          role="alert"
        >
          {message}
        </p>
      ) : null}
    </form>
  )
}
