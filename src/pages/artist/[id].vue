<script setup lang="ts">
import { getArtistDetail, getSongList } from '@/api/system'
import { useArtistStore } from '@/stores/modules/artist'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
import type { SingerDetailDTO } from '@/api/system'
import { formatArtistName } from '@/utils'

const route = useRoute()
const artistStore = useArtistStore()
// 歌手数据
const artistInfo = computed(() => artistStore.artistInfo)
const artistSongs = ref([])
const loading = ref(false)

const fetchArtistDetail = async () => {
  const id = route.params.id
  const numericId = parseInt(id.toString())
  loading.value = true

  try {
    artistStore.setArtistInfo(null) // 清空之前的数据
    const res = await getArtistDetail(numericId)

    if (res.code === 200 && res.data) {
      const artistData = res.data as SingerDetailDTO
      artistStore.setArtistInfo({
        artistId: artistData.id,
        artistName: artistData.name || '未知歌手',
        avatar: artistData.avatar || '',
        birth: artistData.birthDate || '',
        area: artistData.nationality || '未知',
        introduction: artistData.description || '暂无简介',
        songs: [],
      })

      // 获取歌手的所有音乐
      await fetchArtistSongs(artistData.name)
    } else {
      ElMessage.error(res.msg || '获取歌手信息失败')
    }
  } catch (error) {
    console.error('获取歌手详情失败:', error)
    ElMessage.error('获取歌手信息失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 获取歌手的所有音乐
const fetchArtistSongs = async (singerName: string) => {
  try {
    const songRes = await getSongList({
      singerName: singerName,
      current: 1,
      size: 100, // 获取更多歌曲
    })

    if (songRes.code === 200 && songRes.data) {
      // 将 BackendSong 转换为 Song 格式
      artistSongs.value = (songRes.data.records || []).map((song) => ({
        songId: song.id, // 关键修复：将 id 映射为 songId
        songName: song.songName,
        artistName: formatArtistName(song.singerName),
        album: song.albumName || '未知专辑',
        duration: song.duration.toString(),
        coverUrl: song.coverUrl || '',
        audioUrl: song.playUrl || '',
        likeStatus: 0, // 默认未喜欢，后续会通过 store 更新
        releaseTime: song.releaseDate || '',
      }))

      // 更新store中的歌曲数据
      const currentInfo = artistStore.artistInfo
      if (currentInfo) {
        artistStore.setArtistInfo({
          ...currentInfo,
          songs: artistSongs.value,
        })
      }
    }
  } catch (error) {
    console.error('获取歌手音乐失败:', error)
  }
}

watch(
  () => route.params.id,
  () => {
    fetchArtistDetail()
  },
  { immediate: true }
)

// 格式化生日
const formatBirth = (birth: string) => {
  if (!birth) return ''
  return new Date(birth).toLocaleDateString()
}
</script>

<template>
  <div class="container mx-auto py-10 px-5 h-full flex-1 flex flex-col">
    <div v-if="loading" class="flex justify-center items-center h-64">
      <el-loading-spinner />
    </div>

    <div v-else>
      <!-- 歌手详情 -->
      <div class="flex flex-col lg:flex-row items-center gap-8">
        <div class="w-48 h-48 rounded-full overflow-hidden bg-gray-200">
          <img
            :src="artistInfo?.avatar || '/src/assets/user.jpg'"
            :alt="artistInfo?.artistName"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="text-center lg:text-left flex-1">
          <h1 class="text-3xl font-semibold text-foreground">
            {{ artistInfo?.artistName }}
          </h1>
          <div class="mt-4 space-y-2 text-sm text-muted-foreground">
            <p v-if="artistInfo?.birth">
              生日：{{ formatBirth(artistInfo.birth) }}
            </p>
            <p v-if="artistInfo?.area">地区：{{ artistInfo.area }}</p>
            <p v-if="artistInfo?.introduction" class="mt-2 line-clamp-4">
              简介：{{ artistInfo.introduction }}
            </p>
          </div>
        </div>
      </div>

      <!-- 歌曲列表 -->
      <div class="mt-12 flex flex-col flex-1">
        <h2 class="text-2xl font-semibold text-foreground mb-6">
          所有歌曲 ({{ artistSongs.length }})
        </h2>
        <div class="w-full h-full flex">
          <SongTable :data="artistSongs" />
        </div>
      </div>
    </div>
  </div>
</template>
