export interface LyricLine {
  time: number // 时间戳（毫秒）
  lrc: string // 歌词文本
}

export interface MergedLyricLine {
  time: number
  lrc: string
  tlrc?: string // 翻译歌词
  romalrc?: string // 罗马音歌词
}

export interface LyricUser {
  id: number
  status: number
  demand: number
  userid: number
  nickname: string
  uptime: number
}

export interface LyricData {
  sgc: boolean
  sfy: boolean
  qfy: boolean
  lrc: {
    version: number
    lyric: string
  }
  klyric: {
    version: number
    lyric: string
  }
  tlyric: {
    version: number
    lyric: string
  }
  romalrc: {
    version: number
    lyric: string
  }
  code: number
}

/**
 * 解析歌词字符串
 * @param lrcString 歌词字符串
 * @returns 解析后的歌词数组
 */
export const parseLyrics = (lrcString: string): LyricLine[] => {
  if (!lrcString || lrcString.trim() === '') {
    return []
  }

  const lines = lrcString.split('\n')
  const lrcLines: LyricLine[] = []

  // 时间标签的正则表达式 [mm:ss.xx] 或 [mm:ss]
  const timeRegex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/g

  lines.forEach((line) => {
    const trimmedLine = line.trim()
    if (!trimmedLine) return

    let match
    const times: number[] = []
    let lrcText = trimmedLine

    // 提取所有时间标签
    while ((match = timeRegex.exec(trimmedLine)) !== null) {
      const minutes = parseInt(match[1], 10)
      const seconds = parseInt(match[2], 10)
      const milliseconds = match[3] ? parseInt(match[3].padEnd(3, '0'), 10) : 0

      const totalMs = minutes * 60 * 1000 + seconds * 1000 + milliseconds
      times.push(totalMs)
    }

    // 移除时间标签，获取歌词文本
    lrcText = trimmedLine.replace(/\[\d{2}:\d{2}(?:\.\d{2,3})?\]/g, '').trim()

    // 为每个时间标签创建歌词行
    times.forEach((time) => {
      lrcLines.push({
        time,
        lrc: lrcText,
      })
    })
  })

  // 按时间排序
  return lrcLines.sort((a, b) => a.time - b.time)
}

/**
 * 解析并合并多种歌词（原歌词、翻译、罗马音）
 * @param lrcData 歌词数据
 * @returns 合并后的歌词数组
 */
export const parseAndMergeLyrics = (lrcData: LyricData): MergedLyricLine[] => {
  const originalLyrics = parseLyrics(lrcData.lrc?.lyric || '')
  const translatedLyrics = parseLyrics(lrcData.tlyric?.lyric || '')
  const romaLyrics = parseLyrics(lrcData.romalrc?.lyric || '')

  if (originalLyrics.length === 0) {
    return []
  }

  // 创建时间到翻译歌词的映射
  const tlrcMap = new Map<number, string>()
  translatedLyrics.forEach((line) => {
    tlrcMap.set(line.time, line.lrc)
  })

  // 创建时间到罗马音歌词的映射
  const romaMap = new Map<number, string>()
  romaLyrics.forEach((line) => {
    romaMap.set(line.time, line.lrc)
  })

  // 合并歌词
  const mergedLyrics: MergedLyricLine[] = originalLyrics.map((line) => ({
    time: line.time,
    lrc: line.lrc,
    tlrc: tlrcMap.get(line.time),
    romalrc: romaMap.get(line.time),
  }))

  return mergedLyrics
}
