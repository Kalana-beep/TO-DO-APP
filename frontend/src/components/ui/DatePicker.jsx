import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday } from 'date-fns'

const DatePicker = ({ selectedDate, onSelect, placeholder = "Select date" }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [tempSelected, setTempSelected] = useState(selectedDate ? new Date(selectedDate) : null)

  useEffect(() => {
    if (selectedDate) {
      setTempSelected(new Date(selectedDate))
    }
  }, [selectedDate])

  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  const getMonthDays = () => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 })
    return eachDayOfInterval({ start, end })
  }

  const handleDateClick = (day) => {
    setTempSelected(day)
  }

  const handleConfirm = () => {
    if (tempSelected) {
      onSelect(format(tempSelected, 'yyyy-MM-dd'))
      setIsOpen(false)
    }
  }

  const handleClear = () => {
    setTempSelected(null)
    onSelect(null)
    setIsOpen(false)
  }

  const handleToday = () => {
    const today = new Date()
    setTempSelected(today)
    onSelect(format(today, 'yyyy-MM-dd'))
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <div
        className="glass-input w-full flex items-center justify-between cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={selectedDate ? 'text-white' : 'text-white/50'}>
          {selectedDate ? format(new Date(selectedDate), 'MMM dd, yyyy') : placeholder}
        </span>
        <Calendar size={18} className="text-white/50" />
      </div>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-2 z-50 glass-card p-4 w-80">
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-1 hover:bg-white/10 rounded-lg transition"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="font-semibold">{format(currentMonth, 'MMMM yyyy')}</span>
              <button
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-1 hover:bg-white/10 rounded-lg transition"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {days.map(day => (
                <div key={day} className="text-center text-xs text-white/50 py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {getMonthDays().map((day, idx) => {
                const isCurrentMonth = isSameMonth(day, currentMonth)
                const isSelected = tempSelected && isSameDay(day, tempSelected)
                const isCurrentDay = isToday(day)
                return (
                  <button
                    key={idx}
                    onClick={() => handleDateClick(day)}
                    className={`
                      text-center py-2 rounded-lg transition text-sm
                      ${!isCurrentMonth && 'text-white/30'}
                      ${isSelected && 'bg-purple-600 text-white'}
                      ${isCurrentDay && !isSelected && 'border border-purple-400'}
                      ${isCurrentMonth && !isSelected && 'hover:bg-white/10 text-white'}
                    `}
                  >
                    {format(day, 'd')}
                  </button>
                )
              })}
            </div>

            <div className="flex gap-2 mt-4 pt-2 border-t border-white/10">
              <button
                onClick={handleClear}
                className="flex-1 text-sm py-2 rounded-lg hover:bg-white/10 transition"
              >
                Clear
              </button>
              <button
                onClick={handleToday}
                className="flex-1 text-sm py-2 rounded-lg hover:bg-white/10 transition"
              >
                Today
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 text-sm py-2 rounded-lg bg-purple-600 hover:bg-purple-700 transition"
              >
                OK
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default DatePicker