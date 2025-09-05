import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  watch,
  type Ref,
  type ComputedRef,
} from 'vue'
import { AudioStore } from '@/stores/modules/audio'
import { trackModel } from '@/stores/interface'
import { defaultSong } from '@/mock'
import { ElNotification } from 'element-plus'
import { PlayMode } from './interface'
import { parseLyrics, type LyricLine } from '@/utils/parsedLyrics'
import { getSongDetail } from '@/api/system' // 添加导入

interface AudioPlayer {
  isPlaying: Ref<boolean>
  currentTrack: ComputedRef<trackModel>
  currentTime: Ref<number>
  duration: Ref<number>
  volume: Ref<number>
  currentLyrics: Ref<{ lines: LyricLine[]; remark?: string } | null>
  currentLyricIndex: Ref<number>
  audioElement: Ref<HTMLAudioElement | null>
  play: () => void
  pause: () => void
  nextTrack: () => void
  prevTrack: () => void
  seek: (time: number) => void
  togglePlayPause: () => void
  setVolume: (volume: number) => void
  setPlayMode: (mode: PlayMode) => void
  loadTrack: () => Promise<void>
  loadLyrics: (lyricsText: string) => void
  updateCurrentLyricIndex: (newTime?: number) => void
}

export const AudioPlayer = () => {
  const audioStore = AudioStore()
  const audioElement = ref<HTMLAudioElement | null>(null)
  const isPlaying = ref(false)
  const volume = ref()
  const playMode = ref<PlayMode>('order')

  // 歌词相关状态
  const currentLyrics = ref<{ lines: LyricLine[]; remark?: string } | null>(
    null
  )
  const currentLyricIndex = ref(0)

  // 当前播放的歌曲
  const currentTrack = computed<trackModel>(
    () => audioStore.trackList[audioStore.currentSongIndex] || defaultSong
  )
  const currentTime = ref(0)
  const duration = ref(0)

  // 加载歌词
  const loadLyrics = (lyricsText: string) => {
    if (!lyricsText || lyricsText.trim() === '') {
      currentLyrics.value = { lines: [], remark: '暂无歌词' }
      return
    }

    try {
      const parsedLyrics = parseLyrics(lyricsText)
      currentLyrics.value = {
        lines: parsedLyrics,
        remark: parsedLyrics.length === 0 ? '暂无歌词' : undefined,
      }
      currentLyricIndex.value = 0
    } catch (error) {
      console.error('歌词解析失败:', error)
      currentLyrics.value = { lines: [], remark: '歌词解析失败' }
    }
  }

  // 更新当前歌词索引
  const updateCurrentLyricIndex = (newTime: number = currentTime.value) => {
    if (!currentLyrics.value?.lines || currentLyrics.value.lines.length === 0)
      return

    const lyrics = currentLyrics.value.lines
    const currentTimeMs = newTime * 1000

    // 找到当前时间对应的歌词行
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (currentTimeMs >= lyrics[i].time) {
        currentLyricIndex.value = i
        break
      }
    }
  }

  // 播放
  const play = () => {
    if (audioElement.value) {
      audioElement.value.play()
      isPlaying.value = true
    }
  }

  // 暂停
  const pause = () => {
    if (audioElement.value) {
      audioElement.value.pause()
      isPlaying.value = false
    }
  }

  // 下一首
  const nextTrack = () => {
    let nextIndex: number
    const currentIndex = audioStore.currentSongIndex
    const trackListLength = audioStore.trackList.length

    switch (playMode.value) {
      case 'shuffle':
        nextIndex = Math.floor(Math.random() * trackListLength)
        break
      case 'single':
        nextIndex = currentIndex
        break
      case 'loop':
      case 'order':
      default:
        nextIndex = (currentIndex + 1) % trackListLength
        break
    }

    audioStore.setAudioStore('currentSongIndex', nextIndex)
    loadTrack()
  }

  // 上一首
  const prevTrack = () => {
    let prevIndex: number
    const currentIndex = audioStore.currentSongIndex
    const trackListLength = audioStore.trackList.length

    switch (playMode.value) {
      case 'shuffle':
        prevIndex = Math.floor(Math.random() * trackListLength)
        break
      case 'single':
        prevIndex = currentIndex
        break
      case 'loop':
      case 'order':
      default:
        prevIndex = (currentIndex - 1 + trackListLength) % trackListLength
        break
    }

    audioStore.setAudioStore('currentSongIndex', prevIndex)
    loadTrack()
  }

  // 跳转到指定时间
  const seek = (time: number) => {
    if (audioElement.value) {
      audioElement.value.currentTime = time
      currentTime.value = time
      updateCurrentLyricIndex(time)
    }
  }

  // 加载歌曲
  const loadTrack = async () => {
    // 检查播放列表是否为空
    if (audioStore.trackList.length === 0) {
      // 播放列表为空时，停止播放并清空音频
      pause()
      if (audioElement.value) {
        audioElement.value.src = ''
        audioElement.value.load()
      }
      // 清空歌词
      currentLyrics.value = null
      currentLyricIndex.value = 0
      return
    }

    if (audioElement.value && currentTrack.value.url) {
      const wasPlaying = isPlaying.value
      pause()

      // 直接使用完整的URL，不需要拼接urlV1
      audioElement.value.src = currentTrack.value.url
      audioElement.value.load()

      // 清空歌词
      currentLyrics.value = null
      currentLyricIndex.value = 0

      // 获取歌曲详情和歌词
      try {
        const songId = parseInt(currentTrack.value.id)
        const detailRes = await getSongDetail(songId)

        if (detailRes.code === 200 && detailRes.data && detailRes.data.lyrics) {
          // 加载歌词
          loadLyrics(detailRes.data.lyrics)
        }
      } catch (error) {
        console.error('获取歌曲详情失败:', error)
      }

      if (wasPlaying) {
        audioElement.value.addEventListener(
          'canplay',
          () => {
            play()
          },
          { once: true }
        )
      }
    }
  }

  // 更新播放时间
  const updateTime = () => {
    if (audioElement.value) {
      currentTime.value = audioElement.value.currentTime
      updateCurrentLyricIndex()
    }
  }

  // 更新总时长
  const onLoadedMetadata = () => {
    if (audioElement.value) {
      duration.value = audioElement.value.duration
    }
  }

  // 切换播放/暂停状态
  const togglePlayPause = () => {
    if (isPlaying.value) {
      pause()
    } else {
      play()
    }
  }

  // 设置音量
  const setVolume = (newVolume: number) => {
    if (audioElement.value) {
      volume.value = newVolume
      audioStore.setAudioStore('volume', newVolume)
      audioElement.value.volume = newVolume / 100
    }
  }

  // 设置播放模式
  const setPlayMode = (mode: PlayMode) => {
    playMode.value = mode
    const modeText = {
      order: '顺序播放',
      shuffle: '随机播放',
      loop: '列表循环',
      single: '单曲循环',
    }
    ElNotification({
      title: '播放模式',
      message: `已切换为${modeText[mode]}`,
      type: 'success',
    })
  }

  // 监听播放时间变化，更新歌词索引
  watch(currentTime, (newTime) => {
    updateCurrentLyricIndex(newTime)
  })

  // 组件挂载时初始化音频元素
  onMounted(() => {
    // 创建空的音频元素，不设置初始URL
    audioElement.value = new Audio()
    volume.value = audioStore.volume || 50
    audioElement.value.volume = volume.value / 100

    // 添加事件监听器
    audioElement.value.addEventListener('timeupdate', updateTime)
    audioElement.value.addEventListener('ended', nextTrack)
    audioElement.value.addEventListener('loadedmetadata', onLoadedMetadata)

    // 如果有当前歌曲且有URL，则加载
    if (currentTrack.value && currentTrack.value.url) {
      loadTrack()
    }
  })

  // 组件卸载时移除事件监听器
  onUnmounted(() => {
    if (audioElement.value) {
      audioElement.value.removeEventListener('timeupdate', updateTime)
      audioElement.value.removeEventListener('ended', nextTrack)
      audioElement.value.removeEventListener('loadedmetadata', onLoadedMetadata)
    }
  })

  return {
    isPlaying,
    currentTrack,
    currentTime,
    duration,
    volume,
    currentLyrics,
    currentLyricIndex,
    audioElement,
    play,
    pause,
    nextTrack,
    prevTrack,
    seek,
    togglePlayPause,
    setVolume,
    setPlayMode,
    loadTrack,
    loadLyrics,
    updateCurrentLyricIndex,
  }
}

export const useAudioPlayer = (): AudioPlayer => {
  const audioPlayer = inject<AudioPlayer>('audioPlayer')
  if (!audioPlayer) {
    throw new Error('useAudioPlayer must be used within a provider')
  }
  return audioPlayer
}
