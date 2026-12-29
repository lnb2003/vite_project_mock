<template>
  <el-button size="small" icon="Refresh" circle @click="updateRefresh"></el-button>
  <el-button size="small" icon="FullScreen" circle @click="fullScreen"></el-button>
  <el-popover placement="top-start" title="主题设置" :width="300" trigger="hover">
    <!-- 表单元素 -->
    <el-form>
      <el-form-item label="主题颜色">
        <el-color-picker @change="setColor" size="small" v-model="color" show-alpha :predefine="predefineColors" :teleported="false" />
      </el-form-item>
      <el-form-item label="暗黑模式">
        <el-switch @change="changeDark" size="small" v-model="dark" inline-prompt active-icon="MoonNight" inactive-icon="Sunny" />
      </el-form-item>
    </el-form>
    <template #reference>
      <el-button size="small" icon="Setting" circle></el-button>
    </template>
  </el-popover>
  <img :src="userStore.avatar" alt="" style="width: 40px; height: 40px; margin: 0px 10px; border-radius: 50%">
  <!-- 下拉菜单 -->
  <el-dropdown>
    <span class="el-dropdown-link">
      {{userStore.username}}
      <el-icon class="el-icon--right">
        <arrow-down />
      </el-icon>
    </span>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
//获取用户相关的小仓库
import useUserStore from '@/store/modules/user';
//获取骨架的小仓库
import useLayOutSettingStore from '@/store/modules/setting';
//引入路由器
import { useRouter } from 'vue-router';
//引入路由
import { useRoute } from 'vue-router';
//从vue身上引入
import {ref} from 'vue'


let userStore = useUserStore()
let LayOutSettingStore = useLayOutSettingStore()
let $router = useRouter()
let $route = useRoute()
//预定义颜色数组
const color = ref('rgba(255, 69, 0, 0.68)')
const predefineColors = ref([
  '#ff4500',
  '#ff8c00',
  '#ffd700',
  '#90ee90',
  '#00ced1',
  '#1e90ff',
  '#c71585',
  'rgba(255, 69, 0, 0.68)',
  'rgb(255, 120, 0)',
  'hsv(51, 100, 98)',
  'hsva(120, 40, 94, 0.5)',
  'hsl(181, 100%, 37%)',
  'hsla(209, 100%, 56%, 0.73)',
  '#c7158577',
])
//收集开关的数据
let dark = ref<boolean>(false)

//刷新按钮点击回调
const updateRefresh = () => {
  LayOutSettingStore.refresh = !LayOutSettingStore.refresh
}
//全屏按钮点击回调
const fullScreen = () => {
  // console.log(document.fullscreenElement)
  //获取dom对象的一个属性：用来判断当前是不是全屏的模式
  let full = document.fullscreenElement
  if (!full){
    //根据根节点document的requestFullscreen方法实现全屏
    document.documentElement.requestFullscreen()
  }else{
    //退出全屏模式
    document.exitFullscreen()
  }
}
//点击退出登录回调
const logout = async () => {
  //第一步：需要向服务器发送请求【需要有退出登录的接口】
  //第二步：仓库中关于用户相关的数据需要清空【token/username/avatar】
  await userStore.userLogout()
  //第三步：跳转到登录页面
  $router.push({path: '/login', query: {redirect: $route.path}})
}

//暗黑模式修改按钮的回调
const changeDark = () => {
  //获取DOM根节点
  let html = document.documentElement
  //判断其是否有类名
  dark.value?html.className='dark':html.className=''
}

//主题颜色的设置
const setColor = () => {
  //通知JS修改根节点的样式对象的属性和属性值
  const html = document.documentElement
  html.style.setProperty('--el-color-primary', color.value)
}

</script>

<style scoped>

</style>