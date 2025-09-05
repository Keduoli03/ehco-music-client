import { defineStore } from 'pinia'
import piniaPersistConfig from '@/stores/helper/persist'
import { trackListData } from '@/mock'
import { AudioState, trackModel } from '@/stores/interface'
import { Song } from '@/api/interface'
/**
 * 音频
 */
export const AudioStore = defineStore({
  id: 'AudioStore',
  state: (): AudioState => ({
    // 歌曲缓存
    trackList: trackListData,
    // 当前播放歌曲索引
    currentSongIndex: 0,
    // 音量
    volume: 50,
    // 音质
    quality: 'exhigh',
    currentPageSongs: [], // 当前页面的歌曲列表
  }),
  actions: {
    //set AudioStore
    setAudioStore<T extends keyof AudioState>(key: T, value: AudioState[T]) {
      this[key] = value
    },
    // 新增歌曲或歌曲数组到 trackList
    addTracks(newTracks: trackModel | trackModel[]) {
      // 将参数归一化为数组
      const tracksToAdd = Array.isArray(newTracks) ? newTracks : [newTracks]

      // 如果只有一首歌曲，检查是否已存在
      if (tracksToAdd.length === 1) {
        const track = tracksToAdd[0]
        const existingIndex = this.trackList.findIndex(
          (existingTrack: { id: string }) => existingTrack.id === track.id
        )

        if (existingIndex !== -1) {
          // 如果歌曲已存在，直接跳转到该歌曲
          this.currentSongIndex = existingIndex
          return
        }
      }

      // 收集现有歌曲的ID
      const existingIds = new Set(
        this.trackList.map((track: { id: any }) => track.id)
      )

      // 添加新歌曲
      for (const track of tracksToAdd) {
        if (!existingIds.has(track.id)) {
          this.trackList.push(track)
        }
      }

      // 设置当前播放索引为第一首新添加的歌曲
      if (tracksToAdd.length > 0) {
        const firstNewTrackIndex = this.trackList.findIndex(
          (track: { id: string }) => track.id === tracksToAdd[0].id
        )
        if (firstNewTrackIndex !== -1) {
          this.currentSongIndex = firstNewTrackIndex
        }
      }
    },
    // 删除指定歌曲
    deleteTrack(id: number | string) {
      const targetIndex = this.trackList.findIndex(
        (track: { id: string | number }) =>
          track.id.toString() === id.toString()
      )

      if (targetIndex === -1) return // 歌曲不存在，直接返回

      // 删除歌曲
      this.trackList = this.trackList.filter(
        (track: { id: string | number }) =>
          track.id.toString() !== id.toString()
      )

      // 处理当前播放索引
      if (this.trackList.length === 0) {
        // 如果播放列表为空，重置索引
        this.currentSongIndex = 0
      } else if (targetIndex < this.currentSongIndex) {
        // 如果删除的歌曲在当前播放歌曲之前，索引需要减1
        this.currentSongIndex = this.currentSongIndex - 1
      } else if (targetIndex === this.currentSongIndex) {
        // 如果删除的是当前播放的歌曲
        if (this.currentSongIndex >= this.trackList.length) {
          // 如果当前索引超出范围（删除的是最后一首），调整到最后一首
          this.currentSongIndex = this.trackList.length - 1
        }
        // 如果删除的不是最后一首，索引保持不变，会自动播放下一首
      }
      // 如果删除的歌曲在当前播放歌曲之后，索引不需要改变
    },
    // 设置当前页面的歌曲列表
    setCurrentPageSongs(songs: Song[]) {
      this.currentPageSongs = songs
    },
  },
  persist: piniaPersistConfig('AudioStore'),
})
