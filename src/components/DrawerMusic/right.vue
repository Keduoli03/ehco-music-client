<script setup lang="ts">
import type { SongDetail } from '@/api/interface'
import { ref, inject, type Ref } from 'vue'
import Lyrics from './lyrics.vue'
import CommentSection from '@/components/Common/CommentSection.vue'

// 定义组件名称为多词
defineOptions({
  name: 'DrawerMusicRight',
})

const songDetail = inject<Ref<SongDetail | null>>('songDetail')
const activeTab = ref('lyrics')
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- 选项卡 -->
    <div class="flex border-b">
      <button
        :class="[
          'px-4 py-2 font-medium transition-colors',
          activeTab === 'lyrics'
            ? 'text-primary border-b-2 border-primary'
            : 'text-gray-600 hover:text-gray-800',
        ]"
        @click="activeTab = 'lyrics'"
      >
        歌词
      </button>
      <button
        :class="[
          'px-4 py-2 font-medium transition-colors',
          activeTab === 'comments'
            ? 'text-primary border-b-2 border-primary'
            : 'text-gray-600 hover:text-gray-800',
        ]"
        @click="activeTab = 'comments'"
      >
        评论
      </button>
    </div>

    <!-- 内容区域 -->
    <div class="flex-1 overflow-hidden">
      <!-- 歌词面板 -->
      <div v-show="activeTab === 'lyrics'" class="h-full">
        <Lyrics />
      </div>

      <!-- 评论面板 -->
      <div v-show="activeTab === 'comments'" class="h-full flex flex-col">
        <!-- 歌曲信息区域 -->
        <div class="p-4 border-b border-gray-200 mb-4">
          <div class="text-black text-sm flex justify-between">
            <div v-if="songDetail?.album">专辑：{{ songDetail.album }}</div>
            <div v-if="songDetail?.releaseTime">
              发行日期：{{ songDetail.releaseTime }}
            </div>
          </div>
        </div>

        <!-- 评论组件 -->
        <div class="flex-1 overflow-hidden">
          <CommentSection
            target-type="song"
            :target-id="songDetail?.songId"
            class="h-full"
          />
        </div>
      </div>
    </div>
  </div>
</template>
