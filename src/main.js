import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

const app = createApp(App)

// 捕获所有 Vue 组件运行时错误，显示具体报错
app.config.errorHandler = (err, instance, info) => {
  console.error('[Vue Error]', info, '\n', err.message, '\n', err.stack)
}

app.mount('#app')
