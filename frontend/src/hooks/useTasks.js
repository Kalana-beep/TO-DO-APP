import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'

export const useTasks = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ category: '', priority: '', completed: '', search: '' })
  const [sort, setSort] = useState({ field: 'createdAt', order: 'desc' })

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.category) params.append('category', filters.category)
      if (filters.priority) params.append('priority', filters.priority)
      if (filters.completed !== '') params.append('completed', filters.completed)
      if (filters.search) params.append('search', filters.search)
      params.append('sort', sort.field)
      params.append('order', sort.order)
      const res = await api.get(`/tasks?${params.toString()}`)
      setTasks(res.data || [])
    } catch (err) {
      console.error('Failed to load tasks:', err)
      setTasks([])
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [filters, sort])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const createTask = async (taskData) => {
    try {
      const payload = { ...taskData }
      if (payload.dueDate) {
        payload.dueDate = new Date(payload.dueDate).toISOString()
      }
      const res = await api.post('/tasks', payload)
      setTasks(prev => [res.data, ...prev])
      toast.success('Task created')
      return true
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create task')
      return false
    }
  }

  const updateTask = async (id, taskData) => {
    try {
      const payload = { ...taskData }
      if (payload.dueDate) {
        payload.dueDate = new Date(payload.dueDate).toISOString()
      }
      const res = await api.put(`/tasks/${id}`, payload)
      setTasks(prev => prev.map(t => t.id === id ? res.data : t))
      toast.success('Task updated')
      return true
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update task')
      return false
    }
  }

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`)
      setTasks(prev => prev.filter(t => t.id !== id))
      toast.success('Task deleted')
      return true
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete task')
      return false
    }
  }

  const toggleComplete = async (id) => {
    try {
      const res = await api.patch(`/tasks/${id}/toggle`)
      setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: res.data.completed } : t))
      toast.success('Task updated')
      return true
    } catch (err) {
      console.error('Toggle error:', err)
      toast.error(err.response?.data?.error || 'Failed to toggle task')
      return false
    }
  }

  const updateOrder = async (orderedTasks) => {
    try {
      const payload = { tasks: orderedTasks.map((t, idx) => ({ id: t.id, order: idx })) }
      await api.put('/tasks/order', payload)
      setTasks(orderedTasks)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reorder tasks')
    }
  }

  return {
    tasks,
    loading,
    filters,
    setFilters,
    sort,
    setSort,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    updateOrder,
  }
}