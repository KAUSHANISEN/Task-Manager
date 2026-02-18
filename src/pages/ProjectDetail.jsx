import { useParams, Link } from 'react-router-dom'
import { useProjects } from '../context/ProjectsContext'
import TaskCard from '../components/TaskCard'
import TaskModal from '../components/TaskModal'
import { useState } from 'react'

const STATUS_LABELS = { todo: 'To do', in_progress: 'In progress', done: 'Done' }
const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High' }

export default function ProjectDetail() {
  const { id } = useParams()
  const { getProjectById, deleteTask } = useProjects()
  const [taskModal, setTaskModal] = useState({ open: false, task: null })

  const project = getProjectById(id)
  const tasks = project?.tasks || []
  const tasksByStatus = {
    todo: tasks.filter((t) => t.status === 'todo'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    done: tasks.filter((t) => t.status === 'done'),
  }

  const handleTaskSaved = () => {
    setTaskModal({ open: false, task: null })
  }

  const handleTaskDelete = async (taskId) => {
    if (!confirm('Remove this task?')) return
    try {
      await deleteTask(id, taskId)
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Couldn\'t delete that.')
    }
  }

  if (!project) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500 mb-4">Couldn&apos;t find that project.</p>
        <Link to="/projects" className="text-teal-600 hover:text-teal-500 font-medium">
          Back to projects →
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/projects"
            className="text-sm text-slate-500 hover:text-teal-600 mb-2 inline-block transition"
          >
            ← Back to projects
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">{project.title}</h1>
          <p className="text-slate-600 mt-1">
            {project.description || 'No description'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/projects/${id}/edit`}
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
          >
            Edit project
          </Link>
          <button
            onClick={() => setTaskModal({ open: true, task: null })}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-medium shadow-sm transition"
          >
            + Add task
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(['todo', 'in_progress', 'done']).map((status) => (
          <div
            key={status}
            className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm"
          >
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-semibold text-slate-800">
                {STATUS_LABELS[status]} ({tasksByStatus[status].length})
              </h3>
            </div>
            <div className="p-4 space-y-3 min-h-[200px]">
              {tasksByStatus[status].length === 0 ? (
                <p className="text-slate-500 text-sm py-4 text-center">
                  {status === 'todo' && 'Nothing here yet. Add a task!'}
                  {status === 'in_progress' && 'Drag tasks here when you start working on them.'}
                  {status === 'done' && 'Completed tasks will show up here.'}
                </p>
              ) : (
                tasksByStatus[status].map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    priorityLabel={PRIORITY_LABELS[task.priority] || task.priority}
                    onEdit={() => setTaskModal({ open: true, task })}
                    onDelete={() => handleTaskDelete(task._id)}
                  />
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {taskModal.open && (
        <TaskModal
          projectId={id}
          task={taskModal.task}
          onClose={() => setTaskModal({ open: false, task: null })}
          onSaved={handleTaskSaved}
        />
      )}
    </div>
  )
}
