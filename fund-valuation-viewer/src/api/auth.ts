export interface User {
  username: string
  password: string
}

export interface Portfolio {
  id: string
  name: string
  items: PortfolioItem[]
}

export interface PortfolioItem {
  code: string
  name: string
  buyAmount: number
  currentNetValue?: string
  profit?: number
  changePercent?: string
}

export interface UserData {
  username: string
  portfolios: Portfolio[]
}

const USERS_KEY = 'fund_valuation_users'
const CURRENT_USER_KEY = 'fund_valuation_current_user'
const USER_DATA_PREFIX = 'fund_valuation_data_'

export const auth = {
  getUsers(): User[] {
    const users = localStorage.getItem(USERS_KEY)
    return users ? JSON.parse(users) : []
  },

  saveUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  },

  register(username: string, password: string): boolean {
    const users = this.getUsers()
    if (users.find(u => u.username === username)) {
      return false
    }
    users.push({ username, password })
    this.saveUsers(users)
    this.createUserData(username)
    return true
  },

  login(username: string, password: string): boolean {
    const users = this.getUsers()
    const user = users.find(u => u.username === username && u.password === password)
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, username)
      return true
    }
    return false
  },

  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY)
  },

  getCurrentUser(): string | null {
    return localStorage.getItem(CURRENT_USER_KEY)
  },

  isLoggedIn(): boolean {
    return !!this.getCurrentUser()
  },

  createUserData(username: string): void {
    const userData: UserData = {
      username,
      portfolios: []
    }
    localStorage.setItem(`${USER_DATA_PREFIX}${username}`, JSON.stringify(userData))
  },

  getUserData(username: string): UserData | null {
    const data = localStorage.getItem(`${USER_DATA_PREFIX}${username}`)
    return data ? JSON.parse(data) : null
  },

  saveUserData(username: string, userData: UserData): void {
    localStorage.setItem(`${USER_DATA_PREFIX}${username}`, JSON.stringify(userData))
  },

  getCurrentUserData(): UserData | null {
    const username = this.getCurrentUser()
    return username ? this.getUserData(username) : null
  },

  saveCurrentUserData(userData: UserData): void {
    const username = this.getCurrentUser()
    if (username) {
      this.saveUserData(username, userData)
    }
  }
}
