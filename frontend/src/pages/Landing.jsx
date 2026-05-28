import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { CheckCircle, Clock, BarChart3, Sparkles, Zap, Shield } from 'lucide-react'

const Landing = () => {
  return (
    <div className="min-h-screen">
      <nav className="fixed top-0 w-full z-50 glass-card rounded-none border-t-0 border-x-0">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">FlowDo</h1>
          <div className="flex gap-4">
            <Link to="/login" className="btn-secondary">Login</Link>
            <Link to="/register" className="btn-primary">Get Started</Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-6 text-center relative overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600 rounded-full blur-3xl opacity-20 animate-float"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-600 rounded-full blur-3xl opacity-20 animate-float"></div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-purple-300 to-pink-300 bg-clip-text text-transparent">
            Flow Through Your Tasks
          </h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto mb-8">
            The most beautiful productivity app that helps you focus, organize, and achieve more.
          </p>
          <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-lg">
            Start Free <Sparkles size={20} />
          </Link>
        </motion.div>
        <div className="mt-16 glass-card p-4 max-w-4xl mx-auto">
          <img src="https://placehold.co/1200x600/1e1b4b/white?text=Dashboard+Preview" alt="Dashboard preview" className="rounded-xl" />
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Powerful Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: CheckCircle, title: 'Task Management', desc: 'Create, organize, and complete tasks with ease' },
              { icon: Clock, title: 'Pomodoro Timer', desc: 'Stay focused with built-in timer' },
              { icon: BarChart3, title: 'Analytics', desc: 'Track your productivity trends' },
              { icon: Zap, title: 'Drag & Drop', desc: 'Intuitive task reordering' },
              { icon: Shield, title: 'Secure', desc: 'Your data is always protected' },
              { icon: Sparkles, title: 'Beautiful UI', desc: 'Premium design with animations' },
            ].map((feat, i) => (
              <motion.div key={i} whileHover={{ y: -10 }} className="glass-card p-6 text-center">
                <feat.icon size={48} className="mx-auto mb-4 text-purple-400" />
                <h3 className="text-xl font-semibold mb-2">{feat.title}</h3>
                <p className="text-white/60">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-white/50 border-t border-white/10">
        <p>&copy; 2025 FlowDo. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default Landing