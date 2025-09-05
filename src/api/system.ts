import { http } from '@/utils/http'
// 从 http 工具类中导入 http 实例
import {
  SongListResult,
  ResultUserVO,
  LikedSongIdsResult,
  LikedSongsResult,
  CheckLikeResult,
  LikeOperationResult,
  SongDetailResponse,
  ResultPlaylistPageVO,
  PlaylistListParams,
  PlaylistCategoriesResult,
  MusicTypesResult,
  ResultPlaylistSongPageVO,
  PlaylistSongParams,
  LikedPlaylistIdsResult,
  CheckPlaylistLikeResult,
  LikedPlaylistsResult,
  PlaylistLikeOperationResult,
  PlaylistDetailResult,
  BannerListResult,
  CommentTreeParams,
  ResultCommentTreeVO,
  CommentDTO,
  ResultCommentVO,
  CommentLikeResult,
  CommentDeleteResult,
} from './interface'

export type Result = {
  code: number
  msg: string
  data?: Array<any> | number | string | object
}

export type ResultTable = {
  code: number
  msg: string
  data?: {
    /** 列表数据 */
    items: Array<any>
    /** 总条目数 */
    total?: number
    /** 每页显示条目个数 */
    pageSize?: number
    /** 当前页数 */
    currentPage?: number
  }
}

// 添加接口定义
export interface LoginParams {
  usernameOrEmail: string
  password: string
}

export interface LoginRes {
  code: number
  msg: string
  data: string
}

/** 用户登录 */
export const login = (params: LoginParams): Promise<LoginRes> => {
  return http<LoginRes>('post', '/api/user/login', { data: params })
}

/** 用户登出 */
export const logout = () => {
  return http<Result>('post', '/api/user/logout')
}

/** 发送邮箱验证码 */
export const sendEmailCode = (email: string) => {
  return http<Result>('get', '/user/sendVerificationCode', {
    params: { email },
  })
}

/** 用户注册 */
export const register = (data: object) => {
  return http<Result>('post', '/user/register', { data })
}

/** 重置密码 */
export const resetPassword = (data: object) => {
  return http<Result>('patch', '/user/resetUserPassword', { data })
}

/** 获取用户信息 */
export const getUserInfo = () => {
  return http<ResultUserVO>('get', '/api/user/getUserInfo')
}

/** 更新用户信息 */
export const updateUserInfo = (data: object) => {
  return http<Result>('put', '/user/updateUserInfo', { data })
}

/** 更新用户头像 */
export const updateUserAvatar = (formData: FormData) => {
  return http<Result>('patch', '/user/updateUserAvatar', {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    data: formData,
    transformRequest: [(data) => data], // 防止 axios 处理 FormData
  })
}

/** 注销账号 */
export const deleteUser = () => {
  return http<Result>('delete', '/user/deleteAccount')
}

/** 获取轮播图 */
export const getBanner = (): Promise<BannerListResult> => {
  return http<BannerListResult>('get', '/api/banner/getActiveBanners')
}

/** 获取推荐歌单 */
export const getRecommendedPlaylists = () => {
  return http<Result>('get', '/playlist/getRecommendedPlaylists')
}

/** 获取推荐歌曲 */
export const getRecommendedSongs = () => {
  return http<Result>('get', '/song/getRecommendedSongs')
}

/** 获取所有歌曲 */
export const getAllSongs = (data: object) => {
  return http<ResultTable>('post', '/song/getAllSongs', { data })
}

/** 获取歌曲详情 */
export const getSongDetail = (id: number) => {
  return http<SongDetailResponse>('get', `/api/song/detail/${id}`)
}

/** 获取所有歌手 */
export const getAllArtists = (data: object) => {
  return http<ResultTable>('post', '/artist/getAllArtists', { data })
}

// 添加歌手详情接口类型定义
export interface SingerDetailDTO {
  id: number
  name: string
  alias?: string
  avatar?: string
  description?: string
  nationality?: string
  birthDate?: string
  gender: number // 0-未知，1-男，2-女
  status: number // 1-启用，0-禁用
  singerType: number // 1-个人歌手，2-乐队/组合
}

export interface SingerDetailResult {
  code: number
  msg: string
  data: SingerDetailDTO
}

/** 获取歌手详情 */
export const getArtistDetail = (id: number) => {
  return http<SingerDetailResult>('get', `/api/singer/detail/${id}`)
}

/** 获取所有歌单 */
export const getAllPlaylists = (data: object) => {
  return http<ResultTable>('post', '/playlist/getAllPlaylists', { data })
}

/** 获取歌单详情 */
export const getPlaylistDetail = (id: number) => {
  return http<PlaylistDetailResult>('get', `/api/playlist/detail/${id}`)
}

/** 新增反馈 */
export const addFeedback = (data: { content: string }) => {
  return http<Result>('post', '/feedback/addFeedback', { params: data })
}

/** 获取歌曲列表 - 适配新后端 */
export const getSongList = (params: {
  current?: number
  size?: number
  songName?: string
  singerName?: string
  albumName?: string
  durationMin?: number
  durationMax?: number
  orderBy?: string
}) => {
  return http<SongListResult>('get', '/api/song/getSongList', { params })
}

// 获取用户喜欢的歌曲ID列表
export const getLikedSongIds = () => {
  return http<LikedSongIdsResult>('get', '/api/song/like/ids')
}

// 获取用户喜欢的歌曲列表
export const getLikedSongs = (params?: { current?: number; size?: number }) => {
  return http<LikedSongsResult>('get', '/api/song/like/list', { params })
}

// 检查是否喜欢歌曲
export const checkSongLike = (songId: number) => {
  return http<CheckLikeResult>('get', `/api/song/like/check/${songId}`)
}

// 喜欢歌曲
export const likeSong = (songId: number) => {
  return http<LikeOperationResult>('post', `/api/song/like/${songId}`)
}

// 取消喜欢歌曲
export const unlikeSong = (songId: number) => {
  return http<LikeOperationResult>('post', `/api/song/like/${songId}`)
}

// 收藏歌单相关API
// 获取用户收藏的歌单ID列表
export const getLikedPlaylistIds = () => {
  return http<LikedPlaylistIdsResult>('get', '/api/playlist/like/ids')
}

// 获取用户收藏的歌单列表
export const getLikedPlaylists = (params?: {
  current?: number
  size?: number
}) => {
  return http<LikedPlaylistsResult>('get', '/api/playlist/like/list', {
    params,
  })
}

// 检查是否收藏歌单
export const checkPlaylistLike = (playlistId: number) => {
  return http<CheckPlaylistLikeResult>(
    'get',
    `/api/playlist/like/check/${playlistId}`
  )
}

// 收藏歌单
export const likePlaylist = (playlistId: number) => {
  return http<PlaylistLikeOperationResult>(
    'post',
    `/api/playlist/like/${playlistId}`
  )
}

// 取消收藏歌单
export const unlikePlaylist = (playlistId: number) => {
  return http<PlaylistLikeOperationResult>(
    'post',
    `/api/playlist/like/${playlistId}`
  )
}

// 更新歌手相关接口类型定义
export interface SingerInfoDTO {
  id: number
  name: string
  alias?: string
  avatar?: string
  description?: string
  nationality?: string
  birthDate?: string
  gender?: number // 0-未知，1-男，2-女
  status: number // 1-启用，0-禁用
  singerType: number // 1-个人歌手，2-乐队/组合
}

export interface SingerPageVO {
  current: number
  size: number
  total: number
  records: SingerInfoDTO[]
}

export interface ResultSingerPageVO {
  code: number
  msg: string
  data: SingerPageVO
}

export interface SingerListParams {
  current?: number
  size?: number
  name?: string
  alias?: string
  nationality?: string | null // 允许 null 值
  gender?: number
  status?: number
  singerType?: number
  orderBy?: string
}

export interface NationalitiesResult {
  code: number
  msg: string
  data: string[]
}

export interface SingerTypesResult {
  code: number
  msg: string
  data: { [key: string]: string }
}

// 获取歌手列表
export const getSingerList = (params?: SingerListParams) => {
  return http<ResultSingerPageVO>('get', '/api/singer/getSingerList', {
    params,
  })
}

// 获取国籍选项
export const getNationalities = () => {
  return http<NationalitiesResult>('get', '/api/singer/nationalities')
}

// 获取歌单分类列表
export const getPlaylistCategories = (): Promise<PlaylistCategoriesResult> => {
  return http<PlaylistCategoriesResult>('get', '/api/playlist/categories')
}

// 获取音乐类型列表
export const getMusicTypes = (): Promise<MusicTypesResult> => {
  return http<MusicTypesResult>('get', '/api/playlist/musicTypes')
}

// 获取歌手类型列表
export const getSingerTypes = () => {
  return http<SingerTypesResult>('get', '/api/singer/types')
}

/**
 * 获取歌单列表
 * 支持分页、条件筛选和多字段排序的歌单查询接口
 */
export const getPlaylistList = (
  params?: PlaylistListParams
): Promise<ResultPlaylistPageVO> => {
  return http<ResultPlaylistPageVO>('get', '/api/playlist/getPlaylistList', {
    params,
  })
}

/**
 * 获取歌单中的歌曲列表
 * 分页获取指定歌单中的歌曲，支持搜索和排序
 */
export const getPlaylistSongs = (
  params: PlaylistSongParams
): Promise<ResultPlaylistSongPageVO> => {
  return http<ResultPlaylistSongPageVO>('get', '/api/playlist/song/list', {
    params,
  })
}

// 评论相关API

/**
 * 获取树形评论列表
 * @param params 查询参数
 * @returns 树形评论列表
 */
export const getCommentTree = (
  params: CommentTreeParams
): Promise<ResultCommentTreeVO> => {
  return http<ResultCommentTreeVO>('get', '/api/comment/tree', { params })
}

/**
 * 发表评论
 * @param commentDTO 评论数据
 * @returns 新发表的评论
 */
export const createComment = (
  commentDTO: CommentDTO
): Promise<ResultCommentVO> => {
  return http<ResultCommentVO>('post', '/api/comment/create', {
    data: commentDTO,
  })
}

/**
 * 切换评论点赞状态（点赞/取消点赞）
 * @param commentId 评论ID
 * @returns 操作结果，data为true表示点赞成功，false表示取消点赞成功
 */
export const toggleCommentLike = (
  commentId: number
): Promise<CommentLikeResult> => {
  return http<CommentLikeResult>('post', '/api/comment/like', {
    data: { commentId },
  })
}

/**
 * 删除评论
 * @param commentId 评论ID
 * @returns 删除结果
 */
export const deleteComment = (
  commentId: number
): Promise<CommentDeleteResult> => {
  return http<CommentDeleteResult>('delete', `/api/comment/${commentId}`)
}

/**
 * 回复评论
 * @param commentDTO 回复评论数据
 * @returns 新发表的回复评论
 */
export const replyComment = (
  commentDTO: CommentDTO
): Promise<ResultCommentVO> => {
  return http<ResultCommentVO>('post', '/api/comment/reply', {
    data: commentDTO,
  })
}

// 移除重复的 likeComment 和 unlikeComment 函数
/**
 * 点赞/取消点赞评论
 * @param commentId 评论ID
 * @returns 操作结果
 */
export const likeComment = (
  commentId: number
): Promise<{ code: number; msg: string; data: string }> => {
  return http<{ code: number; msg: string; data: string }>(
    'post',
    `/api/comment/${commentId}/like`
  )
}

/**
 * 取消点赞评论
 * @param commentId 评论ID
 * @returns 操作结果
 */
export const unlikeComment = (
  commentId: number
): Promise<{ code: number; msg: string; data: string }> => {
  return http<{ code: number; msg: string; data: string }>(
    'delete',
    `/api/comment/${commentId}/like`
  )
}
