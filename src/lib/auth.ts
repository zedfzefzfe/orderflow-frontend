// Production always talks to the Railway backend; VITE_API_URL overrides only in dev.
const API_URL = import.meta.env.PROD
  ? 'https://orderflow-backend-production-9d9d.up.railway.app'
  : (import.meta.env.VITE_API_URL || 'http://localhost:3001')
const TOKEN_KEY = 'orderflow_token'

export interface AuthUser {
  id: string
  email: string
  businessId?: string
  role?: string
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

/** Read the user out of a JWT payload without verifying the signature. */
export function decodeUser(token: string | null): AuthUser | null {
  if (!token) return null
  try {
    const part = token.split('.')[1]
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    )
    const payload = JSON.parse(json)
    if (payload.exp && Date.now() >= payload.exp * 1000) return null
    return {
      id: payload.userId,
      email: payload.email,
      businessId: payload.businessId,
      role: payload.role,
    }
  } catch {
    return null
  }
}

async function postJson(path: string, body: unknown) {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Une erreur est survenue')
  return data
}

export async function loginRequest(email: string, password: string): Promise<AuthUser> {
  const data = await postJson('/api/auth/login', { email, password })
  setToken(data.token)
  return data.user
}

export async function registerRequest(params: {
  email: string
  password: string
  boutiqueName?: string
  whatsappNumber?: string
}): Promise<AuthUser> {
  const data = await postJson('/api/auth/register', params)
  setToken(data.token)
  return data.user
}
