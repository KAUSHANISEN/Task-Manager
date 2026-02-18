import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProjects } from '../context/ProjectsContext'

export default function Dashboard() {
  const { user } = useAuth()
  const { projects, loading, stats } = useProjects()

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-teal-200 border-t-teal-500" />
        <p className="text-slate-500 text-sm">Just a sec...</p>
      </div>
    )
  }

  const firstName = user?.name?.split(' ')[0] || 'there'

  const statCards = [
    { label: 'All tasks', value: stats.total, color: 'text-slate-800', bg: 'bg-white', border: 'border-slate-200' },
    { label: 'To do', value: stats.todo, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
    { label: 'In progress', value: stats.inProgress, color: 'text-sky-600', bg: 'bg-sky-50', border: 'border-sky-200' },
    { label: 'Done', value: stats.done, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Hello, {firstName}! 
        </h1>
        <p className="text-slate-600 mt-1">
          Here&apos;s what you are working on.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`${card.bg} ${card.border} border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow`}
          >
            <p className="text-slate-500 text-sm font-medium">{card.label}</p>
            <p className={`text-3xl font-bold mt-1 ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <h2 className="text-lg font-semibold text-slate-800">Your projects</h2>
          <Link
            to="/projects/new"
            className="text-sm px-4 py-2 rounded-lg bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-medium shadow-sm transition"
          >
            + New project
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {projects.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-slate-500 mb-2">Nothing here yet!</p>
              <p className="text-slate-400 text-sm mb-4">
                Add your first project here.
              </p>
              <Link
                to="/projects/new"
                className="text-teal-600 hover:text-teal-500 font-medium text-sm"
              >
                Create your first project →
              </Link>
            </div>
          ) : (
            projects.slice(0, 5).map((project) => (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="block px-6 py-4 hover:bg-teal-50/50 transition"
              >
                <p className="font-medium text-slate-800">{project.title}</p>
                <p className="text-sm text-slate-500 mt-0.5 line-clamp-1">
                  {project.description || 'No description'}
                </p>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
