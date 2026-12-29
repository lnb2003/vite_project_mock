<template>
  <div class="layout_container">
    <!-- 左侧的菜单 -->
    <div class="layout_slider">
      <Logo></Logo>
      <!-- 展示菜单 -->
      <!-- 滚动组件 -->
      <el-scrollbar class="scrollbar">
        <!-- 菜单组件 -->
        <el-menu :collapse="LayOutSettingStore.fold" background-color=$base-menu-background text-color="white" :default-active="$route.path">
          <!-- 根据路由动态生成菜单 -->
          <Menu :menuList="userStore.menuRouters"></Menu>
        </el-menu>
      </el-scrollbar>
    </div>
    <!-- 顶部导航 -->
    <div class="layout_tabber" :class="{fold: LayOutSettingStore.fold}">
      <!-- layout组件的顶部导航tabbar -->
      <Tabbar></Tabbar>
    </div>
    <!-- 内容展示区 -->
    <div class="layout_main" :class="{fold: LayOutSettingStore.fold}">
      <Main></Main>
    </div>
  </div>
</template>

<script setup lang="ts">
//获取路由对象
import {useRoute} from 'vue-router'

//引入左侧菜单logo子组件
import Logo from './logo/index.vue'
//引入菜单组件
import Menu from './menu/index.vue'
//引入右侧内容展示组件
import Main from './main/index.vue'
//引入顶部tabbar组件
import Tabbar from './tabbar/index.vue'
//获取用户相关的小仓库
import useUserStore from '@/store/modules/user.ts';
//获取Layout配置相关的仓库
import useLayOutSettingStore from '@/store/modules/setting.ts'


let userStore = useUserStore()
let $route = useRoute()
//获取layout配置仓库
let LayOutSettingStore = useLayOutSettingStore()
</script>


<script lang="ts">
export default{
  name: 'Layout'
}
</script>


<style scoped lang="scss">
.layout_container{
  width: 100%;
  height: 100vh;
}

.layout_slider{
  width: $base-menu-width;
  height: 100vh;
  background: $base-menu-background;
  transition: all .3s;
  &.fold{
    width: $base-menu-min-width;
  }

  .scrollbar{
    width: 100%;
    height: calc(100vh - $base-menu-logo-height);
    .el-menu{
      border-right: none;
    }
  }
}

.layout_tabber{
  position: fixed;
  width: calc(100% - $base-menu-width);
  height: $base-tabber-height;
  top: 0;
  left: $base-menu-width;
  transition: all .3s;
  &.fold{
    width: calc(100% - $base-menu-min-width);
    left: $base-menu-min-width;//注意因为使用了定位需要修改left值
  }
}

.layout_main{
  position: absolute;
  width: calc(100% - $base-menu-width);
  height: calc(100vh - $base-tabber-height);
  top: $base-tabber-height;
  left: $base-menu-width;
  padding: 20px;
  overflow: auto;
  transition: all .3s;
  &.fold{
    width: calc(100% - $base-menu-min-width);
    left: $base-menu-min-width;//注意因为使用了定位需要修改left值
  }
}
</style>