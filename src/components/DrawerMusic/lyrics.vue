<template>
  <div
    ref="lyricsContainer"
    class="lyrics-container h-full overflow-y-auto overflow-x-hidden px-4 py-6"
  >
    <!-- 搜索歌词按钮 -->
    <div class="mb-4 text-center">
      <el-button
        type="primary"
        size="small"
        @click="searchLyrics"
        :loading="isSearching"
        :disabled="!currentTrack.title"
      >
        <Icon icon="mdi:magnify" class="mr-1" />
        搜索歌词
      </el-button>
    </div>

    <!-- 歌曲选择对话框 -->
    <el-dialog
      v-model="showSongList"
      title="选择歌曲"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="max-h-96 overflow-y-auto">
        <div
          v-for="(song, index) in searchResults"
          :key="index"
          class="p-3 border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
          @click="selectSong(index + 1)"
        >
          <div class="font-medium text-gray-800">{{ song.title }}</div>
          <div class="text-sm text-gray-500">{{ song.artist }}</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="showSongList = false">取消</el-button>
      </template>
    </el-dialog>

    <div
      v-if="!currentLyrics || !currentLyrics.lines.length"
      class="text-center text-gray-500 mt-20"
    >
      <div class="text-lg">{{ currentLyrics?.remark || '暂无歌词' }}</div>
    </div>

    <div v-else class="lyrics-content">
      <div
        v-for="(line, index) in currentLyrics.lines"
        :key="index"
        :ref="(el) => setLyricRef(el as HTMLElement, index)"
        :class="[
          'lyric-line text-center py-2 px-4 rounded-lg transition-all duration-300 cursor-pointer',
          {
            'text-primary font-semibold text-lg bg-primary/10':
              index === currentLyricIndex,
            'text-gray-600 hover:text-gray-800': index !== currentLyricIndex,
          },
        ]"
        @click="seekToLyric(line.time)"
      >
        {{ line.lrc }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import { ref, watch, nextTick } from 'vue'
import { Icon } from '@iconify/vue'
import { ElDialog, ElButton, ElMessage } from 'element-plus'

// 定义组件名称以符合Vue多词组件名规范
defineOptions({
  name: 'LyricsDisplay',
})

const {
  currentLyrics,
  currentLyricIndex,
  audioElement,
  currentTrack,
  loadLyrics,
} = useAudioPlayer()

// 容器和歌词行的引用
const lyricsContainer = ref<HTMLElement>()
const lyricRefs = ref<(HTMLElement | null)[]>([])

// 搜索相关状态
const isSearching = ref(false)
const showSongList = ref(false)
const searchResults = ref<Array<{ title: string; artist: string }>>([])

// 设置歌词行引用
const setLyricRef = (el: HTMLElement | null, index: number) => {
  if (el) {
    lyricRefs.value[index] = el
  }
}

// 搜索歌词
const searchLyrics = async () => {
  if (!currentTrack.value.title) {
    ElMessage.warning('当前没有播放歌曲')
    return
  }

  isSearching.value = true
  try {
    const response = await fetch(
      `https://www.hhlqilongzhu.cn/api/dg_geci.php?msg=${encodeURIComponent(currentTrack.value.title)}&n=&type=`
    )
    const text = await response.text()

    if (text.trim()) {
      // 解析返回的歌曲列表
      const lines = text.trim().split('\n')
      searchResults.value = lines.map((line) => {
        const match = line.match(/^\d+\.(.+?)\s+--\s+(.+)$/)
        if (match) {
          return {
            title: match[1].trim(),
            artist: match[2].trim(),
          }
        }
        return {
          title: line,
          artist: '未知艺术家',
        }
      })

      if (searchResults.value.length > 0) {
        showSongList.value = true
      } else {
        ElMessage.info('未找到相关歌曲')
      }
    } else {
      ElMessage.info('未找到相关歌曲')
    }
  } catch (error) {
    console.error('搜索歌词失败:', error)
    ElMessage.error('搜索歌词失败，请稍后重试')
  } finally {
    isSearching.value = false
  }
}

// 选择歌曲并获取歌词
const selectSong = async (songNumber: number) => {
  showSongList.value = false
  isSearching.value = true

  try {
    const response = await fetch(
      `https://www.hhlqilongzhu.cn/api/dg_geci.php?msg=${encodeURIComponent(currentTrack.value.title)}&n=${songNumber}&type=2`
    )
    const lyricsText = await response.text()

    if (lyricsText.trim()) {
      // 使用现有的loadLyrics方法解析歌词
      loadLyrics(lyricsText)
      ElMessage.success('歌词加载成功')
    } else {
      ElMessage.info('该歌曲暂无歌词')
    }
  } catch (error) {
    console.error('获取歌词失败:', error)
    ElMessage.error('获取歌词失败，请稍后重试')
  } finally {
    isSearching.value = false
  }
}

// 监听当前歌词索引变化，自动滚动到当前歌词
watch(
  currentLyricIndex,
  async (newIndex) => {
    if (newIndex >= 0 && lyricsContainer.value && lyricRefs.value[newIndex]) {
      await nextTick()

      const container = lyricsContainer.value
      const currentLyricEl = lyricRefs.value[newIndex]

      if (currentLyricEl) {
        // 计算滚动位置，让当前歌词显示在容器中央
        const containerHeight = container.clientHeight
        const lyricTop = currentLyricEl.offsetTop
        const lyricHeight = currentLyricEl.clientHeight

        // 滚动到当前歌词，使其居中显示
        const scrollTop = lyricTop - containerHeight / 2 + lyricHeight / 2

        container.scrollTo({
          top: Math.max(0, scrollTop),
          behavior: 'smooth',
        })
      }
    }
  },
  { immediate: true }
)

// 点击歌词跳转到对应时间
const seekToLyric = (time: number) => {
  if (audioElement.value) {
    audioElement.value.currentTime = time / 1000
  }
}
</script>

<style scoped>
.lyrics-container {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

/* 隐藏 Webkit 浏览器的滚动条 */
.lyrics-container::-webkit-scrollbar {
  display: none;
}

.lyric-line {
  line-height: 1.8;
  margin: 8px 0;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.lyrics-content {
  padding-bottom: 200px;
}
</style>
