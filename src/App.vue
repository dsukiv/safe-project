<script setup>
import { ref, computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'

const route = useRoute()
const router = useRouter()

// 用户信息
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)

// 判断是否显示布局
const showLayout = computed(() => {
  return route.path !== '/login' && route.path !== '/'
})

// 处理下拉菜单命令
const handleCommand = (command) => {
  switch (command) {
    // case 'profile':
    //   // TODO: 跳转到个人信息页面
    //   break
    // case 'password':
    //   // TODO: 跳转到修改密码页面
    //   break
    case 'logout':
      ElMessageBox.confirm('确认退出登录？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        userStore.logout()
        router.push('/')
      })
      break
  }
}
</script>

<template>
  <el-config-provider :locale="zhCn">
    <template v-if="!showLayout">
      <RouterView />
    </template>
    <div v-else class="app-container">
      <!-- 侧边栏 -->
      <div class="sidebar">
        <el-menu :router="true" :default-active="route.path" class="sidebar-menu">
          <el-sub-menu index="/announcement">
            <template #title>
              <el-icon>
                <Notification />
              </el-icon>
              <span>安全公告管理</span>
            </template>
            <!-- 所有用户都可以查看公告列表 -->
            <el-menu-item index="/announcement/list">
              公告列表
            </el-menu-item>
            <!-- 只有管理员可以访问分类管理 -->
            <el-menu-item v-if="userStore.hasPermission('category.manage')" index="/announcement/category">
              分类管理
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </div>

      <!-- 主内容区 -->
      <div class="main-container">
        <!-- 顶部导航栏 -->
        <div class="header">
          <div class="breadcrumb">
            <el-breadcrumb>
              <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item>{{ route.meta.title }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="user-info">
            <el-dropdown @command="handleCommand">
              <span class="user-dropdown">
                {{ userInfo.username || '管理员' }} <el-icon>
                  <ArrowDown />
                </el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>

        <!-- 路由视图 -->
        <div class="content">
          <RouterView />
        </div>
      </div>
    </div>
  </el-config-provider>
</template>

<style>
html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
}

#app {
  height: 100vh;
}

.app-container {
  display: flex;
  height: 100%;
}

/* 侧边栏样式 */
.sidebar {
  width: 220px;
  height: 100%;
  background-color: #304156;
  transition: width 0.3s;
}

.sidebar-menu {
  height: 100%;
  border-right: none;
}

/* 主容器样式 */
.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部导航栏样式 */
.header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.breadcrumb {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
}

.user-dropdown {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 内容区域样式 */
.content {
  flex: 1;
  overflow: auto;
  background: #f0f2f5;
  padding: 20px;
}

/* Element Plus 主题定制 */
:root {
  --el-color-primary: #165DFF;
}
</style>
