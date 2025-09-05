import { defineStore } from 'pinia'
import { getLikedPlaylists, likePlaylist, unlikePlaylist } from '@/api/system'
import { ElMessage } from 'element-plus'
import coverImg from '@/assets/cover.png'

interface FavoritePlaylist {
  id: number
  name: string
  coverImgUrl: string
}

export const useFavoriteStore = defineStore('favorite', {
  state: () => ({
    favoritePlaylists: [] as FavoritePlaylist[],
    loading: false,
  }),

  actions: {
    // 获取收藏的歌单列表 - 使用新接口
    async getFavoritePlaylists() {
      try {
        this.loading = true
        const res = await getLikedPlaylists({
          current: 1,
          size: 50,
        })
        if (res.code === 200 && res.data) {
          this.favoritePlaylists = res.data.records.map((item) => ({
            id: item.id,
            name: item.name,
            coverImgUrl: item.coverUrl ?? coverImg,
          }))
        }
      } catch (error) {
        ElMessage.error('获取收藏歌单失败')
      } finally {
        this.loading = false
      }
    },

    // 收藏歌单 - 使用新接口
    async collectPlaylist(playlistId: number) {
      try {
        const res = await likePlaylist(playlistId)
        if (res.code === 200) {
          ElMessage.success('收藏成功')
          // 重新获取收藏列表
          this.getFavoritePlaylists()
          return true
        }
        return false
      } catch (error) {
        ElMessage.error('收藏失败')
        return false
      }
    },

    // 取消收藏歌单 - 使用新接口
    async cancelCollectPlaylist(playlistId: number) {
      try {
        const res = await unlikePlaylist(playlistId)
        if (res.code === 200) {
          ElMessage.success('取消收藏成功')
          // 重新获取收藏列表
          this.getFavoritePlaylists()
          return true
        }
        return false
      } catch (error) {
        ElMessage.error('取消收藏失败')
        return false
      }
    },

    // 清空收藏歌单列表
    clearFavoritePlaylists() {
      this.favoritePlaylists = []
    },
  },
})
