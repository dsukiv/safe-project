`<template>
  <div class="announcement-detail">
    <div class="header">
      <el-button @click="goBack">返回列表</el-button>
      <div class="actions" v-if="hasPermission('announcement.edit')">
        <el-button type="primary" @click="handleEdit">编辑</el-button>
        <el-button type="danger" @click="handleDelete">删除</el-button>
      </div>
    </div>

    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <h1 class="title">{{ announcement.title }}</h1>
          <div class="meta">
            <el-tag :type="getPriorityType(announcement.priority)" class="priority">
              {{ announcement.priority }}
            </el-tag>
            <el-tag :type="getStatusType(announcement.status)" class="status">
              {{ announcement.status }}
            </el-tag>
            <span class="publisher">发布人：{{ announcement.publisher }}</span>
            <span class="publish-time">发布时间：{{ formatDateTime(announcement.publishTime) }}</span>
            <span class="category">分类：{{ announcement.category }}</span>
          </div>
        </div>
      </template>

      <div class="content" v-html="announcement.content"></div>

      <!-- 附件区域 -->
      <div class="attachments" v-if="announcement.attachments?.length">
        <h3>附件列表</h3>
        <ul>
          <li v-for="file in announcement.attachments" :key="file.id">
            <el-button type="text" @click="downloadFile(file)">
              <el-icon><Document /></el-icon>
              {{ file.name }}
            </el-button>
            <span class="file-size">({{ formatFileSize(file.size) }})</span>
          </li>
        </ul>
      </div>

      <!-- 分享功能 -->
      <div class="share">
        <el-button type="primary" @click="handleShare">
          <el-icon><Share /></el-icon>
          分享
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Share } from '@element-plus/icons-vue'
import { useAnnouncementStore } from '@/stores/announcement'

const route = useRoute()
const router = useRouter()
const announcementStore = useAnnouncementStore()

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  const date = new Date(dateTime)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

const loading = ref(false)
const announcement = ref({})

import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 权限检查
const hasPermission = (permission) => {
  return userStore.hasPermission(permission)
}

// 获取公告详情
const getDetail = async () => {
  loading.value = true
  try {
    const id = route.params.id
    announcement.value = await announcementStore.getAnnouncementDetail(id)
  } catch (error) {
    ElMessage.error('获取公告详情失败')
  } finally {
    loading.value = false
  }
}

// 优先级样式
const getPriorityType = (priority) => {
  const types = {
    '低': 'success',
    '中': 'warning',
    '高': 'danger',
    '紧急': 'danger'
  }
  return types[priority] || ''
}

// 状态样式
const getStatusType = (status) => {
  const types = {
    '草稿': 'info',
    '已发布': 'success',
    '已过期': 'warning'
  }
  return types[status] || ''
}

// 返回列表
const goBack = () => {
  router.back()
}

// 编辑公告
const handleEdit = () => {
  router.push('/announcement/edit/' + announcement.value.id)
}

// 删除公告
const handleDelete = () => {
  ElMessageBox.confirm('确认删除该公告？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await announcementStore.deleteAnnouncement(announcement.value.id)
      ElMessage.success('删除成功')
      router.back()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 下载附件
const downloadFile = async (file) => {
  try {
    await announcementStore.downloadAttachment(file.id)
    ElMessage.success('下载成功')
  } catch (error) {
    ElMessage.error('下载失败')
  }
}

// 格式化文件大小
const formatFileSize = (size) => {
  const units = ['B', 'KB', 'MB', 'GB']
  let index = 0
  let fileSize = size

  while (fileSize >= 1024 && index < units.length - 1) {
    fileSize /= 1024
    index++
  }

  return fileSize.toFixed(2) + ' ' + units[index]
}

// 分享功能
const handleShare = () => {
  // 获取当前页面URL
  const url = window.location.href
  // 复制到剪贴板
  navigator.clipboard.writeText(url).then(() => {
    ElMessage.success('链接已复制到剪贴板')
  })
}

onMounted(() => {
  getDetail()
})
</script>

<style scoped>
.announcement-detail {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.card-header {
  .title {
    font-size: 24px;
    margin: 0 0 16px;
    font-weight: 600;
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 16px;
    color: #666;
  }
}

.content {
  margin: 24px 0;
  line-height: 1.6;
}

.attachments {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #eee;

  h3 {
    margin: 0 0 16px;
    font-size: 16px;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  li {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
  }

  .file-size {
    margin-left: 8px;
    color: #999;
  }
}

.share {
  margin-top: 24px;
  text-align: center;
}
</style>
`
