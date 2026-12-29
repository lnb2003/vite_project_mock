<template>
    <div>
      <svg :style="{width, height}">
        <use :xlink:href="prefix + name" :fill="color"></use>
      </svg>
    </div>
</template>

<script setup lang="ts">
// 接收父组件传递过来的参数
defineProps({
  // xink:href属性值的前缀
  prefix:{
    type: String,
    default: '#icon-'
  },
  // 提供使用的图标名字
  name: String,
  // 接收父组件提供的颜色
  color:{
    type: String,
    default: ''
  },
  // 接收父组件传递过来的图标宽度
  width:{
    type: String,
    default: '16px'
  },
  // 接收父组件传递过来的图标高度
  height:{
    type: String,
    default: '16px'
  }
})
</script>

<style scoped>

</style>