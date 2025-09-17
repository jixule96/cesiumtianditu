<template>
  <div id="app">
    <nav class="navigation">
      <router-link to="/" class="nav-link">点云成像</router-link>
      <router-link to="/calendar-task" class="nav-link">日历任务</router-link>
      <router-link to="/tianditu" class="nav-link">天地图</router-link>
    </nav>
    <!-- <div class="header">
      <h1>{{ pageTitle }}</h1>
      <p>{{ pageDescription }}</p>
    </div> -->
    <router-view />
  </div>
</template>

<script setup>
import { RouterView, useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()

const pageTitle = computed(() => {
  switch (route.name) {
    case 'Home':
      return '点云成像演示'
    case 'CalendarTask':
      return '日历任务管理'
    case 'Tianditu':
      return '天地图服务'
    default:
      return '点云成像演示'
  }
})

const pageDescription = computed(() => {
  switch (route.name) {
    case 'Home':
      return '虚拟房间内部点云数据可视化'
    case 'CalendarTask':
      return '管理您的日常任务和日程安排'
    case 'Tianditu':
      return '地理信息服务和地图功能'
    default:
      return '虚拟房间内部点云数据可视化'
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100vh;
  overflow: hidden;
}

.navigation {
  position: fixed;
  top: 80px;
  left: 20px;
  z-index: 300;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nav-link {
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 10px 15px;
  border-radius: 6px;
  text-decoration: none;
  transition: background-color 0.3s;
}

.nav-link:hover,
.nav-link.router-link-active {
  background: rgba(0, 123, 255, 0.8);
}

.header {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 200;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 15px 20px;
  border-radius: 8px;
  text-align: right;
}

.header h1 {
  font-size: 24px;
  margin-bottom: 5px;
}

.header p {
  font-size: 14px;
  opacity: 0.8;
}
</style>
