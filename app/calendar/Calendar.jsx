'use client'

import { useEffect, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import '@fullcalendar/react/skeleton.css'
import styles from './calendar.module.css'

const PLUGINS = [dayGridPlugin, interactionPlugin]
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Calendar() {
  const calendarRef = useRef(null)
  const wrapperRef = useRef(null)
  const [events, setEvents] = useState([])
  const [currentTitle, setCurrentTitle] = useState('')
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [isPickerOpen, setIsPickerOpen] = useState(false)

  // 前月へ移動
  function goPrev() {
    calendarRef.current.getApi().prev()
  }

  // 翌月へ移動
  function goNext() {
    calendarRef.current.getApi().next()
  }

  // 今日へ移動
  function goToday() {
    calendarRef.current.getApi().today()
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
        id: String(Date.now()),
        title: title.trim(),
        date: info.dateStr,
        backgroundColor: '#6489d8',
        borderColor: '#6489d8',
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

  // 1日より前の前月日付と、28日以降に出てくる一桁（1〜9）の翌月日付の文字色を薄くする
  function applyFadedDateColors() {
    const root = wrapperRef.current
    if (!root) return

    const cells = root.querySelectorAll('tbody td')
    let seenFirstDay = false
    let passed28 = false

    cells.forEach((td) => {
      // 一旦インラインの色指定をリセット
      td.style.removeProperty('color')
      td.querySelectorAll('a, div, span').forEach((el) => {
        if (!el.closest('.fc-event')) {
          el.style.removeProperty('color')
        }
      })

      // マスの日付の数字を取得
      const dateEl = td.matches('[data-date]')
        ? td
        : td.querySelector('[data-date]')
      let dayNum = NaN

      if (dateEl) {
        const parts = dateEl.getAttribute('data-date').split('-')
        dayNum = Number(parts[2])
      } else {
        const numEl = td.querySelector('a, .fc-daygrid-day-number')
        dayNum = parseInt((numEl || td).textContent.trim(), 10)
      }

      if (Number.isNaN(dayNum)) return

      if (!seenFirstDay && dayNum === 1) {
        seenFirstDay = true
      }

      const isPrevMonthDay = !seenFirstDay
      if (seenFirstDay && dayNum >= 28) {
        passed28 = true
      }
      const isNextMonthSingleDigit = passed28 && dayNum >= 1 && dayNum <= 9

      if (isPrevMonthDay || isNextMonthSingleDigit) {
        td.style.setProperty('color', '#cccccc', 'important')
        td.querySelectorAll('a, div, span').forEach((el) => {
          if (!el.closest('.fc-event')) {
            el.style.setProperty('color', '#cccccc', 'important')
          }
        })
      }
    })
  }

  useEffect(() => {
    applyFadedDateColors()
    const frameId = requestAnimationFrame(applyFadedDateColors)
    return () => cancelAnimationFrame(frameId)
  }, [selectedYear, selectedMonth, currentTitle, events])

  // 年・月の選択肢（現在年の前後10年）
  const baseYear = new Date().getFullYear()
  const years = Array.from({ length: 21 }, (_, i) => baseYear - 10 + i)
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  function handleYearMonthChange(year, month) {
    setSelectedYear(year)
    setSelectedMonth(month)
    calendarRef.current.getApi().gotoDate(new Date(year, month - 1, 1))
  }

  // 今日の日付文字列（YYYY-MM-DD）
  const now = new Date()
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

  return (
    <div className={styles.container}>
      {/* 今日の日付のハイライト */}
      <style>{`
        .${styles.calendar} [data-date="${todayStr}"],
        .${styles.calendar} [data-date="${todayStr}"] > div {
          background-color: #e3f2fd !important;
        }
        .${styles.calendar} [data-date="${todayStr}"],
        .${styles.calendar} [data-date="${todayStr}"] :not(.fc-event):not(.fc-event *) {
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
              {currentTitle || `${selectedYear}年${selectedMonth}月`} ▼
            </button>

            {isPickerOpen && (
              <div className={styles.pickerPopup}>
                <select
                  className={styles.pickerSelect}
                  value={selectedYear}
                  onChange={(e) =>
                    handleYearMonthChange(Number(e.target.value), selectedMonth)
                  }
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>

                <select
                  className={styles.pickerSelect}
                  value={selectedMonth}
                  onChange={(e) =>
                    handleYearMonthChange(selectedYear, Number(e.target.value))
                  }
                >
                  {months.map((m) => (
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
      <div ref={wrapperRef} className={styles.calendar}>
        <FullCalendar
          ref={calendarRef}
          plugins={PLUGINS}
          initialView="dayGridMonth"
          locale="ja"
          firstDay={0}
          height="auto"
          fixedWeekCount={false}
          headerToolbar={false}
          events={events}
          dateClick={addEvent}
          eventClick={deleteEvent}
          dayMaxEvents={false}
          datesSet={(dateInfo) => {
            setCurrentTitle(dateInfo.view.title)
            const start = dateInfo.view.currentStart
            setSelectedYear(start.getFullYear())
            setSelectedMonth(start.getMonth() + 1)
            requestAnimationFrame(applyFadedDateColors)
          }}
          dayHeaderContent={(arg) => {
            return WEEKDAYS[arg.date.getDay()]
          }}
        />
      </div>
    </div>
  )
}