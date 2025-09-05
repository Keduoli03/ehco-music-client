<script setup lang="ts">
import { getSongList } from '@/api/system' // 替换 getAllSongs
import { useLibraryStore } from '@/stores/modules/library'
import { formatArtistName } from '@/utils'

const route = useRoute()
const libraryStore = useLibraryStore()

const props = defineProps({
  selected: {
    type: String,
    default: '1',
  },
})
const tableData = computed(() => libraryStore.tableData)

const currentPage = ref(1) // 当前页
const pageSize = ref(20) // 每页显示的数量

const state = reactive({
  size: 'default',
  disabled: false,
  background: false,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0,
  pageSizes: [20, 30, 50],
})

// 监听分页变化
const handleSizeChange = () => {
  getSongs()
}
// 监听当前页变化
const handleCurrentChange = () => {
  getSongs()
}

const getSongs = () => {
  libraryStore.setTableData(null)
  getSongList({
    current: currentPage.value,
    size: pageSize.value,
    songName: (route.query.query as string) || '',
    singerName: '',
    albumName: '',
  }).then((res) => {
    if (res.code === 200 && res.data) {
      const data = res.data as any
      const adaptedData = {
        items:
          data.records?.map((item: any) => ({
            songId: item.id,
            songName: item.songName,
            artistName: formatArtistName(item.singerName),
            album: item.albumName,
            duration: item.duration?.toString() || '0',
            coverUrl: item.coverUrl,
            audioUrl: item.playUrl,
            likeStatus: 0,
            releaseTime: item.releaseDate,
            genre: item.genre,
            language: item.language,
            playCount: item.playCount,
            likeCount: item.likeCount,
            status: item.status,
          })) || [],
        total: data.total || 0,
        currentPage: data.current || 1,
        pageSize: data.size || 20,
      }
      libraryStore.setTableData(adaptedData)
      state.total = adaptedData.total
    }
  })
}

watch(
  () => [route.query.query, props.selected],
  (val) => {
    if (!val[1] || val[1] != '1') return
    getSongs()
  },
  {
    immediate: true,
  }
)
</script>

<template>
  <div class="flex-1 h-full flex flex-col overflow-hidden">
    <SongTable :data="tableData?.items" class="flex-1 overflow-x-hidden" />
    <nav class="mx-auto flex w-full justify-center mt-3">
      <el-pagination
        v-model:page-size="pageSize"
        v-model:currentPage="currentPage"
        v-bind="state"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="mb-3"
      />
    </nav>
  </div>
</template>
