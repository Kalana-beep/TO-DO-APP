import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTasks } from '../hooks/useTasks'
import TaskCard from '../components/task/TaskCard'
import TaskForm from '../components/task/TaskForm'
import { LogOut, Plus, Sun, Moon, Filter } from 'lucide-react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import toast from 'react-hot-toast'
import Confetti from 'react-confetti'

const Dashboard = () => {
  const { user, logout } = useAuth()
  const { tasks, loading, filters, setFilters, createTask, updateTask, deleteTask, toggleComplete, updateOrder } = useTasks()
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  const handleToggle = async (id) => {
    const task = tasks.find(t => t.id === id)
    const wasCompleted = task?.completed
    const success = await toggleComplete(id)
    if (success && !wasCompleted) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
      toast('🎉 Great job! Task completed!')
    }
  }

  const handleDragEnd = (result) => {
    if (!result.destination) return
    const items = Array.from(tasks)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)
    updateOrder(items)
  }

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length,
    completionRate: tasks.length ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0,
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      {showConfetti && <Confetti recycle={false} numberOfPieces={200} />}
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 dark:from-slate-950 dark:via-purple-950 dark:to-slate-950">
        <nav className="glass-card rounded-none border-t-0 border-x-0 sticky top-0 z-20">
          <div className="container mx-auto px-4 md:px-6 py-3 md:py-4 flex justify-between items-center">
            <Link to="/" className="text-xl md:text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent hover:opacity-80 transition">
              FlowDo
            </Link>
            <div className="flex items-center gap-2 md:gap-4">
              <button onClick={() => setDarkMode(!darkMode)} className="p-2 glass-card rounded-full">
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <span className="hidden sm:inline text-sm md:text-base">Hello, {user?.name?.split(' ')[0]}</span>
              <button onClick={logout} className="btn-secondary flex items-center gap-1 md:gap-2 text-sm md:text-base py-1.5 px-3 md:py-2 md:px-4">
                <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </nav>

        <div className="container mx-auto px-4 md:px-6 py-4 md:py-8">
          {/* Stats Cards - responsive grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
            <div className="glass-card p-3 md:p-4 text-center"><h3 className="text-xs md:text-sm">Total Tasks</h3><p className="text-xl md:text-3xl font-bold">{stats.total}</p></div>
            <div className="glass-card p-3 md:p-4 text-center"><h3 className="text-xs md:text-sm">Completed</h3><p className="text-xl md:text-3xl font-bold text-green-400">{stats.completed}</p></div>
            <div className="glass-card p-3 md:p-4 text-center"><h3 className="text-xs md:text-sm">Pending</h3><p className="text-xl md:text-3xl font-bold text-yellow-400">{stats.pending}</p></div>
            <div className="glass-card p-3 md:p-4 text-center"><h3 className="text-xs md:text-sm">Completion</h3><p className="text-xl md:text-3xl font-bold text-purple-400">{stats.completionRate}%</p></div>
          </div>

          {/* Filters - mobile toggle */}
          <div className="glass-card p-3 md:p-4 mb-4 md:mb-6">
            {/* Mobile filter toggle button */}
            <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="md:hidden flex items-center gap-2 text-white mb-2 w-full justify-center py-2 glass-card">
              <Filter size={16} /> {showMobileFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
            <div className={`${showMobileFilters ? 'flex' : 'hidden'} md:flex flex-wrap gap-2 md:gap-3 items-center`}>
              <input type="text" placeholder="Search tasks..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="glass-input flex-1 min-w-[120px] text-sm md:text-base" />
              <select value={filters.category} onChange={(e) => setFilters({...filters, category: e.target.value})} className="glass-input text-sm md:text-base">
                <option value="">All Categories</option>
                <option value="study">Study</option>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="fitness">Fitness</option>
                <option value="health">Health</option>
              </select>
              <select value={filters.priority} onChange={(e) => setFilters({...filters, priority: e.target.value})} className="glass-input text-sm md:text-base">
                <option value="">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <select value={filters.completed} onChange={(e) => setFilters({...filters, completed: e.target.value})} className="glass-input text-sm md:text-base">
                <option value="">All</option>
                <option value="true">Completed</option>
                <option value="false">Pending</option>
              </select>
              <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-1 md:gap-2 text-sm md:text-base py-2 px-3 md:py-3 md:px-6">
                <Plus size={16} /> Add Task
              </button>
            </div>
          </div>

          {/* Task List */}
          {loading ? <div className="text-center py-20">Loading tasks...</div> : tasks.length === 0 ? <div className="glass-card p-8 md:p-12 text-center"><p className="text-lg md:text-xl">✨ No tasks yet. Create your first task!</p></div> : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="tasks">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef}>
                    {tasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                            <TaskCard task={task} onToggle={handleToggle} onEdit={(t) => { setEditingTask(t); setShowForm(true); }} onDelete={deleteTask} isDragging={snapshot.isDragging} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </div>
      </div>

      {showForm && <TaskForm task={editingTask} onSave={async (data) => { editingTask ? await updateTask(editingTask.id, data) : await createTask(data); setShowForm(false); setEditingTask(null); }} onClose={() => { setShowForm(false); setEditingTask(null); }} />}
    </div>
  )
}

export default Dashboard