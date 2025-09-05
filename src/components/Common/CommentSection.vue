<template>
  <div class="comment-section">
    <!-- 评论统计 -->
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200">
        评论 ({{ totalComments }})
      </h3>
    </div>

    <!-- 发表评论 -->
    <div class="mb-6">
      <div class="flex space-x-3">
        <img
          :src="userStore.userInfo?.avatarUrl || '/src/assets/user.jpg'"
          alt="用户头像"
          class="w-10 h-10 rounded-full object-cover"
        />
        <div class="flex-1">
          <textarea
            v-model="newComment"
            placeholder="写下你的评论..."
            class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            rows="3"
          ></textarea>
          <div class="flex justify-end mt-2">
            <button
              @click="submitComment"
              :disabled="!newComment.trim()"
              class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              发表评论
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 评论列表 -->
    <div class="space-y-4">
      <div
        v-for="comment in commentsData"
        :key="comment.id"
        class="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm"
      >
        <!-- 顶级评论 -->
        <div class="flex space-x-3">
          <img
            :src="comment.avatarUrl || '/src/assets/user.jpg'"
            alt="用户头像"
            class="w-10 h-10 rounded-full object-cover"
          />
          <div class="flex-1">
            <div class="flex items-center space-x-2 mb-1">
              <span class="font-medium text-gray-800 dark:text-gray-200">
                {{ comment.nickname || comment.username || '匿名用户' }}
              </span>
              <span class="text-xs text-gray-500">
                {{ formatDate(comment.createdAt) }}
              </span>
            </div>
            <p class="text-gray-700 dark:text-gray-300 mb-2">
              {{ comment.content }}
            </p>
            <div
              class="flex items-center justify-end space-x-4 text-sm text-gray-500"
            >
              <button
                @click="handleLike(comment)"
                class="flex items-center space-x-1 hover:text-red-500 transition-colors"
              >
                <svg
                  class="w-4 h-4"
                  :class="{
                    'text-red-500 fill-current': comment.isLiked,
                    'text-gray-500': !comment.isLiked,
                  }"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                  ></path>
                </svg>
                <span>{{ comment.likeCount || 0 }}</span>
              </button>
              <button
                @click="
                  startReply(
                    comment.id,
                    comment.nickname || comment.username || '匿名用户'
                  )
                "
                class="hover:text-blue-500 transition-colors"
              >
                回复
              </button>
              <button
                v-if="comment.userId === userStore.userInfo?.userId"
                @click="handleDelete(comment)"
                class="hover:text-red-500 transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        </div>

        <!-- 子评论 -->
        <div v-if="getChildComments(comment.id).length > 0" class="mt-4 ml-12">
          <div
            v-for="childComment in getDisplayedChildComments(comment.id)"
            :key="childComment.id"
            class="mb-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
          >
            <div class="flex space-x-3">
              <img
                :src="childComment.avatarUrl || '/src/assets/user.jpg'"
                alt="用户头像"
                class="w-8 h-8 rounded-full object-cover"
              />
              <div class="flex-1">
                <div class="flex items-center space-x-2 mb-1">
                  <span
                    class="font-medium text-gray-800 dark:text-gray-200 text-sm"
                  >
                    {{
                      childComment.nickname ||
                      childComment.username ||
                      '匿名用户'
                    }}
                  </span>
                  <span
                    v-if="childComment.replyToUsername"
                    class="text-xs text-gray-500"
                  >
                    回复 @{{
                      childComment.replyToNickname ||
                      childComment.replyToUsername
                    }}
                  </span>
                  <span class="text-xs text-gray-500">
                    {{ formatDate(childComment.createdAt) }}
                  </span>
                </div>
                <p class="text-gray-700 dark:text-gray-300 text-sm mb-1">
                  {{ childComment.content }}
                </p>
                <div
                  class="flex items-center justify-end space-x-3 text-xs text-gray-500"
                >
                  <button
                    @click="handleLike(childComment)"
                    class="flex items-center space-x-1 hover:text-red-500 transition-colors"
                  >
                    <svg
                      class="w-3 h-3"
                      :class="{
                        'text-red-500 fill-current': childComment.isLiked,
                        'text-gray-500': !childComment.isLiked,
                      }"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path
                        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                      ></path>
                    </svg>
                    <span>{{ childComment.likeCount || 0 }}</span>
                  </button>
                  <button
                    @click="
                      startReply(
                        childComment.id,
                        childComment.nickname ||
                          childComment.username ||
                          '匿名用户'
                      )
                    "
                    class="hover:text-blue-500 transition-colors"
                  >
                    回复
                  </button>
                  <button
                    v-if="childComment.userId === userStore.userInfo?.userId"
                    @click="handleDelete(childComment)"
                    class="hover:text-red-500 transition-colors"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 展开更多回复按钮 -->
          <div v-if="getChildComments(comment.id).length > 2" class="mt-2">
            <button
              @click="toggleExpand(comment.id)"
              class="text-blue-500 hover:text-blue-600 text-sm transition-colors"
            >
              {{
                expandedComments.has(comment.id)
                  ? '收起'
                  : `展开更多回复 (${getChildComments(comment.id).length - 2})`
              }}
            </button>
          </div>
        </div>

        <!-- 回复输入框 -->
        <div
          v-if="replyingTo === comment.id"
          class="mt-4 ml-12"
          :id="`reply-input-${comment.id}`"
        >
          <div class="flex space-x-3">
            <img
              :src="userStore.userInfo?.avatarUrl || '/src/assets/user.jpg'"
              alt="用户头像"
              class="w-8 h-8 rounded-full object-cover"
            />
            <div class="flex-1">
              <textarea
                v-model="replyContent"
                :placeholder="`回复 @${replyToUsername}:`"
                class="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm"
                rows="2"
                ref="replyInput"
              ></textarea>
              <div class="flex justify-end space-x-2 mt-2">
                <button
                  @click="cancelReply"
                  class="px-3 py-1 text-gray-500 hover:text-gray-700 text-sm transition-colors"
                >
                  取消
                </button>
                <button
                  @click="handleReply(comment.id)"
                  :disabled="!replyContent.trim()"
                  class="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors"
                >
                  回复
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 评论为空时的提示 -->
    <div
      v-if="commentsData.length === 0"
      class="text-center py-12 text-gray-500 dark:text-gray-400"
    >
      <i class="fas fa-comments text-4xl mb-4 opacity-50"></i>
      <p>暂无评论，快来发表第一条评论吧！</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UserStore } from '@/stores/modules/user'
import {
  getCommentTree,
  createComment,
  replyComment,
  likeComment,
  deleteComment,
} from '@/api/system'
import type { CommentDTO } from '@/api/interface'
import { DateUtils } from '@/utils/dateUtils'

// Props
interface Props {
  targetType: 'playlist' | 'song'
  targetId: number
}

const props = defineProps<Props>()

// Stores
const userStore = UserStore()

// 响应式数据
const commentsData = ref<any[]>([])
const totalCount = ref(0)
const newComment = ref('')
const replyingTo = ref<number | null>(null)
const replyToUsername = ref('')
const replyContent = ref('')
const expandedComments = ref(new Set<number>())
const replyInput = ref<HTMLTextAreaElement>()

// 格式化日期函数
const formatDate = (dateString: string) => {
  const dateUtils = new DateUtils(new Date(dateString))
  return dateUtils.formatDateTime()
}

// 计算属性
const totalComments = computed(() => {
  let total = commentsData.value.length
  commentsData.value.forEach((comment) => {
    if (comment.replies && Array.isArray(comment.replies)) {
      total += comment.replies.length
    }
  })
  return total
})

// 获取子评论
const getChildComments = (parentId: number) => {
  const parentComment = commentsData.value.find((c) => c.id === parentId)
  if (parentComment && parentComment.replies) {
    return parentComment.replies.sort(
      (a: any, b: any) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
  }
  return commentsData.value
    .filter((c) => c.parentId === parentId)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
}

// 切换展开状态
const toggleExpand = (commentId: number) => {
  if (expandedComments.value.has(commentId)) {
    expandedComments.value.delete(commentId)
  } else {
    expandedComments.value.add(commentId)
  }
}

// 获取显示的子评论
const getDisplayedChildComments = (parentId: number) => {
  const childComments = getChildComments(parentId)
  if (expandedComments.value.has(parentId)) {
    return childComments
  }
  return childComments.slice(0, 2)
}

// 开始回复评论
const startReply = (commentId: number, username: string) => {
  let topLevelCommentId = commentId

  // 先在顶级评论中查找
  let comment = commentsData.value.find((c) => c.id === commentId)

  // 如果没找到，说明是子评论，在replies中查找
  if (!comment) {
    for (const parentComment of commentsData.value) {
      if (parentComment.replies) {
        const childComment = parentComment.replies.find(
          (c: any) => c.id === commentId
        )
        if (childComment) {
          comment = childComment
          topLevelCommentId = parentComment.id
          break
        }
      }
    }
  }

  // 如果是顶级评论的子评论，使用父评论ID
  if (comment && comment.parentId) {
    topLevelCommentId = comment.parentId
  }

  replyingTo.value = topLevelCommentId
  replyToUsername.value = username
  replyContent.value = ''

  // 滚动到输入框
  nextTick(() => {
    const replyInputEl = document.querySelector(
      `#reply-input-${topLevelCommentId}`
    ) as HTMLElement
    if (replyInputEl) {
      const textarea = replyInputEl.querySelector('textarea')
      if (textarea) {
        textarea.focus()
      }
    }
  })
}

// 取消回复
const cancelReply = () => {
  replyingTo.value = null
  replyToUsername.value = ''
  replyContent.value = ''
}

// 提交新评论
const submitComment = async () => {
  if (!newComment.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  try {
    const commentData: CommentDTO = {
      targetType: props.targetType,
      targetId: props.targetId,
      content: newComment.value.trim(),
    }

    const response = await createComment(commentData)

    if (response.code === 200) {
      ElMessage.success('评论发表成功')
      newComment.value = ''
      await fetchComments()
    } else {
      ElMessage.error(response.msg || '评论发表失败')
    }
  } catch (error) {
    console.error('发表评论失败:', error)
    ElMessage.error('评论发表失败')
  }
}

// 提交回复
const handleReply = async (parentId: number) => {
  if (!replyContent.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  try {
    // 获取被回复的评论信息
    const parentComment =
      commentsData.value.find((c) => c.id === parentId) ||
      commentsData.value
        .flatMap((c) => c.replies || [])
        .find((c: any) => c.id === parentId)

    if (!parentComment) {
      ElMessage.error('找不到被回复的评论')
      return
    }

    const commentData: CommentDTO = {
      targetType: props.targetType,
      targetId: props.targetId,
      parentId: parentId,
      replyToUserId: parentComment.userId,
      content: replyContent.value.trim(),
    }

    const response = await replyComment(commentData)

    if (response.code === 200) {
      ElMessage.success('回复成功')
      replyContent.value = ''
      replyingTo.value = null
      replyToUsername.value = ''
      await fetchComments()
    } else {
      ElMessage.error(response.msg || '回复失败')
    }
  } catch (error) {
    console.error('回复评论失败:', error)
    ElMessage.error('回复失败')
  }
}

// 点赞评论
const handleLike = async (comment: any) => {
  try {
    const response = await likeComment(comment.id)
    if (response.code === 200) {
      comment.isLiked = !comment.isLiked
      comment.likeCount = comment.isLiked
        ? (comment.likeCount || 0) + 1
        : Math.max((comment.likeCount || 0) - 1, 0)

      // 添加成功提示
      ElMessage.success(comment.isLiked ? '点赞成功' : '取消点赞成功')
    } else {
      ElMessage.error(response.msg || '操作失败')
    }
  } catch (error) {
    console.error('点赞失败:', error)
    ElMessage.error('操作失败')
  }
}

// 获取评论列表
const fetchComments = async () => {
  try {
    const response = await getCommentTree({
      targetType: props.targetType,
      targetId: props.targetId,
      current: 1,
      size: 100,
    })

    if (response.code === 200) {
      commentsData.value = response.data.comments || []
      totalCount.value = response.data.totalCount || 0
    } else {
      console.error('获取评论失败:', response.msg)
    }
  } catch (error) {
    console.error('获取评论失败:', error)
  }
}

// 组件挂载时获取评论
onMounted(() => {
  fetchComments()
})

// 监听targetId变化，重新获取评论
watch(
  () => props.targetId,
  (newTargetId) => {
    if (newTargetId) {
      fetchComments()
    }
  }
)

// 删除评论
const handleDelete = async (comment: any) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条评论吗？删除后无法恢复。',
      '确认删除',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    const response = await deleteComment(comment.id)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      await fetchComments()
    } else {
      ElMessage.error(response.msg || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除评论失败:', error)
      ElMessage.error('删除失败')
    }
  }
}
</script>
