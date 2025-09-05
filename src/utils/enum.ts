// 定义导航菜单的结构
interface Category {
  name: string
  isOpen: boolean
  subCategories: { id: string; label: string; value: string | number | null }[]
}

// 导航数据 - 改为响应式数据，初始为空
export const categories = ref<Category[]>([
  {
    name: '歌手类型',
    isOpen: true,
    subCategories: [{ id: '-1', label: '全部', value: null }],
  },
  {
    name: '地区类型',
    isOpen: true,
    subCategories: [{ id: '-1', label: '全部', value: null }],
  },
])

// 初始化分类数据的函数
export const initializeCategories = async () => {
  try {
    // 导入API函数
    const { getSingerTypes, getNationalities } = await import('@/api/system')

    // 获取歌手类型
    const singerTypesRes = await getSingerTypes()
    if (singerTypesRes.code === 200 && singerTypesRes.data) {
      const singerTypeOptions = Object.entries(singerTypesRes.data).map(
        ([key, value]) => ({
          id: key,
          label: value,
          value: parseInt(key),
        })
      )

      categories.value[0].subCategories = [
        { id: '-1', label: '全部', value: null },
        ...singerTypeOptions,
      ]
    }

    // 获取国籍/地区
    const nationalitiesRes = await getNationalities()
    if (nationalitiesRes.code === 200 && nationalitiesRes.data) {
      const nationalityOptions = nationalitiesRes.data.map(
        (item: string, index: number) => ({
          id: (index + 1).toString(),
          label: item,
          value: item, // 这里确保 value 是 string 类型
        })
      )

      categories.value[1].subCategories = [
        { id: '-1', label: '全部', value: null },
        ...nationalityOptions,
      ]
    }
  } catch (error) {
    console.error('初始化分类数据失败:', error)
    // 如果API调用失败，保持默认的"全部"选项
  }
}
