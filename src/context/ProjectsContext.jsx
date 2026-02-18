import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { projectsAPI, tasksAPI } from '../api/storageApi'

const ProjectsContext = createContext(null)

export function ProjectsProvider({ children }) {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  const refreshProjects = useCallback(async () => {
    if (!user) {
      setProjects([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const { data } = await projectsAPI.getAll()
      setProjects(data.projects || data || [])
    } catch {
      setProjects([])
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    refreshProjects()
  }, [refreshProjects])

  const getProjectById = useCallback(
    (id) => projects.find((p) => p._id === id) || null,
    [projects]
  )

  const createProject = async (data) => {
    const { data: project } = await projectsAPI.create(data)
    setProjects((prev) => [...prev, project])
    return project
  }

  const updateProject = async (id, data) => {
    const { data: updated } = await projectsAPI.update(id, data)
    setProjects((prev) => prev.map((p) => (p._id === id ? { ...p, ...updated } : p)))
    return updated
  }

  const deleteProject = async (id) => {
    await projectsAPI.delete(id)
    setProjects((prev) => prev.filter((p) => p._id !== id))
  }

  const createTask = async (projectId, data) => {
    const { data: task } = await tasksAPI.create(projectId, data)
    setProjects((prev) =>
      prev.map((p) =>
        p._id === projectId
          ? { ...p, tasks: [...(p.tasks || []), task] }
          : p
      )
    )
    return task
  }

  const updateTask = async (projectId, taskId, data) => {
    const { data: updated } = await tasksAPI.update(projectId, taskId, data)
    setProjects((prev) =>
      prev.map((p) =>
        p._id === projectId
          ? {
              ...p,
              tasks: (p.tasks || []).map((t) =>
                t._id === taskId ? { ...t, ...updated } : t
              ),
            }
          : p
      )
    )
    return updated
  }

  const deleteTask = async (projectId, taskId) => {
    await tasksAPI.delete(projectId, taskId)
    setProjects((prev) =>
      prev.map((p) =>
        p._id === projectId
          ? { ...p, tasks: (p.tasks || []).filter((t) => t._id !== taskId) }
          : p
      )
    )
  }

  const stats = projects.reduce(
    (acc, p) => {
      (p.tasks || []).forEach((t) => {
        if (t.status === 'todo') acc.todo++
        else if (t.status === 'in_progress') acc.inProgress++
        else if (t.status === 'done') acc.done++
      })
      acc.total = acc.todo + acc.inProgress + acc.done
      return acc
    },
    { total: 0, todo: 0, inProgress: 0, done: 0 }
  )

  const value = {
    projects,
    loading,
    stats,
    refreshProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    createTask,
    updateTask,
    deleteTask,
  }

  return (
    <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>
  )
}

export function useProjects() {
  const context = useContext(ProjectsContext)
  if (!context) {
    throw new Error('useProjects must be used within ProjectsProvider')
  }
  return context
}
