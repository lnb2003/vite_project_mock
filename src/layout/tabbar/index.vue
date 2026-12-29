<template>
  <div class="tabbar">
    <div class="tabbar_left">
      <!-- 顶部左侧的静态 -->
       <Breadcrumb/>
    </div>
    <div class="tabbar_right">
      <Setting/>
    </div>
  </div>
</template>

<script setup lang="ts">
import Breadcrumb from './breadcrumb/index.vue'
import Setting from './setting/index.vue'
</script>

<script lang="ts">
export default{
  name: "Setting"
}
</script>


<style scoped lang="scss">
.tabbar{
  display: flex;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  // background-image: linear-gradient(to right, white, black, red);
  .tabbar_left{
    display: flex;
    align-items: center;
    margin-left: 20px;
  }

  .tabbar_right{
    display: flex;
    align-items: center;
  }
}


</style>