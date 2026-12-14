
import { render, screen, fireEvent } from '@testing-library/react'
import Calendar from '../app/root'

// FullCalendarをモック化
jest.mock('@fullcalendar/react', () => {
  const React = require('react')

  return function MockFullCalendar(props) {
    return (
      <div data-testid="fullcalendar">
        <button
          onClick={() =>
            props.dateClick({ dateStr: '2026-12-15' })
          }
        >
          予定追加テスト
        </button>

        <button
          onClick={() =>
            props.eventClick({
              event: {
                id: props.events[0]?.id,
                title: props.events[0]?.title,
              },
            })
          }
        >
          予定削除テスト
        </button>

        <button
          onClick={() =>
            props.datesSet({
              view: {
                currentStart: new Date(2026, 11, 1),
              },
            })
          }
        >
          年月変更テスト
        </button>

        <div data-testid="event-count">
          {props.events.length}
        </div>
      </div>
    )
  }
})

jest.mock('@fullcalendar/react/daygrid', () => ({}))
jest.mock('@fullcalendar/react/interaction', () => ({}))

// window.prompt / confirmをモック化
beforeEach(() => {
  window.prompt = jest.fn()
  window.confirm = jest.fn()
})

// カレンダーの表示テスト
describe('Calendar', () => {
  test('カレンダーのタイトルが表示される', () => {
    render(<Calendar />)

    expect(
      screen.getByRole('heading', {
        name: 'カレンダー',
      })
    ).toBeInTheDocument()
  })

  test('カレンダー本体が表示される', () => {
    render(<Calendar />)

    expect(
      screen.getByTestId('fullcalendar')
    ).toBeInTheDocument()
  })

  // 年月選択テスト
  test('年月選択ボタンを押すと選択画面が表示される', () => {
    render(<Calendar />)

    fireEvent.click(
      screen.getByRole('button', {
        name: '2026年12月 ▼',
      })
    )

    expect(
      screen.getByRole('button', {
        name: '閉じる',
      })
    ).toBeInTheDocument()
  })

  test('閉じるボタンで年月選択画面が閉じる', () => {
    render(<Calendar />)

    fireEvent.click(
      screen.getByRole('button', {
        name: '2026年12月 ▼',
      })
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: '閉じる',
      })
    )

    expect(
      screen.queryByRole('button', {
        name: '閉じる',
      })
    ).not.toBeInTheDocument()
  })

  // 月移動テスト
  test('前月ボタンが表示される', () => {
    render(<Calendar />)

    expect(
      screen.getByRole('button', {
        name: '前月',
      })
    ).toBeInTheDocument()
  })

  test('今日ボタンが表示される', () => {
    render(<Calendar />)

    expect(
      screen.getByRole('button', {
        name: '今日',
      })
    ).toBeInTheDocument()
  })

  test('翌月ボタンが表示される', () => {
    render(<Calendar />)

    expect(
      screen.getByRole('button', {
        name: '翌月',
      })
    ).toBeInTheDocument()
  })

  // 予定追加テスト
  test('予定を追加できる', () => {
    window.prompt.mockReturnValue('新しい予定')

    render(<Calendar />)

    fireEvent.click(
      screen.getByRole('button', {
        name: '予定追加テスト',
      })
    )

    expect(window.prompt).toHaveBeenCalledWith(
      '2026-12-15 の予定を入力してください'
    )

    expect(
      screen.getByTestId('event-count')
    ).toHaveTextContent('1')
  })

  test('予定名が空の場合は追加されない', () => {
    window.prompt.mockReturnValue('')

    render(<Calendar />)

    fireEvent.click(
      screen.getByRole('button', {
        name: '予定追加テスト',
      })
    )

    expect(
      screen.getByTestId('event-count')
    ).toHaveTextContent('0')
  })

  // 予定削除テスト
  test('予定を削除できる', () => {
    window.prompt.mockReturnValue('テスト予定')
    window.confirm.mockReturnValue(true)

    render(<Calendar />)

    fireEvent.click(
      screen.getByRole('button', {
        name: '予定追加テスト',
      })
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: '予定削除テスト',
      })
    )

    expect(window.confirm).toHaveBeenCalledWith(
      '「テスト予定」を削除しますか？'
    )

    expect(
      screen.getByTestId('event-count')
    ).toHaveTextContent('0')
  })

  test('削除をキャンセルした場合は予定が残る', () => {
    window.prompt.mockReturnValue('テスト予定')
    window.confirm.mockReturnValue(false)

    render(<Calendar />)

    fireEvent.click(
      screen.getByRole('button', {
        name: '予定追加テスト',
      })
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: '予定削除テスト',
      })
    )

    expect(
      screen.getByTestId('event-count')
    ).toHaveTextContent('1')
  })

  // 年月変更テスト
  test('年月が変更されたときに表示が更新される', () => {
    render(<Calendar />)

    fireEvent.click(
      screen.getByRole('button', {
        name: '年月変更テスト',
      })
    )

    expect(
      screen.getByRole('button', {
        name: '2026年12月 ▼',
      })
    ).toBeInTheDocument()
  })
})
