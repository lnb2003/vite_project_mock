<template>
  <div class="box4" ref="map">
    我是地图组件
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from 'vue'
import * as echarts from 'echarts'
//引入中国地图的JSON数据
import chinaJSON from './china.json'


let map = ref()

//注册中国地图
echarts.registerMap('china', chinaJSON as any)

onMounted( () => {
  //创建一个echarts实例
  let mychart = echarts.init(map.value)
  //设置配置项
  mychart.setOption({
    //地图组件
    geo: {
      map: 'china',
      roam: true,//鼠标缩放的效果
      //地图的位置调试
      left: 50,
      top: 100,
      right: 50,
      bottom: 50,
      //地图上的文字的设置
      label: {
        show: true,//文字显示
        color: 'white',
        fontSize: 14
      },
      //每一个多边形的样式
      itemStyle: {
        color: 'skyblue',
        opacity: .8
      },
      //地图高亮的效果
      emphasis: {
        itemStyle: {
          color: 'red',
        },
        label: {
          fotSize: 40
        }
      }
    },
    //布局位置
    grid: {
      left: 0,
      top: 0,
      right: 0,
      bottom: 0
    },
    //航线
    series: {
      type: 'lines',//航线系列
      data: [
        {
          coords: [
            [116.405285, 39.904989],//起点
            [119.306239, 26.075302]//终点
          ],
          //统一的样式设置
          lineStyle:{
            color: 'white',
            width: 10
          },
        }
      ],
      //是否显示特效
      effect: {
        show: true,
        symbol: 'arrow',
        color: 'red',
        symbolSize: 10
      }
    }
  })
})



</script>

<style scoped lang="scss">

</style>