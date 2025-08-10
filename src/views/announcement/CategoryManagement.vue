`<template>
  <div class="category-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>公告分类管理</span>
          <el-button type="primary" @click="handleAdd">新增分类</el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="categoryList" row-key="id" border stripe>
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="code" label="分类编码" />
        <el-table-column prop="sort" label="排序" width="100" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="handleEdit(row)">编辑</el-button>
            <el-button type="text" class="delete-btn" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 新增/编辑弹窗 -->
      <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑分类' : '新增分类'" width="500px">
        <el-form ref="formRef" :model="formData" :rules="rules" label-width="80px">
          <el-form-item label="分类名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入分类名称" />
          </el-form-item>
          <el-form-item label="分类编码" prop="code">
            <el-input v-model="formData.code" placeholder="请输入分类编码">
              <template #tip>
                <div class="input-tip">
                  分类编码只能包含字母、数字和下划线
                </div>
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item label="排序" prop="sort">
            <el-input-number v-model="formData.sort" :min="0" :max="999" controls-position="right" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </template>
      </el-dialog>

      <!-- 拖拽排序对话框 -->
      <el-dialog v-model="sortDialogVisible" title="分类排序" width="400px">
        <el-table :data="sortableList" row-key="id">
          <el-table-column prop="name" label="分类名称" />
          <el-table-column width="100">
            <template #default="{ row, $index }">
              <el-button-group>
                <el-button :disabled="$index === 0" @click="moveUp($index)">
                  <el-icon>
                    <ArrowUp />
                  </el-icon>
                </el-button>
                <el-button :disabled="$index === sortableList.length - 1" @click="moveDown($index)">
                  <el-icon>
                    <ArrowDown />
                  </el-icon>
                </el-button>
              </el-button-group>
            </template>
          </el-table-column>
        </el-table>
        <template #footer>
          <el-button @click="sortDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveSortOrder">保存</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import { useAnnouncementStore } from '@/stores/announcement'

const announcementStore = useAnnouncementStore()

const loading = ref(false)
const dialogVisible = ref(false)
const sortDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const categoryList = ref([])
const sortableList = ref([])

// 表单数据
const formData = reactive({
  name: '',
  code: '',
  description: '',
  sort: 0
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在2到20个字符之间', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入分类编码', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  description: [
    { max: 200, message: '描述不能超过200个字符', trigger: 'blur' }
  ],
  sort: [
    { required: true, message: '请输入排序值', trigger: 'blur' }
  ]
}

// 获取分类列表
const getList = async () => {
  loading.value = true
  try {
    categoryList.value = await announcementStore.getCategoryList()
  } catch (error) {
    ElMessage.error('获取分类列表失败')
  } finally {
    loading.value = false
  }
}

// 新增分类
const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, {
    name: '',
    code: '',
    description: '',
    sort: categoryList.value.length
  })
  dialogVisible.value = true
}

// 编辑分类
const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 删除分类
const handleDelete = (row) => {
  ElMessageBox.confirm('确认删除该分类？删除后不可恢复', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await announcementStore.deleteCategory(row.id)
      ElMessage.success('删除成功')
      getList()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (isEdit.value) {
      await announcementStore.updateCategory({
        id: formData.id,
        ...formData
      })
    } else {
      await announcementStore.createCategory(formData)
    }

    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    getList()
  } catch (error) {
    ElMessage.error(isEdit.value ? '编辑失败' : '新增失败')
  }
}

// 排序
const moveUp = (index) => {
  if (index === 0) return
  const temp = sortableList.value[index]
  sortableList.value[index] = sortableList.value[index - 1]
  sortableList.value[index - 1] = temp
}

const moveDown = (index) => {
  if (index === sortableList.value.length - 1) return
  const temp = sortableList.value[index]
  sortableList.value[index] = sortableList.value[index + 1]
  sortableList.value[index + 1] = temp
}

const openSortDialog = () => {
  sortableList.value = [...categoryList.value]
  sortDialogVisible.value = true
}

const saveSortOrder = async () => {
  try {
    const sortData = sortableList.value.map((item, index) => ({
      id: item.id,
      sort: index
    }))
    await announcementStore.updateCategorySort(sortData)
    ElMessage.success('排序保存成功')
    sortDialogVisible.value = false
    getList()
  } catch (error) {
    ElMessage.error('排序保存失败')
  }
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.category-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.delete-btn {
  color: #F56C6C;
}

.delete-btn:hover {
  color: #f89898;
}

.input-tip {
  font-size: 12px;
  color: #909399;
  line-height: 1.2;
  margin-top: 4px;
}
</style>
`
