import Calendar from './Calendar'

export const metadata = {
  title: 'カレンダー',
  description: '予定を管理するカレンダー',
}

export default function CalendarPage() {
  return (
    <main>
      <Calendar />
    </main>
  )
}