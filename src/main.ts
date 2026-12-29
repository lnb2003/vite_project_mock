import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import App from '@/App.vue'
import { demoMode } from '@/api/config'

// svg插件需要配置代码
import 'virtual:svg-icons-register'

const app = createApp(App)

document.title = import.meta.env.VITE_APP_TITLE

for (const [name, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(name, component)
}

// 安装element-plus插件
app.use(ElementPlus, { locale: zhCn })

// 引入自定义插件对象：注册整个项目的全局组件
import globalComponent from '@/components/index'
// 安装自定义插件:触发index.ts中的install方法
app.use(globalComponent)

// 引入模板的全局样式
import '@/styles/index.scss'

//引入路由
import router from './router'

//引入暗黑模式的样式
import 'element-plus/theme-chalk/dark/css-vars.css'

//引入大仓库
import pinia  from './store'
//安装仓库
app.use(pinia)

//引入路由鉴权文件
import './permission'

if (demoMode) {
  const { worker } = await import('@/mocks/browser')
  await worker.start({
    onUnhandledFrame: 'bypass',
    quiet: true,
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  })
}

app.use(router)

//引入自定义指令
import {isHasButton} from '@/directive/has'
isHasButton(app)

// 将应用挂载到挂载点上
app.mount('#app')
