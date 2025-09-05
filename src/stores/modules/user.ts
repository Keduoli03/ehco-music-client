import { defineStore } from 'pinia'
import piniaPersistConfig from '@/stores/helper/persist'
import {
  login,
  logout,
  getUserInfo,
  getLikedSongIds,
  likeSong,
  unlikeSong,
} from '@/api/system'
import { AudioStore } from './audio'

interface UserInfo {
  userId?: number
  username?: string
  nickname?: string
  phone?: string
  email?: string
  avatarUrl?: string
  introduction?: string
  token?: string
}

// 扩展的用户状态接口，包含喜欢的歌曲ID
interface ExtendedUserState {
  userInfo: UserInfo
  isLoggedIn: boolean
  likedSongIds: Set<number> // 用户喜欢的歌曲ID列表
}

/**
 * 用户信息
 */
export const UserStore = defineStore('UserStore', {
  state: (): ExtendedUserState => ({
    userInfo: {} as UserInfo,
    isLoggedIn: false,
    likedSongIds: new Set<number>(),
  }),
  actions: {
    // 设置用户信息
    // 设置用户信息
    setUserInfo(userInfo: any, token?: string) {
      this.userInfo = {
        userId: userInfo.id,
        username: userInfo.userName,
        nickname: userInfo.nickName,
        phone: userInfo.phone,
        email: userInfo.email,
        avatarUrl: userInfo.avatarUrl,
        introduction: userInfo.introduction,
        token: token,
      }
      this.isLoggedIn = true
    },
    // 更新头像
    updateUserAvatar(avatarUrl: string) {
      if (this.userInfo) {
        this.userInfo.avatarUrl = avatarUrl
      }
    },
    // 清除用户信息
    clearUserInfo() {
      this.userInfo = {}
      this.isLoggedIn = false
      this.likedSongIds.clear() // 清空喜欢的歌曲ID

      // 清空所有歌曲的喜欢状态
      const audioStore = AudioStore()
      // 清空播放列表中的喜欢状态
      audioStore.trackList.forEach((track) => {
        track.likeStatus = 0
      })
      // 清空当前页面歌曲列表中的喜欢状态
      if (audioStore.currentPageSongs) {
        audioStore.currentPageSongs.forEach((song) => {
          song.likeStatus = 0
        })
      }
    },
    // 用户登录
    // 用户登录
    async userLogin(loginData: { usernameOrEmail: string; password: string }) {
      try {
        const response = await login(loginData)
        if (response.code === 200) {
          // 登录成功，先强制清除旧token
          localStorage.removeItem('token')
          this.clearUserInfo()

          // 等待一下确保清除完成
          await new Promise((resolve) => setTimeout(resolve, 100))

          // 保存新token
          const token = response.data
          localStorage.setItem('token', token)

          // 验证token是否正确保存
          const savedToken = localStorage.getItem('token')
          console.log('保存的token:', savedToken === token ? '成功' : '失败')

          // 获取用户信息
          const userInfoResponse = await getUserInfo()
          if (userInfoResponse.code === 200) {
            this.setUserInfo(userInfoResponse.data, token)
            // 登录成功后初始化喜欢的歌曲列表
            await this.initLikedSongs()
            return { success: true, message: '登录成功' }
          } else {
            return { success: false, message: userInfoResponse.msg }
          }
        } else {
          return { success: false, message: response.msg }
        }
      } catch (error: any) {
        return { success: false, message: error.message || '登录失败' }
      }
    },
    // 用户退出
    async userLogout() {
      try {
        const response = await logout()
        localStorage.removeItem('token')
        this.clearUserInfo()
        if (response.code === 200) {
          return { success: true, message: '退出成功' }
        }
        return { success: false, message: response.msg }
      } catch (error: any) {
        return { success: false, message: error.message || '退出失败' }
      }
    },

    // 初始化喜欢的歌曲ID列表
    async initLikedSongs() {
      try {
        const result = await getLikedSongIds()
        if (result.code === 200) {
          this.likedSongIds = new Set(result.data)
        }
      } catch (error) {
        console.error('获取喜欢歌曲列表失败:', error)
      }
    },

    // 添加检查并初始化方法
    async checkAndInitLikedSongs() {
      if (this.isLoggedIn && this.likedSongIds.size === 0) {
        await this.initLikedSongs()
      }
    },

    // 喜欢歌曲
    // 修改isLiked方法，确保likedSongIds始终是Set类型
    isLiked(songId: number): boolean {
      // 确保likedSongIds是Set类型
      if (!(this.likedSongIds instanceof Set)) {
        this.likedSongIds = new Set(
          Array.isArray(this.likedSongIds) ? this.likedSongIds : []
        )
      }
      return this.likedSongIds.has(songId)
    },

    // 同样修改likeSong和unlikeSong方法
    async likeSong(songId: number) {
      try {
        const result = await likeSong(songId)
        if (result.code === 200) {
          // 确保likedSongIds是Set类型
          if (!(this.likedSongIds instanceof Set)) {
            this.likedSongIds = new Set(
              Array.isArray(this.likedSongIds) ? this.likedSongIds : []
            )
          }
          this.likedSongIds.add(songId)
        }
        return result
      } catch (error) {
        console.error('喜欢歌曲失败:', error)
        throw error
      }
    },

    async unlikeSong(songId: number) {
      try {
        const result = await unlikeSong(songId)
        if (result.code === 200) {
          // 确保likedSongIds是Set类型
          if (!(this.likedSongIds instanceof Set)) {
            this.likedSongIds = new Set(
              Array.isArray(this.likedSongIds) ? this.likedSongIds : []
            )
          }
          this.likedSongIds.delete(songId)
        }
        return result
      } catch (error) {
        console.error('取消喜欢歌曲失败:', error)
        throw error
      }
    },
  },
  persist: {
    ...piniaPersistConfig('UserStore'),
    serializer: {
      serialize: (state) => {
        return JSON.stringify({
          ...state,
          likedSongIds: Array.from(state.likedSongIds),
        })
      },
      deserialize: (value) => {
        const parsed = JSON.parse(value)
        return {
          ...parsed,
          likedSongIds: new Set(parsed.likedSongIds || []),
        }
      },
    },
  },
})
