import { createRouter, createWebHistory } from 'vue-router'

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('../components/PointCloudViewer.vue')
    },
    {
      path: '/about',
      name: 'About',
      component: () => import('../views/AboutView.vue')
    },
    {
      path: '/calendar-task',
      name: 'CalendarTask',
      component: () => import('../views/CalendarTask.vue')
    },
    {
      path: '/tianditu',
      name: 'Tianditu',
      component: () => import('../views/TiandituView.vue')
    }
  ]
})

export default router
