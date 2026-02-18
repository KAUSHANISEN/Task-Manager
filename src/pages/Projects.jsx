import { Link } from 'react-router-dom'
import { useProjects } from '../context/ProjectsContext'

export default function Projects() {
  const { projects, loading, deleteProject } = useProjects()

  const handleDelete = async (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm('Delete this project and all its tasks? You can\'t undo this.')) return
    try {
      await deleteProject(id)
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Oops, something went wrong.')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-teal-200 border-t-teal-500" />
        <p className="text-slate-500 text-sm">Loading your projects...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Projects</h1>
          <p className="text-slate-600 mt-1">All your projects in one place</p>
        </div>
        <Link
          to="/projects/new"
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-medium shadow-sm transition"
        >
          + New project
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => (
          <div
            key={project._id}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-teal-200 transition group"
          >
            <Link to={`/projects/${project._id}`} className="block">
              <h3 className="font-semibold text-slate-800 group-hover:text-teal-600 transition">
                {project.title}
              </h3>
              <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                {project.description || 'No description yet'}
              </p>
              <p className="text-xs text-slate-400 mt-2">
                {project.tasks?.length || 0} task{project.tasks?.length !== 1 ? 's' : ''}
              </p>
            </Link>
            <div className="mt-3 flex gap-2">
              <Link
                to={`/projects/${project._id}/edit`}
                className="text-sm px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
              >
                Edit
              </Link>
              <button
                onClick={(e) => handleDelete(e, project._id)}
                className="text-sm px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 border-dashed">
          <p className="text-slate-500 mb-2">No projects yet</p>
          <p className="text-slate-400 text-sm mb-4">
            Start by creating one — it only takes a second.
          </p>
          <Link
            to="/projects/new"
            className="text-teal-600 hover:text-teal-500 font-medium"
          >
            Create your first project →
          </Link>
        </div>
      )}
    </div>
  )
}
