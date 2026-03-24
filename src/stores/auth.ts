import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface UserInfo {
  username: string
  nickname: string
  avatar: string
  roles: string[]
  email?: string
}

export const useAuthStore = defineStore(
  'auth',
  () => {
    const token = ref<string | null>(localStorage.getItem('token'))
    const userInfo = ref<UserInfo>({
      username: 'admin',
      nickname: 'Admin User',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
      roles: ['admin'],
      email: 'admin@vue-admin.com'
    })

    function setToken(newToken: string) {
      token.value = newToken
      localStorage.setItem('token', newToken)
    }

    function setUserInfo(info: UserInfo) {
      userInfo.value = info
    }

    function logout() {
      token.value = null
      localStorage.removeItem('token')
    }

    function resetAuth() {
      token.value = null
      userInfo.value = {
        username: '',
        nickname: '',
        avatar: '',
        roles: [],
        email: ''
      }
      localStorage.removeItem('token')
    }

    return {
      token,
      userInfo,
      setToken,
      setUserInfo,
      logout,
      resetAuth
    }
  },
  {
    persist: false
  }
)
