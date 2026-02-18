import {
  getStoredUser,
  setAuth,
  clearAuth,
  updateStoredUser,
  registerUser,
  loginUser,
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  createTask,
  updateTask,
  deleteTask,
} from './storage'

function getUserId() {
  const user = getStoredUser()
  return user?._id || null
}

// Auth - returns { data } to match API style
export const authAPI = {
  register: (data) => {
    const result = registerUser(data.name, data.email, data.password)
    setAuth(result.user, result.token)
    return Promise.resolve({ data: result })
  },
  login: (data) => {
    const result = loginUser(data.email, data.password)
    setAuth(result.user, result.token)
    return Promise.resolve({ data: result })
  },
  getProfile: () => Promise.resolve({ data: getStoredUser() }),
  updateProfile: (data) => {
    const user = getStoredUser()
    if (!user) return Promise.reject(new Error('Not authenticated'))
    const updated = { ...user, ...data }
    updateStoredUser(updated)
    return Promise.resolve({ data: updated })
  },
}

// Projects
export const projectsAPI = {
  getAll: () => {
    const userId = getUserId()
    if (!userId) return Promise.resolve({ data: { projects: [] } })
    const projects = getProjects(userId)
    return Promise.resolve({ data: { projects } })
  },
  getById: (id) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    const project = getProjectById(userId, id)
    if (!project) return Promise.reject(new Error('Project not found'))
    return Promise.resolve({ data: { project } })
  },
  create: (data) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    const project = createProject(userId, data)
    return Promise.resolve({ data: project })
  },
  update: (id, data) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    const project = updateProject(userId, id, data)
    return Promise.resolve({ data: project })
  },
  delete: (id) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    deleteProject(userId, id)
    return Promise.resolve({ data: {} })
  },
}

// Tasks
export const tasksAPI = {
  getByProject: (projectId) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    const project = getProjectById(userId, projectId)
    return Promise.resolve({ data: project?.tasks || [] })
  },
  getById: (projectId, taskId) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    const project = getProjectById(userId, projectId)
    const task = project?.tasks?.find((t) => t._id === taskId)
    return Promise.resolve({ data: task })
  },
  create: (projectId, data) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    const task = createTask(userId, projectId, data)
    return Promise.resolve({ data: task })
  },
  update: (projectId, taskId, data) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    const task = updateTask(userId, projectId, taskId, data)
    return Promise.resolve({ data: task })
  },
  delete: (projectId, taskId) => {
    const userId = getUserId()
    if (!userId) return Promise.reject(new Error('Not authenticated'))
    deleteTask(userId, projectId, taskId)
    return Promise.resolve({ data: {} })
  },
}
