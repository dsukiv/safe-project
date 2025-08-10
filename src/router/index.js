import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Root',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/auth/Login.vue'),
      meta: {
        title: '登录'
      }
    },
    {
      path: '/announcement',
      name: 'Announcement',
      redirect: '/announcement/list',
      children: [
        {
          path: 'list',
          name: 'AnnouncementList',
          component: () => import('@/views/announcement/List.vue'),
          meta: {
            title: '公告列表',
            requiresAuth: true,
            permissions: ['announcement.view']
          }
        },
        {
          path: 'create',
          name: 'AnnouncementCreate',
          component: () => import('@/views/announcement/Edit.vue'),
          meta: {
            title: '新增公告',
            requiresAuth: true,
            permissions: ['announcement.create']
          }
        },
        {
          path: 'edit/:id',
          name: 'AnnouncementEdit',
          component: () => import('@/views/announcement/Edit.vue'),
          meta: {
            title: '编辑公告',
            requiresAuth: true,
            permissions: ['announcement.edit']
          }
        },
        {
          path: 'detail/:id',
          name: 'AnnouncementDetail',
          component: () => import('@/views/announcement/Detail.vue'),
          meta: {
            title: '公告详情',
            requiresAuth: true,
            permissions: ['announcement.view']
          }
        },
        {
          path: 'category',
          name: 'AnnouncementCategory',
          component: () => import('@/views/announcement/CategoryManagement.vue'),
          meta: {
            title: '分类管理',
            requiresAuth: true,
            permissions: ['category.manage']
          }
        }
      ]
    }
  ]
})

import { useUserStore } from '@/stores/user'

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title
  }

  const userStore = useUserStore()

  // 检查是否需要登录权限
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!userStore.token) {
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
      return
    }

    // 检查是否有访问权限
    if (to.meta.permissions) {
      const hasPermission = Array.isArray(to.meta.permissions)
        ? to.meta.permissions.some(permission => userStore.hasPermission(permission))
        : userStore.hasPermission(to.meta.permissions)

      if (!hasPermission) {
        ElMessage.error('没有访问权限')
        next(false)
        return
      }
    }

    next()
  } else {
    next()
  }
})

export default router
