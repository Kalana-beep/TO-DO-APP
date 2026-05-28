import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { CATEGORIES, PRIORITIES } from '../../utils/constants'
import DatePicker from '../ui/DatePicker'

const TaskForm = ({ task, onSave, onClose }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [category, setCategory] = useState('personal')
  const [dueDate, setDueDate] = useState(null)
  const [dateError, setDateError] = useState('')

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setPriority(task.priority)
      setCategory(task.category)
      setDueDate(task.dueDate ? task.dueDate.split('T')[0] : null)
    }
  }, [task])

  // Validate that dueDate is not in the past
  const validateDate = (dateString) => {
    if (!dateString) return true
    const selected = new Date(dateString)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (selected < today) {
      setDateError('Cannot select a past date. Please choose today or a future date.')
      return false
    }
    setDateError('')
    return true
  }

  const handleDateSelect = (dateString) => {
    setDueDate(dateString)
    if (dateString) validateDate(dateString)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (dueDate && !validateDate(dueDate)) {
      return // prevent save if date invalid
    }
    onSave({ title, description, priority, category, dueDate })
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="glass-card w-full max-w-lg p-4 md:p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl md:text-2xl font-bold">{task ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="glass-input w-full"
          />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
            className="glass-input w-full resize-y"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="glass-input w-full">
                {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="glass-input w-full">
                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm mb-1">Due Date</label>
            <DatePicker selectedDate={dueDate} onSelect={handleDateSelect} />
            {dateError && <p className="text-red-400 text-xs mt-1">{dateError}</p>}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1">Save</button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default TaskForm