import { defineStore } from 'pinia'

// 定义权限常量
export const PERMISSIONS = {
  // 系统管理员权限
  ADMIN: {
    role: 'admin',
    permissions: [
      'announcement.view',
      'announcement.create',
      'announcement.edit',
      'announcement.delete',
      'announcement.publish',
      'category.manage'
    ]
  },
  // 安全运维人员权限
  OPERATOR: {
    role: 'operator',
    permissions: [
      'announcement.view',
      'announcement.create',
      'announcement.edit',
      'announcement.publish'
    ]
  },
  // 普通用户权限
  USER: {
    role: 'user',
    permissions: [
      'announcement.view'
    ]
  }
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('user') || '{"username":"","role":""}'),
    permissions: []
  }),

  getters: {
    // 获取用户角色
    userRole: (state) => state.userInfo.role,
    
    // 判断是否有某个权限
    hasPermission: (state) => (permission) => {
      return state.permissions.includes(permission)
    },
    
    // 判断是否为管理员
    isAdmin: (state) => state.userInfo.role === 'admin',
    
    // 判断是否为运维人员
    isOperator: (state) => state.userInfo.role === 'operator'
  },

  actions: {
    // 设置用户信息
    setUserInfo(userInfo) {
      this.userInfo = userInfo
      this.updatePermissions()
      localStorage.setItem('user', JSON.stringify(userInfo))
    },

    // 设置 token
    setToken(token) {
      this.token = token
      localStorage.setItem('token', token)
    },

    // 更新用户权限
    updatePermissions() {
      const rolePermissions = PERMISSIONS[this.userInfo.role.toUpperCase()]
      this.permissions = rolePermissions ? rolePermissions.permissions : []
    },

    // 模拟登录
    async login(username, password) {
      try {
        // 模拟用户角色分配
        let role = 'user'
        if (username === 'admin') {
          role = 'admin'
        } else if (username === 'operator') {
          role = 'operator'
        }

        const userInfo = {
          username,
          role
        }

        this.setUserInfo(userInfo)
        this.setToken('mock-token-' + Date.now())

        return userInfo
      } catch (error) {
        console.error('登录失败:', error)
        throw error
      }
    },

    // 退出登录
    logout() {
      this.token = ''
      this.userInfo = { username: '', role: '' }
      this.permissions = []
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
})
