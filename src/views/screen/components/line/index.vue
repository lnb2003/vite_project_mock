<template>
  <div class="box5">
    <div class="title">
      <p>未来7天游客数量趋势图</p>
      <img src="../../images/dataScreen-title.png" alt="">
    </div>
    <div class="charts" ref="line">

    </div>
  </div>
</template>

<script setup lang="ts">
import {ref, onMounted} from 'vue'
import * as echarts from 'echarts'

let line = ref()

onMounted( () => {
  let mychart = echarts.init(line.value)
  mychart.setOption({
    title: {
      text: '游客访问量趋势图'
    },
    //X|Y轴
    xAxis: {
      type: 'category',
      boundaryGap: false,//X轴两侧不留白
      splitLine: {
        show: false,//不显示分割线
      },
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      //刻度
      axisTick: {
        show: true
      }
    },
    yAxis: {
      //不显示Y轴分割线
      splitLine: {
        show: false
      },
      //轴线设置
      axisLine: {
        show: true
      },
      //刻度
      axisTick: {
        show: true
      }
    },
    grid: {
      left: 40,
      top: 0,
      right: 0,
      bottom: 20
    },
    //系列
    series: [
      {
        type: 'line',
        data: [120, 240, 66, 2299, 890, 1200],
        //平滑曲线设置
        smooth: true,
        //区域填充演示
        areaStyle: {
          color: 'red'
        }
      }
    ]
  })
})


</script>

<style scoped lang="scss">

.box5{
  width: 100%;
  height: 100%;
  background: url(../../images/dataScreen-main-cb.png) no-repeat;
  background-size: 100% 100%;
  margin: 0px 20px;

  .title{
    margin-left: 10px;

    p{
      color: white;
      font-size: 20px;
    }
  }

  .charts{
    height: calc(100% - 40px);
  }
}





</style>