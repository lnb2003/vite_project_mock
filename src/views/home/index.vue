<template>
  <el-card>
    <div class="box">
      <img :src="userStore.avatar" alt="" class="avatar">
      <div class="bottom">
        <h3 class="title">{{ getTime() }}好呀{{ userStore.username }}</h3>
        <p class="subTitle">后台管理系统</p>
      </div>
    </div>
  </el-card>
  <div class="svg">
    <svg-icon name="welcome" width="600px" height="300px"></svg-icon>
  </div>
</template>

<script setup lang="ts">
//引入用户相关的仓库，获取当前用户的头像、昵称
import useUserStore from '@/store/modules/user'
import { getTime } from '@/utils/time'
//获取存储用户信息的仓库对象
let userStore = useUserStore()




</script>

<style scoped lang="scss">


.box{
  display: flex;
}

// 给图片调节大小
.avatar{
  width: 100px;
  height: 100px;
  border-radius: 50%;
}

// 给buttom类别的盒子添加样式
.bottom{
  margin-left: 20px;
  .title{
    font-size: 30px;
    font-weight: 900;
    margin-bottom: 30px;
  }
  .subTitle{
    font-style: italic;
    color: skyblue;
  }
}

.svg{
  margin-top: 10px;
  flex: display;
  justify-content: center;
}

</style>