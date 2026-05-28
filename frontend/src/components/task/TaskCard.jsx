import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { CheckCircle, Circle, Edit2, Trash2, Calendar, Flag } from 'lucide-react'
import { getPriorityInfo, getCategoryInfo } from '../../utils/constants'

const TaskCard = ({ task, onToggle, onEdit, onDelete, isDragging }) => {
  const priorityInfo = getPriorityInfo(task.priority)
  const categoryInfo = getCategoryInfo(task.category)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      className={`glass-card p-4 mb-3 cursor-grab ${isDragging ? 'opacity-50' : ''} ${task.completed ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-3">
        <button onClick={() => onToggle(task.id)} className="mt-1">
          {task.completed ? <CheckCircle className="text-green-400" size={22} /> : <Circle className="text-white/50" size={22} />}
        </button>
        <div className="flex-1">
          <h3 className={`font-semibold text-lg ${task.completed ? 'line-through text-white/50' : 'text-white'}`}>{task.title}</h3>
          {task.description && <p className="text-white/60 text-sm mt-1">{task.description}</p>}
          <div className="flex flex-wrap gap-2 mt-2">
            <span className={`text-xs px-2 py-1 rounded-full ${priorityInfo.bg} ${priorityInfo.text}`}>
              <Flag size={12} className="inline mr-1" /> {priorityInfo.label}
            </span>
            {categoryInfo && (
              <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-white/80">
                {categoryInfo.name}
              </span>
            )}
            {task.dueDate && (
              <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-white/80 flex items-center gap-1">
                <Calendar size={12} /> {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={() => onEdit(task)} className="p-2 hover:bg-white/10 rounded-lg transition">
            <Edit2 size={16} />
          </button>
          <button onClick={() => onDelete(task.id)} className="p-2 hover:bg-white/10 rounded-lg transition text-red-400">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default TaskCard