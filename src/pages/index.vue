<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  getRecommendedPlaylists,
  getRecommendedSongs,
  getBanner,
  getSongDetail,
} from '@/api/system'
import coverImg from '@/assets/cover.png'
import { formatTime, replaceUrlParams } from '@/utils'
import { ElNotification, ElMessage } from 'element-plus'
import { UserStore } from '@/stores/modules/user'
import { AudioStore } from '@/stores/modules/audio' // 添加AudioStore导入
import { useAudioPlayer } from '@/hooks/useAudioPlayer' // 添加useAudioPlayer导入
import { useFavoriteStore } from '@/stores/modules/favorite' // 添加收藏store
import type { Banner } from '@/api/interface'

const router = useRouter()
const audio = AudioStore()
const user = UserStore()
const favoriteStore = useFavoriteStore() // 添加收藏store

const { loadTrack, play } = useAudioPlayer()

const bannerList = ref<Banner[]>([])

// 推荐歌单
const recommendedPlaylist = ref([])
// 推荐歌曲
const recommendedSongList = ref([])

// 监听用户登录状态
watch(
  () => user.isLoggedIn,
  (newVal) => {
    if (newVal) {
      // 用户登录后重新获取推荐数据
      getRecommendedData()
    }
  }
)

// 获取轮播图数据
const fetchBannerData = async () => {
  try {
    const result = await getBanner()
    console.log('轮播图接口调用结果:', result)
    if (result.code === 200 && Array.isArray(result.data)) {
      bannerList.value = result.data
        .filter((item) => item.isActive === 1)
        .sort((a, b) => a.sortOrder - b.sortOrder)
      console.log('处理后的轮播图数据:', bannerList.value)
    } else {
      console.error('轮播图数据格式错误:', result)
    }
  } catch (error) {
    console.error('获取轮播图数据失败:', error)
  }
}

// 获取推荐数据
const getRecommendedData = async () => {
  // 获取推荐歌单
  const result = await getRecommendedPlaylists()
  if (result.code === 0 && Array.isArray(result.data)) {
    recommendedPlaylist.value = result.data.map((item) => ({
      playlistId: item.playlistId,
      title: item.title,
      coverUrl: item.coverUrl ?? coverImg,
    }))
  } else {
    ElNotification({
      type: 'error',
      message: '获取推荐歌单失败',
      duration: 2000,
    })
  }

  // 获取推荐歌曲
  handleRefreshSongs()
}

onMounted(async () => {
  // 获取轮播图数据
  fetchBannerData()
  // 初始化时获取推荐数据
  getRecommendedData()

  // 如果用户已登录，初始化喜欢列表和收藏列表
  if (user.isLoggedIn) {
    await user.checkAndInitLikedSongs()
    await favoriteStore.getFavoritePlaylists()
  }
})

// 监听用户登录状态
watch(
  () => user.isLoggedIn,
  async (newVal) => {
    if (newVal) {
      // 用户登录后重新获取推荐数据和初始化喜欢/收藏列表
      getRecommendedData()
      await user.checkAndInitLikedSongs()
      await favoriteStore.getFavoritePlaylists()
    }
  }
)

const handleRefreshSongs = async () => {
  const result = await getRecommendedSongs()
  if (result.code === 0 && Array.isArray(result.data)) {
    recommendedSongList.value = result.data.map((item) => ({
      id: item.songId,
      name: item.songName,
      artists: [
        {
          name: item.artistName,
        },
      ],
      album: {
        name: item.album,
        picUrl: item.coverUrl,
      },
      duration: item.duration,
      audioUrl: item.audioUrl,
      likeStatus: item.likeStatus || 0, // 从服务端获取收藏状态
    }))
  } else {
    ElNotification({
      type: 'error',
      message: '获取推荐歌曲失败',
      duration: 2000,
    })
  }
}

// 转换歌曲实体
const convertToTrackModel = (song: any) => {
  return {
    id: song.id.toString(),
    title: song.name,
    artist: song.artists.map((artist: any) => artist.name).join('/'),
    album: song.album.name,
    cover: song.album.picUrl || '',
    url: song.audioUrl,
    duration: song.duration,
    likeStatus: song.likeStatus || 0, // 保持收藏状态
  }
}

const handlePlaylclick = async (row: any) => {
  // 将所有推荐歌曲转换为 trackModel
  const allTracks = recommendedSongList.value
    .map((song) => convertToTrackModel(song))
    .filter((track) => track !== null)

  // 找到当前选中歌曲的索引
  const selectedIndex = recommendedSongList.value.findIndex(
    (song) => song.id === row.id
  )

  // 清空现有播放列表并添加所有歌曲
  audio.setAudioStore('trackList', allTracks)
  // 设置当前播放索引为选中的歌曲
  audio.setAudioStore('currentSongIndex', selectedIndex)

  // 播放
  await loadTrack()
  play()
}

// 判断是否是当前播放的歌曲
const isCurrentPlaying = (songId: number) => {
  const currentTrack = audio.trackList[audio.currentSongIndex]
  return currentTrack && Number(currentTrack.id) === songId
}
// 处理轮播图点击
const handleBannerClick = (banner: Banner) => {
  if (banner.type === 'playlist' && banner.linkId) {
    router.push(`/playlist/${banner.linkId}`)
  } else if (banner.type === 'artist' && banner.linkId) {
    router.push(`/artist/${banner.linkId}`)
  }
}

// 处理轮播图播放按钮点击
const handleBannerPlay = async (banner: Banner, event: Event) => {
  event.stopPropagation() // 阻止事件冒泡，避免触发整个banner的点击事件

  if (banner.type === 'playlist' && banner.linkId) {
    // 如果是歌单，跳转到歌单详情页
    router.push(`/playlist/${banner.linkId}`)
  } else if (banner.type === 'artist' && banner.linkId) {
    // 如果是歌手，跳转到歌手详情页
    router.push(`/artist/${banner.linkId}`)
  } else if (banner.type === 'music' && banner.linkId) {
    // 如果是单曲，先获取歌曲详情再播放
    try {
      // 调用 getSongDetail API 获取完整歌曲信息
      const songDetailRes = await getSongDetail(banner.linkId)

      if (songDetailRes.code === 200 && songDetailRes.data) {
        const songData = songDetailRes.data

        // 构建播放轨道对象
        const songTrack = {
          id: songData.id.toString(),
          title: songData.songName,
          artist: songData.singerName,
          album: songData.albumName || '单曲',
          cover: songData.coverUrl,
          url: songData.playUrl,
          duration: songData.duration || 0,
          likeStatus: songData.likeStatus || 0,
        }

        // 设置播放列表为当前单曲
        audio.setAudioStore('trackList', [
          {
            ...songTrack,
            duration: songTrack.duration, // 保持一致
          },
        ])
        audio.setAudioStore('currentSongIndex', 0)

        // 加载并播放
        await loadTrack()
        play()

        console.log('开始播放单曲:', songData.songName)
      } else {
        console.error('获取歌曲详情失败:', songDetailRes.msg)
        ElNotification({
          title: '播放失败',
          message: '无法获取歌曲信息',
          type: 'error',
        })
      }
    } catch (error) {
      console.error('播放单曲失败:', error)
      ElNotification({
        title: '播放失败',
        message: '播放出现错误',
        type: 'error',
      })
    }
  }
}

const getSubtitle = (banner: Banner) => {
  return banner.description || '欣赏音乐吧'
}

// 获取音乐类型标签
const getMusicTypeLabel = (type: string) => {
  switch (type) {
    case 'music':
      return '音乐'
    case 'playlist':
      return '歌单'
    case 'artist':
      return '歌手'
    default:
      return '推荐'
  }
}

// 检查banner项目的喜欢状态
const getBannerLikeStatus = (item: Banner) => {
  if (item.type === 'song' && item.linkId) {
    return user.isLiked(item.linkId)
  }
  return false
}

// 检查banner项目的收藏状态
const getBannerCollectStatus = (item: Banner) => {
  if (item.type === 'playlist' && item.linkId) {
    return favoriteStore.favoritePlaylists.some((p) => p.id === item.linkId)
  }
  return false
}

// 处理banner喜欢功能
const handleBannerLike = async (item: Banner, event: Event) => {
  event.stopPropagation()

  if (!user.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }

  if (item.type !== 'song' || !item.linkId) {
    ElMessage.warning('该内容不支持喜欢功能')
    return
  }

  try {
    const songId = item.linkId
    if (!user.isLiked(songId)) {
      const res = await user.likeSong(songId)
      if (res.code === 200) {
        ElMessage.success('已添加到我的喜欢')
      } else {
        ElMessage.error(res.msg || '添加到我的喜欢失败')
      }
    } else {
      const res = await user.unlikeSong(songId)
      if (res.code === 200) {
        ElMessage.success('已取消喜欢')
      } else {
        ElMessage.error(res.msg || '取消喜欢失败')
      }
    }
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

// 处理banner收藏功能
const handleBannerCollect = async (item: Banner, event: Event) => {
  event.stopPropagation()

  if (!user.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }

  if (item.type !== 'playlist' || !item.linkId) {
    ElMessage.warning('该内容不支持收藏功能')
    return
  }

  try {
    const playlistId = item.linkId
    const isCollected = favoriteStore.favoritePlaylists.some(
      (p) => p.id === playlistId
    )

    if (!isCollected) {
      const success = await favoriteStore.collectPlaylist(playlistId)
      if (success) {
        ElMessage.success('收藏成功')
      }
    } else {
      const success = await favoriteStore.cancelCollectPlaylist(playlistId)
      if (success) {
        ElMessage.success('取消收藏成功')
      }
    }
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}
</script>
<template>
  <div class="flex gap-6 p-4 w-full">
    <div class="flex-1">
      <div class="w-full flex flex-col overflow-hidden mb-8">
        <!-- banner -->
        <el-carousel
          :interval="5000"
          type="card"
          height="320px"
          class="music-banner"
        >
          <el-carousel-item
            v-for="item in bannerList"
            :key="item.id"
            @click="handleBannerClick(item)"
          >
            <div
              class="relative w-full h-full cursor-pointer group overflow-hidden rounded-xl"
            >
              <!-- 背景图片 -->
              <img
                :src="item.imageUrl"
                :alt="item.title"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />

              <!-- 渐变遮罩 -->
              <div
                class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              ></div>

              <!-- 悬浮效果遮罩 -->
              <div
                class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300"
              ></div>

              <!-- 内容区域 -->
              <div class="absolute bottom-0 left-0 right-0 p-6">
                <!-- 标题 -->
                <h3
                  class="text-white text-2xl font-bold mb-2 drop-shadow-lg transform transition-transform duration-300 group-hover:translate-y-[-2px]"
                >
                  {{ item.title }}
                </h3>

                <!-- 副标题/描述 -->
                <p
                  class="text-white/90 text-sm mb-4 drop-shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                  {{ getSubtitle(item) }}
                </p>

                <!-- 操作按钮区域 -->
                <div
                  class="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0"
                >
                  <!-- 播放按钮 -->
                  <button
                    @click="handleBannerPlay(item, $event)"
                    class="flex items-center gap-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-4 py-2 rounded-full transition-all duration-200 hover:scale-105"
                  >
                    <icon-tabler:player-play-filled class="text-lg" />
                    <span class="text-sm font-medium">
                      {{
                        item.type === 'playlist'
                          ? '查看歌单'
                          : item.type === 'artist'
                            ? '查看歌手'
                            : '立即播放'
                      }}
                    </span>
                  </button>

                  <!-- 收藏/喜欢按钮 -->
                  <button
                    @click="
                      item.type === 'song'
                        ? handleBannerLike(item, $event)
                        : handleBannerCollect(item, $event)
                    "
                    class="flex items-center justify-center w-10 h-10 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white rounded-full transition-all duration-200 hover:scale-105"
                  >
                    <!-- 根据类型和收藏状态显示不同图标 -->
                    <template v-if="item.type === 'song'">
                      <icon-mdi:cards-heart-outline
                        v-if="!user.isLoggedIn || !getBannerLikeStatus(item)"
                        class="text-lg"
                      />
                      <icon-mdi:cards-heart
                        v-else
                        class="text-lg text-red-500"
                      />
                    </template>
                    <template v-else-if="item.type === 'playlist'">
                      <icon-material-symbols:bookmark-outline
                        v-if="!user.isLoggedIn || !getBannerCollectStatus(item)"
                        class="text-lg"
                      />
                      <icon-material-symbols:bookmark
                        v-else
                        class="text-lg text-yellow-500"
                      />
                    </template>
                    <template v-else>
                      <icon-mdi:cards-heart-outline class="text-lg" />
                    </template>
                  </button>
                </div>

                <!-- 音乐类型标签 -->
                <div class="absolute top-4 right-4">
                  <span
                    class="bg-white/20 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full font-medium"
                  >
                    {{ getMusicTypeLabel(item.type) }}
                  </span>
                </div>
              </div>

              <!-- 装饰性音符图标 -->
              <div
                class="absolute top-6 left-6 opacity-30 group-hover:opacity-50 transition-opacity duration-300"
              >
                <icon-solar:play-line-duotone
                  class="text-white text-3xl drop-shadow-lg"
                />
              </div>
            </div>
          </el-carousel-item>
        </el-carousel>

        <!-- 推荐 -->
        <button class="mt-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-xl font-semibold">今日为你推荐</h2>
            <button
              @click="router.push('/playlist')"
              class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 text-primary underline-offset-4 hover:underline h-10 px-4 py-2"
            >
              <icon-hugeicons:more class="text-lg" />
              更多
            </button>
          </div>
          <div class="grid grid-cols-4 md:grid-cols-7 gap-4">
            <div
              class="rounded-2xl transition duration-300 hover:bg-hoverMenuBg bg-card text-card-foreground border-0 shadow-nonec cursor-pointer"
              v-for="i in recommendedPlaylist.slice(0, 7)"
              :key="i.playlistId"
              @click="router.push(`/playlist/${i.playlistId}`)"
            >
              <div class="p-0">
                <div class="aspect-square rounded-t-2xl overflow-hidden">
                  <img
                    :alt="i.title"
                    loading="lazy"
                    width="200"
                    height="200"
                    class="w-full h-full object-cover"
                    :src="
                      replaceUrlParams(i.coverUrl ?? coverImg, 'param=350y350')
                    "
                  />
                  />
                </div>
                <div class="flex flex-col p-2">
                  <h3 class="line-clamp-2 font-medium mb-1 playlist-title">
                    {{ i.title }}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </button>
      </div>

      <!-- 歌曲 -->
      <div class="w-full">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold mb-4">相似推荐</h2>
          <button
            @click="handleRefreshSongs()"
            class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 text-primary underline-offset-4 hover:underline h-10 px-4 py-2"
          >
            <icon-tabler:refresh class="text-lg" />
            刷新
          </button>
        </div>
        <el-scrollbar class="h-full" overflow-auto>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 gap-x-16">
            <button
              v-for="item in recommendedSongList"
              :key="item.id"
              class="grid grid-cols-[auto_2fr_1fr] items-center gap-4 transition duration-300 rounded-2xl w-full group"
              :class="[
                isCurrentPlaying(item.id)
                  ? 'bg-hoverMenuBg'
                  : 'hover:bg-hoverMenuBg',
              ]"
              @click.stop="handlePlaylclick(item)"
            >
              <!-- 专辑封面 -->
              <div class="w-16 h-16 rounded-2xl overflow-hidden relative">
                <el-image
                  :alt="item.name"
                  width="64"
                  height="64"
                  class="w-full h-full object-cover"
                  :src="item.album.picUrl + '?param=90y90'"
                />
                <!-- Play 按钮，使用 group-hover 控制透明度 -->
                <button
                  @click.stop="handlePlaylclick(item)"
                  class="absolute inset-0 flex items-center justify-center text-white opacity-0 transition-opacity duration-300 z-10 group-hover:opacity-100 group-hover:bg-black/50"
                >
                  <icon-tabler:player-play-filled class="text-lg" />
                </button>
              </div>

              <div class="truncate text-left ml-1">
                <!-- 歌曲名称 -->
                <h3 class="font-medium">{{ item.name }}</h3>
                <!-- 艺术家 -->
                <p class="text-sm text-muted-foreground line-clamp-1">
                  {{ item.artists.map((item) => item.name).join(' ') }}
                </p>
              </div>

              <!-- 时长 -->
              <div class="text-right mr-5">
                <p class="text-sm text-muted-foreground line-clamp-1">
                  {{ formatTime(item.duration) }}
                </p>
              </div>
            </button>
          </div>
        </el-scrollbar>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 轮播图容器样式 */
.music-banner :deep(.el-carousel__item) {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  transition: all 0.3s ease;
}

.music-banner :deep(.el-carousel__item:hover) {
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.18);
}

/* 指示器容器 - 优化背景和位置 */
.music-banner :deep(.el-carousel__indicators) {
  bottom: 24px;
  z-index: 10;
}

.music-banner :deep(.el-carousel__indicators--horizontal) {
  padding: 10px 20px;
  background: rgba(0, 0, 0, 0.25);
  backdrop-filter: blur(15px);
  border-radius: 25px;
  display: inline-flex;
  left: 50%;
  transform: translateX(-50%);
  width: auto;
  gap: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 指示器容器悬浮效果 */
.music-banner :deep(.el-carousel__indicators--horizontal:hover) {
  background: rgba(0, 0, 0, 0.35);
  transform: translateX(-50%) translateY(-2px);
  box-shadow: 0 6px 25px rgba(0, 0, 0, 0.2);
}

/* 隐藏Element Plus默认的指示器按钮 */
.music-banner :deep(.el-carousel__indicator .el-carousel__button) {
  display: none !important;
}

/* 或者使用透明度隐藏默认按钮 */
.music-banner :deep(.el-carousel__indicator .el-carousel__button) {
  opacity: 0 !important;
  background: transparent !important;
  border: none !important;
}

/* 确保只显示我们自定义的指示器样式 */
.music-banner
  :deep(.el-carousel__indicators--horizontal .el-carousel__indicator) {
  width: 8px !important;
  height: 8px !important;
  border-radius: 50% !important;
  background: rgba(255, 255, 255, 0.4) !important;
  margin: 0 !important;
  padding: 0 !important;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important;
  position: relative !important;
  overflow: visible !important;
}

/* 激活状态的指示器 */
.music-banner
  :deep(
    .el-carousel__indicators--horizontal .el-carousel__indicator.is-active
  ) {
  width: 24px !important;
  height: 8px !important;
  border-radius: 12px !important;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  box-shadow: 0 0 15px rgba(102, 126, 234, 0.5) !important;
  transform: scale(1.1) !important;
}

/* 激活状态指示器的发光效果 */
.music-banner :deep(.el-carousel__indicator.is-active::before) {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 14px;
  opacity: 0.3;
  z-index: -1;
  animation: pulse 2s infinite;
}

/* 脉冲动画 */
@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.1;
  }
}

/* 轮播图箭头样式 */
.music-banner :deep(.el-carousel__arrow) {
  background-color: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  transition: all 0.3s ease;
}

.music-banner :deep(.el-carousel__arrow:hover) {
  background-color: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

/* 让所有图片撑满 */
.el-carousel__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 播放列表标题样式 */
.playlist-title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  text-align: left;
  min-height: 2.5em;
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
}
</style>
