'use client'

import { useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import '@fullcalendar/react/skeleton.css'
import styles from './calendar/calendar.module.css'

const PLUGINS = [dayGridPlugin, interactionPlugin]
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const BASE_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 21 }, (_, i) => BASE_YEAR - 10 + i)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)

export default function Calendar() {
  const calendarRef = useRef(null)
  const [events, setEvents] = useState([])
  const [selectedYear, setSelectedYear] = useState(BASE_YEAR)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [isPickerOpen, setIsPickerOpen] = useState(false)

  // 前月へ移動
  function goPrev() {
    calendarRef.current?.getApi().prev()
  }

  // 翌月へ移動
  function goNext() {
    calendarRef.current?.getApi().next()
  }

  // 今日へ移動
  function goToday() {
    calendarRef.current?.getApi().today()
  }

  // 予定を追加
  function addEvent(info) {
    const title = window.prompt(
      `${info.dateStr} の予定を入力してください`
    )

    if (!title || !title.trim()) {
      return
    }

    setEvents((prevEvents) => [
      ...prevEvents,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        date: info.dateStr,
        backgroundColor: 'orange',
        borderColor: '#e65100',
      },
    ])
  }

  // 予定を削除
  function deleteEvent(clickInfo) {
    const isConfirmed = window.confirm(
      `「${clickInfo.event.title}」を削除しますか？`
    )

    if (!isConfirmed) {
      return
    }

    setEvents((prevEvents) =>
      prevEvents.filter((event) => event.id !== clickInfo.event.id)
    )
  }

  // 年月を変更
  function handleYearMonthChange(year, month) {
    setSelectedYear(year)
    setSelectedMonth(month)

    calendarRef.current?.getApi().gotoDate(
      new Date(year, month - 1, 1)
    )
  }

  const now = new Date()

  const todayStr = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')

  const currentMonthPrefix = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-`

  return (
    <div className={styles.container}>
      <style>{`
        .${styles.calendar} tbody td:not([data-date^="${currentMonthPrefix}"]),
        .${styles.calendar} tbody td:not([data-date^="${currentMonthPrefix}"]) a {
          color: #cccccc !important;
        }

        .${styles.calendar} [data-date="${todayStr}"],
        .${styles.calendar} [data-date="${todayStr}"] > div {
          background-color: #e3f2fd !important;
        }

        .${styles.calendar} [data-date="${todayStr}"],
        .${styles.calendar} [data-date="${todayStr}"] a {
          color: #0d47a1 !important;
        }
      `}</style>

      {/* 上部タイトル・年月選択・移動ボタン */}
      <div className={styles.topBar}>
        <div className={styles.titleArea}>
          <h1 className={styles.title}>カレンダー</h1>

          <div className={styles.monthPickerWrapper}>
            <button
              type="button"
              className={styles.currentMonthButton}
              onClick={() => setIsPickerOpen((prev) => !prev)}
            >
              {selectedYear}年{selectedMonth}月 ▼
            </button>

            {isPickerOpen && (
              <div className={styles.pickerPopup}>
                <select
                  className={styles.pickerSelect}
                  value={selectedYear}
                  onChange={(e) =>
                    handleYearMonthChange(
                      Number(e.target.value),
                      selectedMonth
                    )
                  }
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>

                <select
                  className={styles.pickerSelect}
                  value={selectedMonth}
                  onChange={(e) =>
                    handleYearMonthChange(
                      selectedYear,
                      Number(e.target.value)
                    )
                  }
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m}月
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className={styles.pickerCloseButton}
                  onClick={() => setIsPickerOpen(false)}
                >
                  閉じる
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 前月・今日・翌月ボタン */}
        <div className={styles.navigation}>
          <button type="button" onClick={goPrev}>
            前月
          </button>

          <button type="button" onClick={goToday}>
            今日
          </button>

          <button type="button" onClick={goNext}>
            翌月
          </button>
        </div>
      </div>

      {/* カレンダー本体 */}
      <div className={styles.calendar}>
        <FullCalendar
          ref={calendarRef}
          plugins={PLUGINS}
          initialView="dayGridMonth"
          height="auto"
          fixedWeekCount={false}
          headerToolbar={false}
          events={events}
          dateClick={addEvent}
          eventClick={deleteEvent}
          datesSet={(dateInfo) => {
            const start = dateInfo.view.currentStart

            setSelectedYear(start.getFullYear())
            setSelectedMonth(start.getMonth() + 1)
          }}
          dayHeaderContent={(arg) => WEEKDAYS[arg.date.getDay()]}
        />
      </div>
    </div>
  )
}