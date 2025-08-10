<template>
  <div class="announcement-list">
    <!-- 搜索和筛选区域 -->
    <div class="search-filter-container">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input v-model="searchForm.keyword" placeholder="请输入标题或内容关键词"  @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 115px;">
            <el-option label="草稿" value="草稿" />
            <el-option label="已发布" value="已发布" />
            <el-option label="已过期" value="已过期" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="请选择优先级" clearable style="width: 130px;">
            <el-option label="低" value="低" />
            <el-option label="中" value="中" />
            <el-option label="高" value="高" />
            <el-option label="紧急" value="紧急" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker v-model="searchForm.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作按钮区域 -->
    <div class="operation-container">
      <el-button type="primary" @click="handleCreate" v-if="hasPermission('announcement.create')">
        新增公告
      </el-button>
      <el-button type="danger" @click="handleBatchDelete" v-if="hasPermission('announcement.delete')"
        :disabled="!selectedRows.length">
        批量删除
      </el-button>
      <el-button @click="refreshList"><el-icon>
          <Refresh />
        </el-icon></el-button>
    </div>

    <!-- 列表区域 -->
    <el-table v-loading="loading" :data="announcementList" @selection-change="handleSelectionChange" border>
      <el-table-column type="selection" width="55" />
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="category" label="分类" width="120" />
      <el-table-column prop="priority" label="优先级" width="100">
        <template #default="{ row }">
          <el-tag :type="getPriorityType(row.priority)">{{ row.priority }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="publisher" label="发布人" width="120" />
      <el-table-column label="发布时间" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.publishTime) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="text" @click="handleView(row)">查看</el-button>
          <el-button type="text" @click="handleEdit(row)" v-if="hasPermission('announcement.edit')">编辑</el-button>
          <el-button type="text" class="delete-btn" @click="handleDelete(row)"
            v-if="hasPermission('announcement.delete')">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination v-model:current-page="page" v-model:page-size="pageSize" :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange"
        @current-change="handleCurrentChange" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { useAnnouncementStore } from '@/stores/announcement'

const router = useRouter()
const announcementStore = useAnnouncementStore()

// 数据状态
const loading = ref(false)
const announcementList = ref([])
const selectedRows = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  priority: '',
  dateRange: []
})

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
    const params = {
      page: page.value,
      pageSize: pageSize.value,
      ...searchForm
    }
    const { data, total: totalCount } = await announcementStore.getAnnouncementList(params)
    announcementList.value = data
    total.value = totalCount
  } catch (error) {
    ElMessage.error('获取公告列表失败')
  } finally {
    loading.value = false
  }
}

import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 权限检查
const hasPermission = (permission) => {
  return userStore.hasPermission(permission)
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

// 表格多选
const handleSelectionChange = (rows) => {
  selectedRows.value = rows
}

// 搜索
const handleSearch = () => {
  page.value = 1
  getList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.priority = ''
  searchForm.dateRange = []
  handleSearch()
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '--'
  const date = new Date(dateTime)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 刷新列表
const refreshList = () => {
  getList()
}

// 新增公告
const handleCreate = () => {
  router.push('/announcement/create')
}

// 编辑公告
const handleEdit = (row) => {
  router.push('/announcement/edit/' + row.id)
}

// 查看公告
const handleView = (row) => {
  router.push(`/announcement/detail/${row.id}`)
}

// 删除公告
const handleDelete = (row) => {
  ElMessageBox.confirm('确认删除该公告？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await announcementStore.deleteAnnouncement(row.id)
      ElMessage.success('删除成功')
      getList()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 批量删除
const handleBatchDelete = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请选择要删除的公告')
    return
  }

  ElMessageBox.confirm(`确认删除选中的 ${selectedRows.value.length} 条公告？`, '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      const ids = selectedRows.value.map(row => row.id)
      await announcementStore.batchDeleteAnnouncements(ids)
      ElMessage.success('删除成功')
      getList()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val
  getList()
}

const handleCurrentChange = (val) => {
  page.value = val
  getList()
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.announcement-list {
  padding: 20px;
}

.search-filter-container {
  margin-bottom: 20px;
  padding: 20px;
  background: #fff;
  border-radius: 4px;
}

.operation-container {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.delete-btn {
  color: #F56C6C;
}

.delete-btn:hover {
  color: #f89898;
}
</style>
