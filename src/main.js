import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import VueTianditu from 'vue-tianditu'

const app = createApp(App)

// 配置天地图
app.use(VueTianditu, {
  v: '4.0', //目前只支持4.0版本
  tk: '31e81dd1fc498f165a1ce8d7ab6bbaa0'
})

app.use(router).mount('#app')
