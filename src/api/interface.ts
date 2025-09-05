export interface PlaylistSong {
  songId: number
  songName: string
  artistName: string
  album: string
  duration: string
  coverUrl: string | null
  audioUrl: string
  likeStatus: number
  releaseTime: string | null
}

export interface PlaylistComment {
  commentId: number
  username: string
  userAvatar: string | null
  content: string
  createTime: string
  likeCount: number
}

export interface PlaylistDetail {
  playlistId: number
  title: string
  coverUrl: string | null
  introduction: string
  songs: PlaylistSong[]
  likeStatus: number
  comments: PlaylistComment[]
  isCollected: boolean
}

// 导出 Song 类型
export interface Song {
  songId: number
  songName: string
  artistName: string
  album: string
  duration: string
  coverUrl: string
  audioUrl: string
  likeStatus: number
  releaseTime: string
}

export interface PlaylistComment {
  commentId: number
  username: string
  userAvatar: string | null
  content: string
  createTime: string
  likeCount: number
}

export interface PlaylistDetail {
  playlistId: number
  title: string
  coverUrl: string | null
  introduction: string
  songs: PlaylistSong[]
  likeStatus: number
  comments: PlaylistComment[]
  isCollected: boolean
}

export interface Comment {
  commentId: number
  username: string
  userAvatar: string | null
  content: string
  createTime: string
  likeCount: number
}

export interface SongDetail {
  songId: number
  songName: string
  artistName: string
  album: string
  lyric: string | null
  duration: string
  coverUrl: string
  audioUrl: string
  releaseTime: string
  likeStatus: boolean | null
  comments: Comment[]
}

// 后端歌曲对象类型
export interface BackendSong {
  id: number
  songName: string
  singerName: string
  albumName: string
  duration: number
  genre: string
  language: string
  playCount: number
  likeCount: number
  releaseDate: string
  coverUrl: string
  playUrl: string
  status: number
}

// 后端歌曲分页响应类型
export interface BackendSongPageResponse {
  current: number
  size: number
  total: number
  records: BackendSong[]
}

// 完整的API响应类型
export interface SongListResult {
  code: number
  msg: string
  data: BackendSongPageResponse
}

// 登录相关接口
export interface LoginParams {
  usernameOrEmail: string
  password: string
}

export interface LoginRes {
  code: number
  msg: string
  data: string // JWT token
}

// 用户信息接口
export interface UserVO {
  id: number // 用户ID
  userName: string // 用户名
  nickName: string // 昵称
  phone: string // 手机号
  email: string // 邮箱
  introduction: string // 简介
  avatarUrl: string // 头像URL
  role: string // 角色：ADMIN(管理员)，USER(普通用户)
  status: number // 状态：0-禁用，1-启用
  createdAt: string // 创建时间
  lastActiveAt: string // 最后活跃时间
}

// 获取用户信息响应接口
export interface ResultUserVO {
  code: number
  msg: string
  data: UserVO
}

// 喜欢歌曲相关接口
export interface LikedSongIdsResult {
  code: number
  msg: string
  data: number[] // 用户喜欢的歌曲ID列表
}

// 用户喜欢的歌曲分页响应
export interface LikedSongsPageResponse {
  current: number
  size: number
  total: number
  records: BackendSong[] // 使用BackendSong类型，因为后端返回的是这种格式
}

export interface LikedSongsResult {
  code: number
  msg: string
  data: LikedSongsPageResponse // 更新为分页数据结构
}

export interface CheckLikeResult {
  code: number
  msg: string
  data: boolean // 是否喜欢该歌曲
}

export interface LikeOperationResult {
  code: number
  msg: string
  data: string // 操作结果消息
}

// 歌曲详情API返回结构
export interface SongDetailResponse {
  code: number
  msg: string
  data: {
    artistName: any
    likeStatus: number
    id: number
    songName: string
    originalName: string
    lyricist: string
    composer: string
    arranger: string
    releaseDate: string
    language: string
    genre: string
    lyrics: string // 注意这里是 lyrics 不是 lyric
    playUrl: string
    coverUrl: string
    status: number
    duration: number
    singerName: string
    albumName: string | null
    createdAt: string | null
    updatedAt: string | null
  }
}

// 歌单列表项接口
export interface PlaylistListVO {
  id: number
  name: string
  description: string
  coverUrl: string | null
  userId: number
  creatorName: string
  songCount: number
  playCount: number
  collectCount: number
  isPublic: number // 1-公开, 0-私密
  musicType: number | null
  musicTypeName: string
  playlistCategory: number
  playlistCategoryName: string
  createTime: string
  updateTime: string
}

// 歌单分页数据接口
export interface PlaylistPageVO {
  current: number
  size: number
  total: number
  records: PlaylistListVO[]
}

// 歌单列表响应接口
export interface ResultPlaylistPageVO {
  code: number
  msg: string
  data: PlaylistPageVO
}

// 歌单列表查询参数接口
export interface PlaylistListParams {
  current?: number
  size?: number
  name?: string // 歌单名称（模糊查询）
  creatorName?: string // 创建者用户名（模糊查询）
  isPublic?: number // 是否公开 (1-公开, 0-私密)
  musicType?: number // 音乐类型
  playlistCategory?: number // 歌单分类
  orderBy?: 'createTime' | 'updateTime' | 'playCount' | 'collectCount' // 排序字段
  orderDirection?: 'asc' | 'desc' // 排序方式
}

// 歌单分类接口
export interface PlaylistCategory {
  description: string
  label: string
  value: number
}

// 音乐类型接口
export interface MusicType {
  description: string
  id: number
  musicTypeName: string
}

// 歌单分类列表响应接口
export interface PlaylistCategoriesResult {
  code: number
  msg: string
  data: PlaylistCategory[]
}

// 音乐类型列表响应接口
export interface MusicTypesResult {
  code: number
  msg: string
  data: MusicType[]
}

// 歌单歌曲列表项接口
export interface PlaylistSongListVO {
  id: number // 关联表ID
  songId: number // 歌曲ID
  songName: string // 歌曲名称
  singerName: string // 歌手名称
  albumName: string // 专辑名称
  duration: number // 时长（秒）
  genre: string // 风格/流派
  musicType: number // 音乐类型ID
  musicTypeName: string // 音乐类型名称
  language: string // 语言
  playCount: number // 播放次数
  likeCount: number // 收藏次数
  releaseDate: string // 发行日期
  coverUrl: string // 封面URL
  playUrl: string // 播放URL
  sort: number // 歌曲在歌单中的排序
  addTime: string // 添加到歌单的时间
  status: number // 歌曲状态（0-下架，1-上架）
}

// 歌单歌曲分页数据接口
export interface PlaylistSongPageVO {
  current: number // 当前页码
  size: number // 每页大小
  total: number // 总记录数
  records: PlaylistSongListVO[] // 歌单歌曲列表项
}

// 歌单歌曲列表响应接口
export interface ResultPlaylistSongPageVO {
  code: number
  msg: string
  data: PlaylistSongPageVO
}

// 歌单歌曲查询参数接口
export interface PlaylistSongParams {
  playlistId: string // 歌单ID（必须）
  current?: number // 当前页码
  size?: number // 每页大小
  songName?: string // 歌曲名称（模糊查询）
  singerName?: string // 歌手名称（模糊查询）
  albumName?: string // 专辑名称（模糊查询）
  orderBy?: 'addTime' | 'sort' | 'songName' // 排序字段
  orderDirection?: 'asc' | 'desc' // 排序方式
}

// 收藏歌单相关接口
// 获取用户收藏的歌单ID列表响应
export interface LikedPlaylistIdsResult {
  code: number
  msg: string
  data: number[] // 用户收藏的歌单ID列表
}

// 用户收藏的歌单分页响应
export interface LikedPlaylistsPageResponse {
  current: number
  size: number
  total: number
  records: PlaylistListVO[] // 使用PlaylistListVO类型，因为后端返回的是这种格式
}

export interface LikedPlaylistsResult {
  code: number
  msg: string
  data: LikedPlaylistsPageResponse // 分页数据结构
}

export interface CheckPlaylistLikeResult {
  code: number
  msg: string
  data: boolean // 是否收藏该歌单
}

export interface PlaylistLikeOperationResult {
  code: number
  msg: string
  data: string // 操作结果消息
}
export interface PlaylistCategory {
  description: string
  label: string
  value: number
}

// 音乐类型接口
export interface MusicType {
  description: string
  id: number
  musicTypeName: string
}

// 歌单分类列表响应接口
export interface PlaylistCategoriesResult {
  code: number
  msg: string
  data: PlaylistCategory[]
}

// 音乐类型列表响应接口
export interface MusicTypesResult {
  code: number
  msg: string
  data: MusicType[]
}

// 歌单详情响应接口
export interface PlaylistDetailResult {
  code: number
  msg: string
  data: {
    id: number
    name: string
    description: string
    coverUrl: string | null
    userId: number
    creatorName: string
    songCount: number
    playCount: number
    collectCount: number
    isPublic: number
    musicType: number | null
    musicTypeName: string
    playlistCategory: number
    playlistCategoryName: string
    createTime: string
    updateTime: string
  }
}
// Banner 相关接口定义
export interface Banner {
  targetId: boolean
  id: number
  title: string
  imageUrl: string
  description: string | null
  type: string
  linkId: number
  sortOrder: number
  isActive: number
  createdAt: string
  updatedAt: string
  validType: boolean
}

export interface BannerListResult {
  code: number
  msg: string
  data: Banner[] // 直接返回 Banner 数组，不是分页数据
}

// 评论相关接口定义
export interface CommentVO {
  id: number
  content: string
  userId: number
  username: string
  userAvatar: string | null
  targetType: string
  targetId: number
  parentId: number | null
  likeCount: number
  createTime: string
  updateTime: string
  children?: CommentVO[]
}

export interface CommentDTO {
  content: string
  targetType: string
  targetId: number
  parentId?: number
  replyToUserId?: number
}

export interface ResultCommentVO {
  code: number
  msg: string
  data: CommentVO
}

export interface CommentTreeVO {
  id: number
  content: string
  userId: number
  username: string
  userAvatar: string | null
  targetType: string
  targetId: number
  parentId: number | null
  likeCount: number
  isLiked: boolean
  createTime: string
  updateTime: string
  children: CommentTreeVO[]
}

export interface CommentTreeParams {
  targetType: string // 'SONG' | 'PLAYLIST' | 'ALBUM'
  targetId: number
  current?: number
  size?: number
  orderBy?: 'createTime' | 'likeCount'
  orderDirection?: 'asc' | 'desc'
}

export interface CommentDTO {
  content: string
  targetType: string // 'SONG' | 'PLAYLIST' | 'ALBUM'
  targetId: number
  parentId?: number | null
}

export interface ResultCommentVO {
  code: number
  msg: string
  data: CommentVO
}

export interface CommentTreePageVO {
  totalCount: number
  comments: any[]
  current: number
  size: number
  total: number
  records: CommentTreeVO[]
}

export interface ResultCommentTreeVO {
  code: number
  msg: string
  data: CommentTreePageVO
}

export interface CommentLikeResult {
  code: number
  msg: string
  data: boolean // true表示点赞成功，false表示取消点赞成功
}

export interface CommentDeleteResult {
  code: number
  msg: string
  data: string
}
