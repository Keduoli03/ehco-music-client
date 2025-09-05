<script setup lang="ts">
import {
  getPlaylistList,
  getPlaylistCategories,
  getMusicTypes,
} from '@/api/system'
import coverImg from '@/assets/cover.png'
import { ElNotification } from 'element-plus'
import type { PlaylistCategory, MusicType } from '@/api/interface'

// 路由
const router = useRouter()
// 播放列表
const playlists = ref([])

const selected = ref('all')
// 搜索关键词
const searchKeyword = ref('')

// 歌单类型列表
const playlistsList = [
  { name: '全部歌单', value: 'all' },
  { name: '公开歌单', value: 'public' },
  { name: '私密歌单', value: 'private' },
]

// 动态获取的分类数据
const playlistCategories = ref<PlaylistCategory[]>([])
const musicTypes = ref<MusicType[]>([])

// 当前选择的分类和音乐类型
const selectedCategory = ref<number | null>(null)
const selectedMusicType = ref<number | null>(null)

// 分页组件状态
const currentPage = ref(1)
const pageSize = ref(12)
const state = reactive({
  size: 'default',
  disabled: false,
  background: false,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0,
  pageSizes: [12, 24, 36, 48],
})

// 监听分页变化
const handleSizeChange = () => {
  getPlaylists()
}

// 监听当前页变化
const handleCurrentChange = () => {
  getPlaylists()
}

// 获取歌单
const getPlaylists = async () => {
  try {
    const params: any = {
      current: currentPage.value,
      size: pageSize.value,
      name: searchKeyword.value || undefined,
      orderBy: 'createTime',
      orderDirection: 'desc',
    }

    // 根据选择的类型设置参数
    if (selected.value === 'public') {
      params.isPublic = 1
    } else if (selected.value === 'private') {
      params.isPublic = 0
    }

    // 设置歌单分类
    if (selectedCategory.value) {
      params.playlistCategory = selectedCategory.value
    }

    // 设置音乐类型
    if (selectedMusicType.value) {
      params.musicType = selectedMusicType.value
    }

    const res = await getPlaylistList(params)

    if (res.code === 200) {
      playlists.value = res.data.records.map((item) => ({
        id: item.id,
        name: item.name,
        coverImgUrl: item.coverUrl ?? coverImg,
        creator: {
          nickname: item.creatorName,
          avatarUrl: coverImg,
        },
        playCount: item.playCount,
        subscribedCount: item.collectCount,
        description: item.description,
        songCount: item.songCount,
        isPublic: item.isPublic,
        musicTypeName: item.musicTypeName,
        playlistCategoryName: item.playlistCategoryName,
      }))
      state.total = res.data.total
    } else {
      ElNotification({
        type: 'error',
        message: '获取歌单列表失败',
        duration: 2000,
      })
    }
  } catch (error) {
    console.error('获取歌单列表失败:', error)
    ElNotification({
      type: 'error',
      message: '获取歌单列表失败',
      duration: 2000,
    })
  }
}

// 获取歌单分类列表
const loadPlaylistCategories = async () => {
  try {
    const res = await getPlaylistCategories()
    if (res.code === 200) {
      playlistCategories.value = res.data
    }
  } catch (error) {
    console.error('获取歌单分类失败:', error)
  }
}

// 获取音乐类型列表
const loadMusicTypes = async () => {
  try {
    const res = await getMusicTypes()
    if (res.code === 200) {
      musicTypes.value = res.data
    }
  } catch (error) {
    console.error('获取音乐类型失败:', error)
  }
}

// 选择歌单类型
const selectPlaylist = (playlist: string) => {
  selected.value = playlist
  currentPage.value = 1
  getPlaylists()
}

// 处理搜索
const handleSearch = () => {
  currentPage.value = 1
  getPlaylists()
}

// 处理搜索框按下回车
const handleKeyPress = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    handleSearch()
  }
}

// 处理分类变化
const handleCategoryChange = () => {
  currentPage.value = 1
  getPlaylists()
}

// 处理音乐类型变化
const handleMusicTypeChange = () => {
  currentPage.value = 1
  getPlaylists()
}

// 重置筛选条件
const resetFilters = () => {
  selectedCategory.value = null
  selectedMusicType.value = null
  searchKeyword.value = ''
  selected.value = 'all'
  currentPage.value = 1
  getPlaylists()
}

onMounted(async () => {
  // 并行加载分类数据和歌单数据
  await Promise.all([
    loadPlaylistCategories(),
    loadMusicTypes(),
    getPlaylists(),
  ])
})
</script>

<template>
  <div
    class="flex flex-col h-full flex-1 overflow-hidden bg-background px-4 py-2"
  >
    <div class="py-4">
      <!-- 搜索和筛选区域 -->
      <div class="flex flex-col gap-4">
        <!-- 第一行：搜索框和重置按钮 -->
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="relative flex-grow">
            <icon-mdi:magnify
              class="lucide lucide-search absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground"
            />
            <input
              v-model="searchKeyword"
              @keydown="handleKeyPress"
              class="flex h-10 rounded-lg border border-input transform duration-300 bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-0 pl-10 w-full"
              placeholder="搜索歌单..."
              type="search"
            />
          </div>
          <button
            @click="resetFilters"
            class="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground border border-input rounded-lg hover:bg-accent transition-colors"
          >
            重置筛选
          </button>
        </div>

        <!-- 第二行：分类筛选 -->
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1">
            <label class="text-sm font-medium text-foreground mb-2 block"
              >歌单分类</label
            >
            <el-select
              v-model="selectedCategory"
              @change="handleCategoryChange"
              placeholder="选择歌单分类"
              clearable
              class="w-full"
            >
              <el-option
                v-for="category in playlistCategories"
                :key="category.value"
                :label="category.label"
                :value="category.value"
              >
                <div>
                  <div class="font-medium">{{ category.label }}</div>
                  <div class="text-xs text-muted-foreground">
                    {{ category.description }}
                  </div>
                </div>
              </el-option>
            </el-select>
          </div>

          <div class="flex-1">
            <label class="text-sm font-medium text-foreground mb-2 block"
              >音乐类型</label
            >
            <el-select
              v-model="selectedMusicType"
              @change="handleMusicTypeChange"
              placeholder="选择音乐类型"
              clearable
              class="w-full"
            >
              <el-option
                v-for="musicType in musicTypes"
                :key="musicType.id"
                :label="musicType.musicTypeName"
                :value="musicType.id"
              >
                <div>
                  <div class="font-medium">{{ musicType.musicTypeName }}</div>
                  <div class="text-xs text-muted-foreground">
                    {{ musicType.description }}
                  </div>
                </div>
              </el-option>
            </el-select>
          </div>
        </div>
      </div>
    </div>

    <div class="flex-grow flex flex-col overflow-x-hidden cursor-pointer">
      <!-- 歌单类型选择 -->
      <div class="border-b pb-1">
        <div
          class="inline-flex h-10 items-center rounded-lg bg-muted/70 p-1 text-muted-foreground w-full justify-start mb-2 overflow-x-auto"
        >
          <button
            v-for="playlist in playlistsList"
            :key="playlist.value"
            @click="selectPlaylist(playlist.value)"
            :class="{
              'bg-activeMenuBg text-foreground shadow-sm':
                selected === playlist.value,
            }"
            class="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
          >
            {{ playlist.name }}
          </button>
        </div>
      </div>

      <!-- 歌单网格 -->
      <div class="flex-1 overflow-x-hidden my-2">
        <div class="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-6">
          <div
            v-for="playlist in playlists"
            :key="playlist.id"
            @click="router.push('/playlist/' + playlist.id)"
            class="rounded-lg hover:bg-background transition duration-300 border bg-card text-card-foreground shadow-sm overflow-hidden hover:shadow-lg"
          >
            <div class="flex flex-col space-y-1.5 p-0">
              <div class="relative">
                <el-image
                  lazy
                  :alt="playlist.name"
                  class="w-full aspect-square object-cover"
                  :src="playlist.coverImgUrl + '?param=330y330'"
                />
                <button
                  class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 w-10 absolute bottom-2 right-2 rounded-full"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="lucide lucide-play h-4 w-4"
                  >
                    <polygon points="6 3 20 12 6 21 6 3"></polygon>
                  </svg>
                </button>
              </div>
            </div>
            <div class="px-4 pb-2">
              <h3
                class="font-semibold tracking-tight text-base mb-2 line-clamp-1"
              >
                {{ playlist.name }}
              </h3>
              <div class="flex items-center text-sm text-muted-foreground mb-1">
                <span
                  class="relative flex shrink-0 overflow-hidden rounded-full w-6 h-6 mr-2"
                >
                  <el-avatar
                    class="aspect-square h-full w-full"
                    :alt="playlist.creator.nickname"
                    :src="playlist.creator.avatarUrl"
                  />
                </span>
                <span>{{ playlist.creator.nickname }}</span>
              </div>
              <div
                class="flex items-center justify-between text-xs text-muted-foreground"
              >
                <span>{{ playlist.songCount }} 首歌曲</span>
                <span>{{ playlist.playCount }} 次播放</span>
              </div>
              <div
                v-if="playlist.musicTypeName"
                class="text-xs text-muted-foreground mt-1"
              >
                {{ playlist.musicTypeName }} ·
                {{ playlist.playlistCategoryName }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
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
