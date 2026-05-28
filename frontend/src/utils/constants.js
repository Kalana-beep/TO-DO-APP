export const CATEGORIES = [
  { id: 'study', name: 'Study', icon: 'GraduationCap', color: '#8B5CF6' },
  { id: 'work', name: 'Work', icon: 'Briefcase', color: '#EC4899' },
  { id: 'personal', name: 'Personal', icon: 'User', color: '#10B981' },
  { id: 'fitness', name: 'Fitness', icon: 'Dumbbell', color: '#F59E0B' },
  { id: 'health', name: 'Health', icon: 'Heart', color: '#EF4444' },
]

export const PRIORITIES = [
  { value: 'low', label: 'Low', color: '#10B981', bg: 'bg-green-500/20', text: 'text-green-400' },
  { value: 'medium', label: 'Medium', color: '#F59E0B', bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
  { value: 'high', label: 'High', color: '#EF4444', bg: 'bg-red-500/20', text: 'text-red-400' },
]

export const getPriorityInfo = (priority) => PRIORITIES.find(p => p.value === priority)
export const getCategoryInfo = (categoryId) => CATEGORIES.find(c => c.id === categoryId)