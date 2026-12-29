<template>
  <div class="box">
    <div class="top">
      <p class="title">实时游客统计</p>
      <p class="bg"></p>
      <p class="right">可预约总量<span>9999</span>人</p>
    </div>
    <div class="number">
      <span v-for="(item, index) in people" :key="index">{{ item }}</span>
    </div>
    <!-- 盒子将来echarts展示图形图表的节点 -->
    <div class="charts" ref="charts">
      123
    </div>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from 'vue'
//引入echarts
import * as echarts from 'echarts'
//引入水球图拓展插件
import 'echarts-liquidfill'



//获取节点
let charts = ref()

onMounted(() => {
  //获取echarts类的实例
  let mycharts = echarts.init(charts.value);
  //设置实例的配置项
  mycharts.setOption({
    //标题
    title: {
      text: '水球图'
    },
    //x|y轴组件
    xAxis: {},
    yAxis: {},
    //系列：决定展示什么样的图形图表
    series: {
      type: 'liiquidFill',
      data: [0.6, 0.4],
      waveAnimation: true,//动画
      animationDuration: 0,//动画时间
      animationDurationUpdate: 0,
      radius: '100%',
      outline: {
        show: true,
        borderDistance: 8,
        itemstyle: {
          color: 'red',
          borderColor: '#294D99',
          shadowBlur: 20,
          shadowColor: 'rgba(0, 0, 0, 0.25)'
        }
      }
    },
    //布局组件
    grid: {
      left: 0,
      top: 0,
      right: 0,
      bottom: 0
    }
  })
})


//定义游客统计的人数
let people = ref('215908人')

</script>

<style scoped lang="scss">

.box{
  background: url(../../images/dataScreen-main-lb.png) no-repeat;
  background-size: cover;
  margin-top: 20px;

  .top{

    .title{
      color: white;
      font-size: 20px;
      margin-left: 20px;
    }

    .bg{
      width: 68px;
      height: 7px;
      background: url(../../images/dataScreen-title.png) no-repeat;
      background-size: 100% 100%;
      margin-top: 10px;
    }

    .right{
      float: right;

      span{
        color: yellowgreen;
      }
    }
  }

  .number{
    margin-top: 30px;
    display: flex;
    padding: 10px;
    span{
      flex: 1;
      height: 40px;
      text-align: center;
      line-height: 40px;
      background: url(../../images/total.png) no-repeat;
      background-size: 100% 100%;
      color: #29fcff;
    }
  }

  .echarts{
    width: 100%;
    height: 250px;
  }
}



</style>