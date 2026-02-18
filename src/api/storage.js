const USERS_KEY = 'taskflow_users'
const CURRENT_USER_KEY = 'taskflow_user'
const TOKEN_KEY = 'taskflow_token'
const PROJECTS_KEY = 'taskflow_projects'

function id() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

// Users
export function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
  } catch {
    return []
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// Auth
export function getStoredUser() {
  try {
    const data = localStorage.getItem(CURRENT_USER_KEY)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuth(user, token) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAuth() {
  localStorage.removeItem(CURRENT_USER_KEY)
  localStorage.removeItem(TOKEN_KEY)
}

export function updateStoredUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  const users = getUsers()
  const idx = users.findIndex((u) => u.email === user.email)
  if (idx >= 0) {
    users[idx] = { ...users[idx], name: user.name }
    saveUsers(users)
  }
}

// Simple "hash" for demo - not secure, only for localStorage demo
function simpleHash(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h << 5) - h + str.charCodeAt(i)
  return h >>> 0
}

export function registerUser(name, email, password) {
  const users = getUsers()
  if (users.some((u) => u.email === email)) throw new Error('Email already registered')
  const user = { _id: id(), name, email, passwordHash: simpleHash(password).toString() }
  users.push(user)
  saveUsers(users)
  const { passwordHash, ...safe } = user
  return { user: safe, token: id() }
}

export function loginUser(email, password) {
  const users = getUsers()
  const user = users.find((u) => u.email === email)
  if (!user) throw new Error('Invalid email or password')
  if (user.passwordHash !== simpleHash(password).toString()) throw new Error('Invalid email or password')
  const { passwordHash, ...safe } = user
  return { user: safe, token: id() }
}

// Projects (scoped by userId)
function getProjectsKey(userId) {
  return `${PROJECTS_KEY}_${userId}`
}

export function getProjects(userId) {
  try {
    const data = localStorage.getItem(getProjectsKey(userId))
    const arr = data ? JSON.parse(data) : []
    return arr
  } catch {
    return []
  }
}

function saveProjects(userId, projects) {
  localStorage.setItem(getProjectsKey(userId), JSON.stringify(projects))
}

export function getProjectById(userId, projectId) {
  const projects = getProjects(userId)
  return projects.find((p) => p._id === projectId) || null
}

export function createProject(userId, data) {
  const projects = getProjects(userId)
  const project = {
    _id: id(),
    title: data.title,
    description: data.description || '',
    owner: userId,
    createdAt: new Date().toISOString(),
    tasks: [],
  }
  projects.push(project)
  saveProjects(userId, projects)
  return project
}

export function updateProject(userId, projectId, data) {
  const projects = getProjects(userId)
  const idx = projects.findIndex((p) => p._id === projectId)
  if (idx < 0) throw new Error('Project not found')
  projects[idx] = { ...projects[idx], ...data }
  saveProjects(userId, projects)
  return projects[idx]
}

export function deleteProject(userId, projectId) {
  const projects = getProjects(userId)
  const filtered = projects.filter((p) => p._id !== projectId)
  if (filtered.length === projects.length) throw new Error('Project not found')
  saveProjects(userId, filtered)
}

// Tasks
export function createTask(userId, projectId, data) {
  const projects = getProjects(userId)
  const pIdx = projects.findIndex((p) => p._id === projectId)
  if (pIdx < 0) throw new Error('Project not found')
  const task = {
    _id: id(),
    title: data.title,
    description: data.description || '',
    status: data.status || 'todo',
    priority: data.priority || 'medium',
    dueDate: data.dueDate || null,
    project: projectId,
    assignedTo: null,
  }
  projects[pIdx].tasks = projects[pIdx].tasks || []
  projects[pIdx].tasks.push(task)
  saveProjects(userId, projects)
  return task
}

export function updateTask(userId, projectId, taskId, data) {
  const projects = getProjects(userId)
  const project = projects.find((p) => p._id === projectId)
  if (!project) throw new Error('Project not found')
  const tasks = project.tasks || []
  const tIdx = tasks.findIndex((t) => t._id === taskId)
  if (tIdx < 0) throw new Error('Task not found')
  tasks[tIdx] = { ...tasks[tIdx], ...data }
  saveProjects(userId, projects)
  return tasks[tIdx]
}

export function deleteTask(userId, projectId, taskId) {
  const projects = getProjects(userId)
  const project = projects.find((p) => p._id === projectId)
  if (!project) throw new Error('Project not found')
  project.tasks = (project.tasks || []).filter((t) => t._id !== taskId)
  saveProjects(userId, projects)
}
