<template>
  <!-- <h1>{{ menuList }}</h1> -->

  <template v-for="item in menuList" :key="item.path">
    <!-- 没有子路由 -->
    <template v-if="!item.children">
      <el-menu-item v-if="!item.meta.hidden" :index="item.path" @click="goRoute">
        <el-icon>
          <component :is="item.meta.icon"></component>
        </el-icon>
        <template #title>
          <span>{{ item.meta.title }}</span>
        </template>
      </el-menu-item>
    </template>

    <!-- 有子路由但是只有一个子路由 -->
    <template v-if="item.children && item.children.length === 1">
      <el-menu-item v-if="!item.children[0].meta.hidden" :index="item.children[0].path" @click="goRoute">
        <template #title>
          <el-icon>
            <component :is="item.children[0].meta.icon"></component>
          </el-icon>
          <span>{{ item.children[0].meta.title }}</span>
        </template>
      </el-menu-item>
    </template>

    <!-- 有子路由且不止一个 -->
     <el-sub-menu v-if="item.children && item.children.length > 1" :index="item.path">
      <template #title>
        <el-icon>
          <component :is="item.meta.icon"></component>
        </el-icon>
        <span>{{ item.meta.title }}</span>
      </template>
      <Menu :menuList="item.children"></Menu>
     </el-sub-menu>
  </template>
</template>

<script setup lang="ts">
import {useRouter} from 'vue-router'
//注意这里可能会显示黑框 原因是vue把menu组件识别为icon图标了 可以修改组件名称

//获取父组件传递过来的全部路由数组
defineProps(['menuList'])
let $router = useRouter()

//点击菜单的回调
const goRoute = (vc: any)=> {
  // 路由跳转
  $router.push(vc.index)
}
</script>

<script lang='ts'>
export default{
  name: 'Menu'
}
</script>

<style scoped lang="scss">
</style>
