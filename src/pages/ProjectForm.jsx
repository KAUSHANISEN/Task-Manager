import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useProjects } from '../context/ProjectsContext'

export default function ProjectForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { loading: projectsLoading, getProjectById, createProject, updateProject } = useProjects()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const project = getProjectById(id)

  useEffect(() => {
    if (isEdit && project) {
      setTitle(project.title || '')
      setDescription(project.description || '')
      setError('')
    } else if (isEdit && !projectsLoading && !project) {
      setError("Couldn't find that project.")
    }
  }, [id, isEdit, project, projectsLoading])

  if (isEdit && projectsLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-teal-200 border-t-teal-500" />
        <p className="text-slate-500 text-sm">Loading...</p>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isEdit) {
        await updateProject(id, { title, description })
      } else {
        await createProject({ title, description })
      }
      navigate('/projects')
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Something went wrong. Try again?')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">
          {isEdit ? 'Edit project' : 'New project'}
        </h1>
        <p className="text-slate-500 text-sm mb-6">
          {isEdit ? 'Make your changes below.' : 'What are you working on?'}
        </p>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none placeholder-slate-400 transition"
              placeholder="e.g. Website redesign"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none resize-none placeholder-slate-400 transition"
              placeholder="A few words about what this project is..."
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-medium shadow-sm disabled:opacity-50 transition"
            >
              {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Create project'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
