<script setup lang="ts">
import type { SongDetail } from '@/api/interface'
import { ref, watch, provide } from 'vue'
import { getSongDetail } from '@/api/system'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import DrawerMusicLeft from './left.vue'
import DrawerMusicRight from './right.vue'

const songDetail = ref<SongDetail | null>(null)

// 提供给子组件
provide('songDetail', songDetail)

const { currentTrack, loadLyrics } = useAudioPlayer()

// 监听当前歌曲变化，获取歌曲详情和歌词
watch(
  () => currentTrack.value.id,
  async (newId) => {
    if (newId && newId !== '0') {
      try {
        const res = await getSongDetail(Number(newId))
        if (res.code === 200 && res.data) {
          // 转换后端数据格式为前端SongDetail格式
          const convertedSongDetail: SongDetail = {
            songId: res.data.id,
            songName: res.data.songName,
            artistName: res.data.singerName,
            album: res.data.albumName || '未知专辑',
            lyric: res.data.lyrics || null,
            duration: res.data.duration.toString(),
            coverUrl: res.data.coverUrl,
            audioUrl: res.data.playUrl,
            releaseTime: res.data.releaseDate,
            likeStatus: res.data.likeStatus === 1,
            comments: [], // 评论需要单独获取
          }

          songDetail.value = convertedSongDetail

          // 加载歌词
          if (res.data.lyrics) {
            loadLyrics(res.data.lyrics)
          } else {
            loadLyrics('')
          }
        }
      } catch (error) {
        console.error('获取歌曲详情失败:', error)
      }
    }
  },
  { immediate: true }
)
</script>

<template>
  <div class="drawer-music flex h-full">
    <!-- 左侧：歌曲信息和控制 -->
    <div class="flex-1">
      <DrawerMusicLeft />
    </div>

    <!-- 右侧：歌词和评论 -->
    <div class="flex-1">
      <DrawerMusicRight />
    </div>
  </div>
</template>

<style scoped>
.drawer-music {
  background: var(--el-bg-color);
}
</style>
