<template>
  <div class="logo" v-if="setting.logoHidden">
    <img src="../../../public/favicon.ico" alt="">
    <p>{{ setting.title }}</p>
  </div>
</template>

<script setup lang="ts">
import setting  from '@/setting';



defineOptions({
  name: "Logo"
})
</script>

<style scoped lang="scss">
.logo{
  width: 100%;
  height: $base-menu-logo-height;
  color: white;
  display: flex;
  align-items: center;
  padding-left: 10px;
  img{
    width: 50px;
    height: 50px;
  }
  p{
    font-size: $base-logo-title-fontsize;
    padding-left: 20px;
  }
}

</style>