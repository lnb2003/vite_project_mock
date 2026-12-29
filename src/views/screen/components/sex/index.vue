<template>
  <div class="box1">
    <div class="title">
      <p>男女比例</p>
      <img src="../../images/dataScreen-title.png" alt="">
    </div>
    <div class="sex">
      <div class="man">
        <img src="../../images/man.png" alt="">
      </div>
      <div class="woman">
        <img src="../../images/woman.png" alt="">
      </div>
    </div>
    <div class="rate">
      <p>男士58%</p>
      <p>女士42%</p>
    </div>
    <div class="echart" ref="echarts">
    </div>

  </div>
</template>

<script setup lang="ts">
//引入echarts
import * as echarts from 'echarts'
import {onMounted, ref} from 'vue'

let charts = ref()

onMounted(() => {
  //初始化echarts实例
  let mycharts = echarts.init(charts.value)
  //设置配置项
  mycharts.setOption({
    title: {
      text: '男女比例',
      textStyle: {
        color: 'skyblue',
      },
      left: '40%',
    },
    xAxis: {
      show: false,
      min: 0,
      max: 100,
    },
    yAxis: {show: false, type: 'categoiry'},//表示y轴上显示不同的类别
    series: [{
      type: 'bar',
      data: [58],
      barWidth: 20,
      z: 100,
      itemStyle: {
        color: 'skyblue',
        borderRadius: 20
      }
    },
    {
      type: 'bar',
      data: [42],
      barWidth: 20,
      //调整女士柱条的位置
      barGap: '-100%',
      itemStyle: {
        color: 'pink',
        borderRadius: 20
      }
    }
  
  ],
    grid: {
      left: 0,
      top: 0,
      right: 0,
      bottom: 0
    },
  })

})

</script>

<style scoped lang="scss">

.box1{
  width: 100%;
  height: 100%;
  background: url(../../images/dataScreen-main-cb.png) no-repeat;
  background-size: 100% 100%;
  margin: 20px 0px;

  .title{
    margin-left: 20px;

    p{
      color: white;
      font-size: 20px;
    }
  }

  .sex{
    display: flex;
    justify-content: center;

    .man{
      display: felx;
      width: 111px;
      height: 115px;
      margin: 20px;
      background: url(../../images/man-bg.png) no-repeat;
      justify-content: center;
      align-items: center;
    }

    .woman{
      display: felx;
      width: 111px;
      height: 115px;
      margin: 20px;
      background: url(../../images/woman-bg.png) no-repeat;
      justify-content: center;
      align-items: center;
    }
  }

  .rate{
    display: flex;
    justify-content: center;
    color: white;
  }
  .charts{
    height: 100px;
  }
}



</style>