import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import Calendar from './Calendar'

jest.mock('@fullcalendar/react/skeleton.css', () => ({}))
jest.mock('@fullcalendar/react/daygrid', () => ({}))
jest.mock('@fullcalendar/react/interaction', () => ({}))

jest.mock('@fullcalendar/react', () => {
  const React = require('react')

  return React.forwardRef(function MockFullCalendar(props, ref) {
    const [viewDate, setViewDate] = React.useState(() => {
      const now = new Date()
      return new Date(now.getFullYear(), now.getMonth(), 1)
    })

    const updateViewDate = (nextDate) => {
      const normalized = new Date(nextDate.getFullYear(), nextDate.getMonth(), 1)
      setViewDate(normalized)
      if (props.datesSet) {
        props.datesSet({ view: { currentStart: normalized } })
      }
    }

    React.useEffect(() => {
      if (props.datesSet) {
        props.datesSet({ view: { currentStart: viewDate } })
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    React.useImperativeHandle(ref, () => ({
      getApi: () => ({
        prev: () =>
          updateViewDate(
            new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1)
          ),
        next: () =>
          updateViewDate(
            new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1)
          ),
        today: () => {
          const now = new Date()
          updateViewDate(new Date(now.getFullYear(), now.getMonth(), 1))
        },
        gotoDate: (date) => updateViewDate(date),
      }),
    }))

    // 5週分（35日）のカレンダーセルを生成
    const firstDayOfWeek = viewDate.getDay()
    const startDate = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      1 - firstDayOfWeek
    )

    const weeks = Array.from({ length: 5 }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const cellDate = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          startDate.getDate() + w * 7 + d
        )
        const dateStr = `${cellDate.getFullYear()}-${String(
          cellDate.getMonth() + 1
        ).padStart(2, '0')}-${String(cellDate.getDate()).padStart(2, '0')}`
        return { date: cellDate, dateStr }
      })
    )

    return (
      <table>
        <thead>
          <tr>
            {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
              // 2026-12-06 は日曜日（dayIndex = 0）
              const sampleDate = new Date(2026, 11, 6 + dayIndex)
              return (
                <th key={dayIndex}>
                  {props.dayHeaderContent
                    ? props.dayHeaderContent({ date: sampleDate })
                    : dayIndex}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, wIdx) => (
            <tr key={wIdx}>
              {week.map(({ date, dateStr }) => {
                const dayEvents = (props.events || []).filter(
                  (ev) => ev.date === dateStr
                )
                return (
                  <td
                    key={dateStr}
                    data-date={dateStr}
                    onClick={() => props.dateClick?.({ dateStr })}
                  >
                    <a>{date.getDate()}</a>
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="fc-event"
                        onClick={(e) => {
                          e.stopPropagation()
                          props.eventClick?.({ event: ev })
                        }}
                      >
                        {ev.title}
                      </div>
                    ))}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    )
  })
})

describe('Calendar コンポーネント', () => {
  beforeEach(() => {
    jest.useFakeTimers({ advanceTimers: true })
    jest.setSystemTime(new Date('2026-12-10T10:00:00'))
  })

  afterEach(() => {
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  test('初期表示でタイトル・現在の年月・英語曜日・日付が正しく表示される', () => {
    render(<Calendar />)

    expect(
      screen.getByRole('heading', { name: 'カレンダー' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '2026年12月 ▼' })
    ).toBeInTheDocument()

    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    weekdays.forEach((day) => {
      expect(screen.getByText(day)).toBeInTheDocument()
    })

    expect(screen.getByText('15')).toBeInTheDocument()
  })

  test('前月・今日・翌月ボタンで表示月が切り替わる', () => {
    render(<Calendar />)

    fireEvent.click(screen.getByRole('button', { name: '翌月' }))
    expect(
      screen.getByRole('button', { name: '2027年1月 ▼' })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '今日' }))
    expect(
      screen.getByRole('button', { name: '2026年12月 ▼' })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '前月' }))
    expect(
      screen.getByRole('button', { name: '2026年11月 ▼' })
    ).toBeInTheDocument()
  })

  test('年月ボタンから年・月を変更でき、閉じるボタンで閉じられる', () => {
    render(<Calendar />)

    fireEvent.click(screen.getByRole('button', { name: '2026年12月 ▼' }))

    const [yearSelect, monthSelect] = screen.getAllByRole('combobox')
    fireEvent.change(yearSelect, { target: { value: '2027' } })
    fireEvent.change(monthSelect, { target: { value: '1' } })

    expect(
      screen.getByRole('button', { name: '2027年1月 ▼' })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  test('1日より前の日付と28日より後の一桁日付の文字色が薄くなる', () => {
    const { container } = render(<Calendar />)

    const prevMonthCell = container.querySelector('[data-date="2026-11-29"]')
    const nextMonthCell = container.querySelector('[data-date="2027-01-01"]')
    const currentMonthCell = container.querySelector('[data-date="2026-12-15"]')

    expect(prevMonthCell).toHaveStyle({ color: '#cccccc' })
    expect(nextMonthCell).toHaveStyle({ color: '#cccccc' })
    expect(currentMonthCell).not.toHaveStyle({ color: '#cccccc' })
  })

  test('同じ日に複数のコメントを追加でき、空文字やキャンセル時は追加されない', () => {
    const promptSpy = jest
      .spyOn(window, 'prompt')
      .mockReturnValueOnce('歯医者の予約')
      .mockReturnValueOnce('買い物に行く')
      .mockReturnValueOnce('   ')
      .mockReturnValueOnce(null)

    const { container } = render(<Calendar />)
    const targetCell = container.querySelector('[data-date="2026-12-15"]')

    fireEvent.click(targetCell)
    fireEvent.click(targetCell)
    fireEvent.click(targetCell)
    fireEvent.click(targetCell)

    expect(promptSpy).toHaveBeenCalledTimes(4)
    expect(promptSpy).toHaveBeenCalledWith('2026-12-15 の予定を入力してください')
    expect(screen.getByText('歯医者の予約')).toBeInTheDocument()
    expect(screen.getByText('買い物に行く')).toBeInTheDocument()
  })

  test('コメントをクリックすると確認後に削除でき、キャンセル時は残る', () => {
    jest
      .spyOn(window, 'prompt')
      .mockReturnValueOnce('歯医者の予約')
      .mockReturnValueOnce('買い物に行く')
    const confirmSpy = jest
      .spyOn(window, 'confirm')
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true)

    const { container } = render(<Calendar />)
    const targetCell = container.querySelector('[data-date="2026-12-15"]')

    fireEvent.click(targetCell)
    fireEvent.click(targetCell)

    // キャンセル時は削除されない
    fireEvent.click(screen.getByText('歯医者の予約'))
    expect(confirmSpy).toHaveBeenCalledWith('「歯医者の予約」を削除しますか？')
    expect(screen.getByText('歯医者の予約')).toBeInTheDocument()

    // OK時は対象のコメントのみ削除される
    fireEvent.click(screen.getByText('歯医者の予約'))
    expect(screen.queryByText('歯医者の予約')).not.toBeInTheDocument()
    expect(screen.getByText('買い物に行く')).toBeInTheDocument()
  })
})