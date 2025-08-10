`<template>
  <div class="announcement-edit">
    <div class="header">
      <h2>{{ isEdit ? '编辑公告' : '新增公告' }}</h2>
    </div>

    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px" v-loading="loading">
      <el-card class="form-card">
        <el-form-item label="标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入公告标题" />
        </el-form-item>

        <el-form-item label="分类" prop="category">
          <el-select v-model="formData.category" placeholder="请选择公告分类">
            <el-option v-for="item in categories" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="优先级" prop="priority">
          <el-radio-group v-model="formData.priority">
            <el-radio-button label="低">低</el-radio-button>
            <el-radio-button label="中">中</el-radio-button>
            <el-radio-button label="高">高</el-radio-button>
            <el-radio-button label="紧急">紧急</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="发布范围" prop="scope">
          <el-radio-group v-model="formData.scope">
            <el-radio label="all">全部用户</el-radio>
            <el-radio label="specific">指定部门/角色</el-radio>
          </el-radio-group>

          <div v-if="formData.scope === 'specific'" class="scope-selector">
            <el-select v-model="formData.departments" multiple placeholder="请选择部门"
              style="width: 100%; margin-bottom: 10px;">
              <el-option v-for="item in departmentOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>

            <el-select v-model="formData.roles" multiple placeholder="请选择角色" style="width: 100%;">
              <el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
        </el-form-item>

        <el-form-item label="有效期" prop="validTime">
          <el-date-picker v-model="formData.validTime" type="datetimerange" range-separator="至" start-placeholder="开始时间"
            end-placeholder="结束时间" value-format="YYYY-MM-DD HH:mm:ss" />
        </el-form-item>

        <el-form-item label="正文内容" prop="content">
          <el-input v-model="formData.content" type="textarea" :autosize="{ minRows: 10, maxRows: 30 }"
            placeholder="请输入公告内容" show-word-limit maxlength="5000" />
        </el-form-item>

        <el-form-item label="附件">
          <el-upload :auto-upload="false" multiple :on-change="handleFileChange" :on-remove="handleFileRemove">
            <template #trigger>
              <el-button type="primary">选择文件</el-button>
            </template>
            <template #tip>
              <div class="el-upload__tip">
                支持任意格式文件，单个文件不超过50MB（模拟上传）
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-button v-if="canPublish" type="primary" @click="handleSubmit(true)" :disabled="!canPublish">
            {{ isEdit ? '更新并发布' : '发布' }}
          </el-button>
          <el-button @click="handleSubmit(false)" :disabled="isEdit && originalStatus === '已发布' && !userStore.isAdmin">
            {{ isEdit ? '更新草稿' : '保存草稿' }}
          </el-button>
          <el-button @click="handlePreview">预览</el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-card>
    </el-form>

    <!-- 预览弹窗 -->
    <el-dialog v-model="previewVisible" title="预览" width="70%" class="preview-dialog">
      <div class="preview-content">
        <h1>{{ formData.title }}</h1>
        <div class="preview-meta">
          <el-tag :type="getPriorityType(formData.priority)">
            {{ getPriorityLabel(formData.priority) }}
          </el-tag>
          <span class="preview-category">分类：{{ getCategoryLabel(formData.category) }}</span>
          <span v-if="formData.validTime?.length">
            有效期：{{ formData.validTime[0] }} 至 {{ formData.validTime[1] }}
          </span>
        </div>
        <div class="preview-body">
          <pre>{{ formData.content }}</pre>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAnnouncementStore } from '@/stores/announcement'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const announcementStore = useAnnouncementStore()
const userStore = useUserStore()
const formRef = ref(null)

const loading = ref(false)
const previewVisible = ref(false)
const isEdit = ref(false)
const originalStatus = ref('')

// 权限控制
const canPublish = computed(() => userStore.hasPermission('announcement.publish'))
const canEdit = computed(() => userStore.hasPermission('announcement.edit'))

// 表单数据
const formData = reactive({
  title: '',
  category: '',
  priority: 'low',
  scope: 'all',
  departments: [],
  roles: [],
  validTime: [],
  content: '',
  attachments: []
})

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入公告标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度在2到100个字符之间', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择公告分类', trigger: 'change' }
  ],
  priority: [
    { required: true, message: '请选择优先级', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入公告内容', trigger: 'blur' }
  ]
}

// 分类选项
const categories = ref([
  { label: '系统漏洞', value: 'vulnerability' },
  { label: '安全预警', value: 'warning' },
  { label: '政策更新', value: 'policy' },
  { label: '系统维护', value: 'maintenance' }
])

// 部门选项
const departmentOptions = ref([
  { label: '技术部', value: 'tech' },
  { label: '运维部', value: 'ops' },
  { label: '安全部', value: 'security' }
])

// 角色选项
const roleOptions = ref([
  { label: '管理员', value: 'admin' },
  { label: '运维人员', value: 'operator' },
  { label: '普通用户', value: 'user' }
])

// 文件处理方法
const handleFileChange = (file) => {
  // 模拟文件上传
  formData.attachments.push({
    id: Date.now().toString(),
    name: file.name,
    url: URL.createObjectURL(file.raw),
    size: file.size
  })
  ElMessage.success('文件添加成功')
}

const handleFileRemove = (file) => {
  const index = formData.attachments.findIndex(item => item.name === file.name)
  if (index !== -1) {
    formData.attachments.splice(index, 1)
  }
}

// 初始化数据
const initData = async () => {
  const id = route.params.id
  if (id) {
    isEdit.value = true
    loading.value = true
    try {
      const data = await announcementStore.getAnnouncementDetail(id)

      // 检查编辑权限
      if (!canEdit.value) {
        ElMessage.error('您没有编辑权限')
        router.push('/announcement/list')
        return
      }

      // 保存原始状态用于权限判断
      originalStatus.value = data.status

      // 如果公告已发布，只有管理员可以编辑
      if (data.status === '已发布' && !userStore.isAdmin) {
        ElMessage.error('已发布的公告只有管理员可以编辑')
        router.push('/announcement/list')
        return
      }

      Object.assign(formData, data)
    } catch (error) {
      ElMessage.error('获取公告详情失败')
      router.push('/announcement/list')
    } finally {
      loading.value = false
    }
  } else {
    // 检查创建权限
    if (!userStore.hasPermission('announcement.create')) {
      ElMessage.error('您没有创建公告的权限')
      router.push('/announcement/list')
      return
    }
  }
}

// 上传相关方法
const beforeUpload = (file) => {
  const maxSize = 50 * 1024 * 1024 // 50MB
  if (file.size > maxSize) {
    ElMessage.error('文件大小不能超过50MB')
    return false
  }
  return true
}

const handleUploadSuccess = (response) => {
  formData.attachments.push(response.data)
  ElMessage.success('上传成功')
}

const handleUploadError = () => {
  ElMessage.error('上传失败')
}

// 优先级样式
const getPriorityType = (priority) => {
  const types = {
    'low': 'success',
    'medium': 'warning',
    'high': 'danger',
    'urgent': 'danger'
  }
  return types[priority] || ''
}

const getPriorityLabel = (priority) => {
  const labels = {
    'low': '低',
    'medium': '中',
    'high': '高',
    'urgent': '紧急'
  }
  return labels[priority] || priority
}

const getCategoryLabel = (value) => {
  const category = categories.value.find(item => item.value === value)
  return category ? category.label : value
}

// 提交表单
const handleSubmit = async (isPublish) => {
  if (!formRef.value) return

  // 检查发布权限
  if (isPublish && !canPublish.value) {
    ElMessage.error('您没有发布公告的权限')
    return
  }

  // 如果是编辑模式，进行额外的权限检查
  if (isEdit.value) {
    // 如果原始状态是已发布，只有管理员可以修改
    if (originalStatus.value === '已发布' && !userStore.isAdmin) {
      ElMessage.error('已发布的公告只有管理员可以修改')
      return
    }
  }

  try {
    await formRef.value.validate()

    loading.value = true
    const submitData = {
      ...formData,
      status: isPublish ? '已发布' : '草稿',
      publisher: userStore.userInfo.username, // 添加发布人信息
      updateTime: new Date().toISOString() // 更新时间
    }

    if (isPublish) {
      submitData.publishTime = new Date().toISOString() // 发布时间
    }

    if (isEdit.value) {
      await announcementStore.updateAnnouncement(route.params.id, submitData)
    } else {
      submitData.createTime = new Date().toISOString() // 创建时间
      await announcementStore.createAnnouncement(submitData)
    }

    ElMessage.success(isPublish ? '发布成功' : '保存成功')
    router.push('/announcement/list')
  } catch (error) {
    ElMessage.error(isPublish ? '发布失败' : '保存失败')
  } finally {
    loading.value = false
  }
}

// 预览
const handlePreview = () => {
  previewVisible.value = true
}

// 取消
const handleCancel = () => {
  ElMessageBox.confirm('确认放弃当前编辑的内容？', '提示', {
    type: 'warning'
  }).then(() => {
    router.back()
  })
}

onMounted(() => {
  initData()
})
</script>

<style scoped>
.announcement-edit {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  margin-bottom: 20px;

  h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
  }
}

.form-card {
  padding: 20px;
}

.scope-selector {
  margin-top: 10px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.preview-dialog {
  .preview-content {
    padding: 20px;

    h1 {
      margin: 0 0 16px;
      font-size: 24px;
    }
  }

  .preview-meta {
    margin-bottom: 24px;
    display: flex;
    gap: 16px;
    align-items: center;
  }

  .preview-body {
    line-height: 1.6;

    pre {
      white-space: pre-wrap;
      word-wrap: break-word;
      font-family: inherit;
      margin: 0;
      padding: 16px;
      background-color: #f8f9fa;
      border-radius: 4px;
    }
  }
}
</style>
`
