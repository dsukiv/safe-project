import { defineStore } from 'pinia'
import { announcements, categories } from '@/mock/data'

export const useAnnouncementStore = defineStore('announcement', {
  state: () => ({
    announcements: [...announcements],
    categories: [...categories]
  }),

  actions: {
    // 获取公告列表
    async getAnnouncementList(params) {
      try {
        let filteredList = [...this.announcements]
        
        // 关键词搜索
        if (params.keyword) {
          filteredList = filteredList.filter(item => 
            item.title.includes(params.keyword) || 
            item.content.includes(params.keyword)
          )
        }

        // 状态筛选
        if (params.status) {
          filteredList = filteredList.filter(item => item.status === params.status)
        }

        // 优先级筛选
        if (params.priority) {
          filteredList = filteredList.filter(item => item.priority === params.priority)
        }

        // 分页
        const start = (params.page - 1) * params.pageSize
        const end = start + params.pageSize

        return {
          data: filteredList.slice(start, end),
          total: filteredList.length
        }
      } catch (error) {
        console.error('获取公告列表失败:', error)
        throw error
      }
    },

    // 获取公告详情
    async getAnnouncementDetail(id) {
      try {
        const announcement = this.announcements.find(item => item.id === id)
        if (!announcement) {
          throw new Error('公告不存在')
        }
        return announcement
      } catch (error) {
        console.error('获取公告详情失败:', error)
        throw error
      }
    },

    // 创建公告
    async createAnnouncement(data) {
      try {
        const newAnnouncement = {
          id: Date.now().toString(),
          createTime: new Date().toISOString(),
          publishTime: data.status === 'published' ? new Date().toISOString() : null,
          ...data
        }
        this.announcements.unshift(newAnnouncement)
        return newAnnouncement
      } catch (error) {
        console.error('创建公告失败:', error)
        throw error
      }
    },

    // 更新公告
    async updateAnnouncement(id, data) {
      try {
        const index = this.announcements.findIndex(item => item.id === id)
        if (index === -1) {
          throw new Error('公告不存在')
        }

        if (data.status === 'published' && this.announcements[index].status === 'draft') {
          data.publishTime = new Date().toISOString()
        }

        this.announcements[index] = {
          ...this.announcements[index],
          ...data,
          updateTime: new Date().toISOString()
        }

        return this.announcements[index]
      } catch (error) {
        console.error('更新公告失败:', error)
        throw error
      }
    },

    // 删除公告
    async deleteAnnouncement(id) {
      try {
        const index = this.announcements.findIndex(item => item.id === id)
        if (index !== -1) {
          this.announcements.splice(index, 1)
        }
      } catch (error) {
        console.error('删除公告失败:', error)
        throw error
      }
    },

    // 批量删除公告
    async batchDeleteAnnouncements(ids) {
      try {
        this.announcements = this.announcements.filter(item => !ids.includes(item.id))
      } catch (error) {
        console.error('批量删除公告失败:', error)
        throw error
      }
    },

    // 下载附件（模拟）
    async downloadAttachment(id) {
      try {
        console.log('模拟下载附件:', id)
        // 真实的文件下载逻辑
      } catch (error) {
        console.error('下载附件失败:', error)
        throw error
      }
    },

    // 获取分类列表
    async getCategoryList() {
      try {
        return this.categories
      } catch (error) {
        console.error('获取分类列表失败:', error)
        throw error
      }
    },

    // 创建分类
    async createCategory(data) {
      try {
        const newCategory = {
          id: Date.now().toString(),
          ...data
        }
        this.categories.push(newCategory)
        return newCategory
      } catch (error) {
        console.error('创建分类失败:', error)
        throw error
      }
    },

    // 更新分类
    async updateCategory(data) {
      try {
        const index = this.categories.findIndex(item => item.id === data.id)
        if (index !== -1) {
          this.categories[index] = { ...this.categories[index], ...data }
          return this.categories[index]
        }
      } catch (error) {
        console.error('更新分类失败:', error)
        throw error
      }
    },

    // 删除分类
    async deleteCategory(id) {
      try {
        const index = this.categories.findIndex(item => item.id === id)
        if (index !== -1) {
          this.categories.splice(index, 1)
        }
      } catch (error) {
        console.error('删除分类失败:', error)
        throw error
      }
    },

    // 更新分类排序
    async updateCategorySort(data) {
      try {
        data.forEach(item => {
          const category = this.categories.find(c => c.id === item.id)
          if (category) {
            category.sort = item.sort
          }
        })
        this.categories.sort((a, b) => a.sort - b.sort)
      } catch (error) {
        console.error('更新分类排序失败:', error)
        throw error
      }
    }
  }
})
