<script setup lang="ts">
import { getPlaylistDetail, getPlaylistSongs } from '@/api/system'
import type { Song } from '@/api/interface'
import coverImg from '@/assets/cover.png'
import { usePlaylistStore } from '@/stores/modules/playlist'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { ElMessage } from 'element-plus'
import { UserStore } from '@/stores/modules/user'
import { formatArtistName } from '@/utils'

// 添加组件名称
defineOptions({
  name: 'PlaylistDetail',
})

const route = useRoute()
const audui = AudioStore()
const playlistStore = usePlaylistStore()
const favoriteStore = useFavoriteStore()
const userStore = UserStore()
const playlist = computed(() => playlistStore.playlist)
const songs = computed(() => playlistStore.songs)
const { loadTrack, play } = useAudioPlayer()

// 添加激活的选项卡变量
const activeTab = ref('songs')

// 计算当前歌单是否已收藏
const isCollected = computed(() => {
  const playlistId = Number(route.params.id)
  return favoriteStore.favoritePlaylists.some((item) => item.id === playlistId)
})

// 收藏/取消收藏歌单
const toggleCollect = async () => {
  try {
    const playlistId = Number(route.params.id)
    if (isCollected.value) {
      await favoriteStore.cancelCollectPlaylist(playlistId)
    } else {
      await favoriteStore.collectPlaylist(playlistId)
    }
  } catch {
    ElMessage.error('操作失败')
  }
}

const songsLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const totalSongs = ref(0)

const handlePlayAll = async () => {
  audui.setAudioStore('trackList', [])

  if (!songs.value.length) return

  const result = songs.value.map((song) => ({
    id: song.songId.toString(),
    title: song.songName,
    artist: song.artistName,
    album: song.album,
    cover: song.coverUrl || coverImg,
    url: song.audioUrl,
    duration: parseFloat(song.duration) * 1000,
    likeStatus: song.likeStatus,
  }))

  audui.setAudioStore('trackList', result)
  audui.setAudioStore('currentSongIndex', 0)
  await loadTrack()
  play()
}

// 获取歌单歌曲列表 - 重命名为 fetchSongs
const fetchSongs = async () => {
  const playlistId = Number(route.params.id)
  if (!playlistId) return
  songsLoading.value = true
  try {
    const res = await getPlaylistSongs({
      playlistId: playlistId.toString(), // 转换为字符串类型
      current: currentPage.value,
      size: pageSize.value,
      orderBy: 'addTime', // 使用接口允许的值
      orderDirection: 'desc',
    })

    if (res.code === 200 && res.data) {
      // 转换歌曲数据为 Song 类型
      const convertedSongs: Song[] = res.data.records.map((song) => ({
        songId: song.songId,
        songName: song.songName,
        artistName: formatArtistName(song.singerName),
        album: song.albumName || '未知专辑',
        duration: song.duration.toString(),
        coverUrl: song.coverUrl || coverImg,
        audioUrl: song.playUrl || '',
        likeStatus: userStore.isLiked(song.songId) ? 1 : 0, // 使用 userStore 判断收藏状态
        releaseTime: song.releaseDate || '',
      }))

      playlistStore.setSongs(convertedSongs)
      totalSongs.value = res.data.total

      // 更新歌单信息中的歌曲数量
      if (playlistStore.playlist) {
        playlistStore.setPlaylistInfo({
          ...playlistStore.playlist,
          trackCount: res.data.total,
          tracks: convertedSongs,
        })
      }
    } else {
      ElMessage.error(res.msg || '获取歌单歌曲失败')
    }
  } catch (error) {
    console.error('获取歌单歌曲失败:', error)
    ElMessage.error('获取歌单歌曲失败，请稍后重试')
  } finally {
    songsLoading.value = false
  }
}

watch(
  () => route.params.id,
  async (id) => {
    if (id) {
      playlistStore.setPlaylistInfo(null)
      playlistStore.setSongs([])
      currentPage.value = 1

      const playlistId = Number(id)

      // 先获取歌单基本信息
      const res = await getPlaylistDetail(playlistId)
      if (res.code === 200 && res.data) {
        const playlistData = res.data
        playlistStore.setPlaylistInfo({
          name: playlistData.name,
          description: playlistData.description,
          coverImgUrl: playlistData.coverUrl || coverImg,
          creator: {
            nickname: playlistData.creatorName || 'Echo Music',
            avatarUrl: coverImg,
          },
          trackCount: playlistData.songCount || 0,
          tracks: [],
          commentCount: 0,
          tags: [],
          comments: [],
        })

        // 然后获取歌单歌曲列表
        await fetchSongs()
        // 移除 await fetchComments()
      }
    }
  },
  { immediate: true }
)
</script>

<template>
  <div class="flex flex-col h-full bg-background flex-1 md:overflow-hidden">
    <div class="flex flex-col md:flex-row p-6 gap-6">
      <div class="flex-shrink-0 w-60 h-60">
        <img
          :alt="playlist?.name"
          class="w-full h-full object-cover rounded-lg shadow-lg"
          :src="(playlist?.coverImgUrl || coverImg) + '?param=500y500'"
        />
      </div>
      <div class="flex flex-col justify-between">
        <div>
          <h1 class="text-3xl font-bold mb-2">{{ playlist?.name }}</h1>
          <p
            class="text-muted-foreground mb-4 line-clamp-2"
            :title="playlist?.description"
          >
            {{ playlist?.description }}
          </p>
          <div
            class="flex items-center gap-2 text-sm text-muted-foreground mb-4"
          >
            <span
              class="relative flex shrink-0 overflow-hidden rounded-full w-6 h-6"
            >
              <img
                class="aspect-square h-full w-full"
                :alt="playlist?.creator.nickname"
                :src="playlist?.creator.avatarUrl"
            /></span>
            <span>{{ playlist?.creator.nickname }}</span>
            <span>•</span>
            <span>{{ playlist?.trackCount }} 首歌曲</span>
          </div>
          <div
            class="flex items-center gap-2 text-sm text-muted-foreground"
            v-if="playlist?.tags"
          >
            <el-tag
              v-for="tag in playlist?.tags"
              class="text-sm"
              effect="dark"
              :key="tag"
              >{{ tag }}
            </el-tag>
          </div>
        </div>
        <div class="flex items-center gap-4 mt-4">
          <button
            @click="handlePlayAll"
            class="text-white inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-lg px-8"
          >
            <icon-solar:play-line-duotone />
            播放全部
          </button>
          <button
            @click="toggleCollect"
            class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-hoverMenuBg h-10 w-10 rounded-lg border-2 border-gray-300"
            :class="{ 'text-red-500': isCollected }"
          >
            <icon-ic:round-favorite v-if="isCollected" class="text-xl" />
            <icon-ic:round-favorite-border v-else class="text-xl" />
          </button>
        </div>
      </div>
    </div>

    <!-- 选项卡组件 -->
    <div class="px-6 flex-1 flex flex-col overflow-hidden">
      <div class="border-b pb-1">
        <div
          class="inline-flex h-10 items-center rounded-lg bg-muted/70 p-1 text-muted-foreground w-full justify-start mb-2"
        >
          <button
            v-for="tab in [
              { name: '歌曲', value: 'songs' },
              { name: '评论', value: 'comments' },
            ]"
            :key="tab.value"
            @click="activeTab = tab.value"
            :class="{
              'bg-activeMenuBg text-foreground shadow-sm':
                activeTab === tab.value,
            }"
            class="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
          >
            {{ tab.name }}
          </button>
        </div>
      </div>

      <!-- 内容区域 -->
      <div class="flex-1 overflow-y-auto min-h-0">
        <div v-show="activeTab === 'songs'">
          <SongTable :data="songs" />
        </div>
        <div v-show="activeTab === 'comments'" class="py-4">
          <!-- 使用 CommentSection 组件替换原有的评论功能 -->
          <CommentSection
            target-type="playlist"
            :target-id="Number(route.params.id)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.el-input__wrapper) {
  border-radius: 8px;
}

:deep(.el-textarea__inner) {
  border-radius: 12px !important;
}
</style>
